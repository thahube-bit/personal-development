import {
  generateAuthenticationOptions, generateRegistrationOptions,
  verifyAuthenticationResponse, verifyRegistrationResponse
} from '@simplewebauthn/server';

const lifetime = 120_000;
const validId = id => typeof id === 'string' && /^[\w-]{1,1024}$/.test(id);
const encodeKey = bytes => btoa(String.fromCharCode(...bytes));
const decodeKey = value => Uint8Array.from(atob(value), char => char.charCodeAt(0));

async function initialize(DB){
  // Provision only on setup so the existing PIN and workspace never depend on this schema.
  await DB.batch([
    DB.prepare(`CREATE TABLE IF NOT EXISTS workspace_passkeys (
      credential_id TEXT PRIMARY KEY, scope TEXT NOT NULL, public_key TEXT NOT NULL, counter INTEGER NOT NULL
    )`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS workspace_passkey_challenges (
      session TEXT NOT NULL, purpose TEXT NOT NULL, scope TEXT NOT NULL,
      challenge TEXT NOT NULL, expires INTEGER NOT NULL, PRIMARY KEY (session, purpose)
    )`)
  ]);
}

export async function workspacePasskeys({action, url, DB, input, session, pinSalt, ownerSalt, confirmPassword, issueUnlock, json}){
  const scope = JSON.stringify([url.origin, pinSalt, ownerSalt]);
  const rpID = url.hostname;
  const {id, response, password} = input ?? {};
  const setup = action.startsWith('passkey-setup-');
  const optionsRequest = action.endsWith('-options');
  const credentialId = optionsRequest ? id : response?.id;
  const purpose = setup ? 'setup' : 'unlock:' + credentialId;
  const findCredential = credentialId => DB.prepare(
    'SELECT * FROM workspace_passkeys WHERE credential_id = ? AND scope = ?'
  ).bind(credentialId, scope).first();
  const error = (message, status) => json({error:message}, status);
  const missing = () => error('Set up fingerprint unlock again in Settings.', 404);
  const failed = () => error('Device verification failed. Try again or use your app PIN.', 403);

  if(action === 'passkey-remove'){
    if(!validId(id))return missing();
    await DB.prepare('DELETE FROM workspace_passkeys WHERE credential_id = ? AND scope = ?').bind(id, scope).run();
    return json({ok:true});
  }

  if(optionsRequest){
    const now = Date.now();
    let options;
    if(setup){
      const confirmation = await confirmPassword(password);
      if(confirmation)return confirmation;
      await initialize(DB);
      options = await generateRegistrationOptions({
        rpID, rpName:'Steady Days', userName:'Steady Days owner',
        userID:new TextEncoder().encode(pinSalt), timeout:lifetime, attestationType:'none',
        authenticatorSelection:{authenticatorAttachment:'platform', residentKey:'preferred', userVerification:'required'},
        excludeCredentials:validId(id) && await findCredential(id) ? [{id}] : []
      });
    }else{
      if(!validId(id) || !await findCredential(id))return missing();
      options = await generateAuthenticationOptions({
        rpID, timeout:lifetime, allowCredentials:[{id}], userVerification:'required'
      });
    }
    await DB.batch([
      DB.prepare('DELETE FROM workspace_passkey_challenges WHERE expires <= ?').bind(now),
      DB.prepare(`INSERT INTO workspace_passkey_challenges VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(session, purpose) DO UPDATE SET scope=excluded.scope, challenge=excluded.challenge, expires=excluded.expires`
      ).bind(session, purpose, scope, options.challenge, now + lifetime)
    ]);
    return json(options);
  }

  if(!validId(response?.id))return failed();
  const challenge = await DB.prepare(`DELETE FROM workspace_passkey_challenges
    WHERE session = ? AND purpose = ? AND scope = ? AND expires > ? RETURNING challenge`
  ).bind(session, purpose, scope, Date.now()).first();
  if(!challenge)return error('This request expired. Try again.', 409);
  const expected = {expectedChallenge:challenge.challenge, expectedOrigin:url.origin, expectedRPID:rpID, requireUserVerification:true};

  if(setup){
    const result = await verifyRegistrationResponse({response, ...expected}).catch(()=>null);
    if(!result?.verified)return failed();
    const credential = result.registrationInfo.credential;
    const saved = await DB.prepare('INSERT OR IGNORE INTO workspace_passkeys VALUES (?, ?, ?, ?)')
      .bind(credential.id, scope, encodeKey(credential.publicKey), credential.counter).run();
    if(!saved.meta.changes)return error('This passkey is already registered. Choose a new passkey.',409);
    return json({id:credential.id});
  }

  const record = await findCredential(response.id);
  if(!record)return missing();
  const credential = {id:record.credential_id, publicKey:decodeKey(record.public_key), counter:record.counter};
  const result = await verifyAuthenticationResponse({response, credential, ...expected}).catch(()=>null);
  if(!result?.verified)return failed();
  const updated = await DB.prepare(`UPDATE workspace_passkeys SET counter = ?
    WHERE credential_id = ? AND scope = ? AND counter = ?`
  ).bind(result.authenticationInfo.newCounter, credential.id, scope, record.counter).run();
  if(!updated.meta.changes)return failed();
  return json({unlock:await issueUnlock()});
}
