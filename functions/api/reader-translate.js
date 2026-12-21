// Authenticated and PIN-checked by workspace.js before this handler is invoked.
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const DAILY_LIMIT=50000;
export async function translateEpubPage(input,env){
  const paragraphs=input?.paragraphs;
  if(!Array.isArray(paragraphs)||paragraphs.length<1||paragraphs.length>128||paragraphs.some(p=>typeof p!=='string'||!p.trim()))return json({error:'Invalid translation paragraphs.'},400);
  const chars=paragraphs.reduce((n,p)=>n+Array.from(p).length,0);
  if(chars>5000)return json({error:'Translation batch is too large.'},400);
  if(!env.GOOGLE_TRANSLATE_API_KEY)return json({error:'Google Translate is not configured. Add GOOGLE_TRANSLATE_API_KEY in Cloudflare, or open paragraphs in Google Translate.'},503);
  try{
    const db=env.DB,day=Math.floor((Date.now()+5*3600000)/86400000);
    await db.prepare('CREATE TABLE IF NOT EXISTS reader_translation_usage (day INTEGER PRIMARY KEY, chars INTEGER NOT NULL)').run();
    const usage=await db.prepare(`INSERT INTO reader_translation_usage(day,chars) VALUES (?,?)
      ON CONFLICT(day) DO UPDATE SET chars=chars+excluded.chars WHERE chars+excluded.chars<=?
      RETURNING chars`).bind(day,chars,DAILY_LIMIT).first();
    if(!usage)return json({error:'Daily translation limit reached. Try again tomorrow.'},429);
    const response=await fetch('https://translation.googleapis.com/language/translate/v2',{
      method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':env.GOOGLE_TRANSLATE_API_KEY},
      body:JSON.stringify({q:paragraphs,source:'en',target:'dv',format:'text'}),redirect:'error',signal:AbortSignal.timeout(15000)
    });
    if(!response.ok)return json({error:'Google Translate could not complete the request. Check the API key, billing, and quota, then retry.'},502);
    const body=await response.json(),translations=body?.data?.translations?.map(x=>x.translatedText);
    if(!Array.isArray(translations)||translations.length!==paragraphs.length||translations.some(x=>typeof x!=='string'||!x.trim()))return json({error:'Google Translate returned an incomplete translation. Retry.'},502);
    return json({translations});
  }catch{return json({error:'Google Translate is temporarily unavailable. Retry.'},502);}
}
