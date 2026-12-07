import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { ConsoleLog, fetchUtils, TwaGenerator, TwaManifest } from '@bubblewrap/core';

const [site, packageId, versionCodeArg, versionName] = process.argv.slice(2);
if (!site || !packageId || !versionCodeArg || !versionName) {
  throw new Error('Usage: npm run generate -- https://your-public-app.example dev.thahube.steadydays 1 1.0.0');
}
const target = new URL(site);
if (target.protocol !== 'https:' || target.href !== target.origin + '/') {
  throw new Error('Enter only the HTTPS origin of the public workspace app.');
}
if (target.hostname === 'personal-development.thahube.workers.dev') {
  throw new Error('Use the separate public workspace deployment for the store build.');
}
if (!/^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+$/.test(packageId)) {
  throw new Error('Enter a valid Android application ID.');
}
const appVersionCode = Number(versionCodeArg);
if (!/^\d+$/.test(versionCodeArg) || !Number.isSafeInteger(appVersionCode) || appVersionCode < 1 || appVersionCode > 2100000000) {
  throw new Error('Enter an Android version code from 1 to 2100000000.');
}
if (!/^\d+\.\d+\.\d+$/.test(versionName)) {
  throw new Error('Enter a version name such as 1.0.0.');
}

const assets = new URL('../../public/', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('manifest.webmanifest', assets), 'utf8'));
const icon = await readFile(new URL('icon-512.png', assets));
const output = fileURLToPath(new URL('./project/', import.meta.url));
// Use the checked-in icon to make generation independent of network access to the public app.
await mkdir(output);
const iconServer = createServer((request, response) => {
  if (request.url !== '/icon.png') {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': 'image/png' }).end(icon);
});
await new Promise((resolve, reject) => {
  iconServer.once('error', reject);
  iconServer.listen(0, '127.0.0.1', resolve);
});
try {
  const iconUrl = 'http://127.0.0.1:' + iconServer.address().port + '/icon.png';
  const release = new TwaManifest({
    packageId,
    host: target.host,
    name: manifest.name,
    launcherName: manifest.short_name,
    display: manifest.display,
    startUrl: '/',
    fullScopeUrl: target.origin + '/',
    themeColor: manifest.theme_color,
    navigationColor: manifest.theme_color,
    backgroundColor: manifest.background_color,
    iconUrl,
    maskableIconUrl: iconUrl,
    enableNotifications: true,
    splashScreenFadeOutDuration: 200,
    signingKey: { path: '../upload-key.jks', alias: 'upload' },
    appVersion: versionName,
    appVersionCode,
    fallbackType: 'customtabs'
  });
  fetchUtils.setFetchEngine('node-fetch');
  await new TwaGenerator().createTwaProject(output, release, new ConsoleLog('Steady Days'));
  const releaseConfig = {
    ...release.toJson(),
    iconUrl: new URL('icon-512.png', target).href,
    maskableIconUrl: new URL('icon-512.png', target).href
  };
  await writeFile(new URL('./project/twa-manifest.json', import.meta.url), JSON.stringify(releaseConfig, null, 2)+'\n');
  console.log('Android project generated in mobile/android/project.');
} finally {
  await new Promise(resolve => iconServer.close(resolve));
}
