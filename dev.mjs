import { tideRequest } from './functions/api/tides.js';
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { Readable } from 'node:stream';
import { onRequest } from './functions/api/workspace.js';

const database = new DatabaseSync('.local.db');
const migrations = new URL('./migrations/', import.meta.url);
for (const name of (await readdir(migrations)).filter(name=>name.endsWith('.sql')).sort()) {
  database.exec(await readFile(new URL(name,migrations),'utf8'));
}
const DB = {
  prepare(sql) {
    const statement = database.prepare(sql);
    const bind = (...args) => ({
      first: () => statement.get(...args),
      all: () => ({results:statement.all(...args)}),
      run: () => ({meta:statement.run(...args)})
    });
    return {...bind(),bind};
  },
  batch(statements) {
    database.exec('BEGIN');
    try { const result=statements.map(s=>s.run()); database.exec('COMMIT'); return result; }
    catch (error) { database.exec('ROLLBACK'); throw error; }
  }
};
const env={DB,OWNER_PASSPHRASE:process.env.OWNER_PASSPHRASE || 'local-development-passphrase'};
const tideEnv={MSRO_TIDES_API_KEY:process.env.MSRO_TIDES_API_KEY,MSRO_TIDE_ISLAND:process.env.MSRO_TIDE_ISLAND};
const files={'/':'index.html','/app.js':'app.js','/offline.js':'offline.js','/look.js':'look.js','/journal-view.js':'journal-view.js','/habits-view.js':'habits-view.js','/trading-view.js':'trading-view.js','/trading-data.js':'trading-data.js','/trading-lessons.js':'trading-lessons.js','/excel.js':'excel.js','/english.js':'english.js','/daily-story.js':'daily-story.js','/reader.js':'reader.js','/pdf-view.js':'pdf-view.js','/vendor/standard_fonts/FoxitDingbats.pfb':'vendor/standard_fonts/FoxitDingbats.pfb','/vendor/standard_fonts/FoxitFixed.pfb':'vendor/standard_fonts/FoxitFixed.pfb','/vendor/standard_fonts/FoxitFixedBold.pfb':'vendor/standard_fonts/FoxitFixedBold.pfb','/vendor/standard_fonts/FoxitFixedBoldItalic.pfb':'vendor/standard_fonts/FoxitFixedBoldItalic.pfb','/vendor/standard_fonts/FoxitFixedItalic.pfb':'vendor/standard_fonts/FoxitFixedItalic.pfb','/vendor/standard_fonts/FoxitSerif.pfb':'vendor/standard_fonts/FoxitSerif.pfb','/vendor/standard_fonts/FoxitSerifBold.pfb':'vendor/standard_fonts/FoxitSerifBold.pfb','/vendor/standard_fonts/FoxitSerifBoldItalic.pfb':'vendor/standard_fonts/FoxitSerifBoldItalic.pfb','/vendor/standard_fonts/FoxitSerifItalic.pfb':'vendor/standard_fonts/FoxitSerifItalic.pfb','/vendor/standard_fonts/FoxitSymbol.pfb':'vendor/standard_fonts/FoxitSymbol.pfb','/vendor/standard_fonts/LICENSE_FOXIT':'vendor/standard_fonts/LICENSE_FOXIT','/vendor/standard_fonts/LICENSE_LIBERATION':'vendor/standard_fonts/LICENSE_LIBERATION','/vendor/standard_fonts/LiberationSans-Bold.ttf':'vendor/standard_fonts/LiberationSans-Bold.ttf','/vendor/standard_fonts/LiberationSans-BoldItalic.ttf':'vendor/standard_fonts/LiberationSans-BoldItalic.ttf','/vendor/standard_fonts/LiberationSans-Italic.ttf':'vendor/standard_fonts/LiberationSans-Italic.ttf','/vendor/standard_fonts/LiberationSans-Regular.ttf':'vendor/standard_fonts/LiberationSans-Regular.ttf','/vendor/pdf.min.mjs':'vendor/pdf.min.mjs','/vendor/pdf.worker.min.mjs':'vendor/pdf.worker.min.mjs','/grammar.js':'grammar.js','/books.js':'books.js','/words.js':'words.js','/videos.js':'videos.js','/english-videos.js':'english-videos.js','/fun-english.js':'fun-english.js','/fun-view.js':'fun-view.js','/book-grammar.js':'book-grammar.js','/careers.js':'careers.js','/career-year.js':'career-year.js','/self-development.js':'self-development.js','/youtube.js':'youtube.js','/wisdom.js':'wisdom.js','/sentences.js':'sentences.js','/vocabulary.js':'vocabulary.js','/nakaiy.js':'nakaiy.js','/tide-data.js':'tide-data.js','/tides-view.js':'tides-view.js','/zikr.js':'zikr.js','/zikr-view.js':'zikr-view.js','/money-viz.js':'money-viz.js','/ledger.js':'ledger.js','/style.css':'style.css','/icons.css':'icons.css','/modern.css':'modern.css','/vendor/inter-latin.woff2':'vendor/inter-latin.woff2','/quiet-atoll.webp':'quiet-atoll.webp','/quotes.js':'quotes.js','/sw.js':'sw.js','/notifications.js':'notifications.js','/favicon.ico':'favicon.ico','/ibrahim-thahuseen-logo.png':'ibrahim-thahuseen-logo.png','/steady-days-logo.webp':'steady-days-logo.webp','/steady-days-header.webp':'steady-days-header.webp','/steady-days-mark.webp':'steady-days-mark.webp','/icon-192.png':'icon-192.png','/icon-512.png':'icon-512.png','/manifest.webmanifest':'manifest.webmanifest'};
const types={html:'text/html',js:'text/javascript',mjs:'text/javascript',pfb:'application/octet-stream',ttf:'font/ttf',css:'text/css',png:'image/png',webp:'image/webp',ico:'image/x-icon',webmanifest:'application/manifest+json'};
const pageHeaders=Object.fromEntries([...(await readFile(new URL('./public/_headers',import.meta.url),'utf8')).matchAll(/^  ([\w-]+): (.+)$/gm)].map(match=>[match[1],match[2].trim()]));
createServer(async (req,res)=>{
  try {
    const url=new URL(req.url,`http://${req.headers.host}`);
    if(url.pathname==='/api/workspace'){
      const init={method:req.method,headers:req.headers};
      if(!['GET','HEAD'].includes(req.method)){init.body=Readable.toWeb(req);init.duplex='half';}
      const result=await onRequest({request:new Request(url,init),env});
      res.writeHead(result.status,Object.fromEntries(result.headers));
      return res.end(await result.text());
    }
    if(url.pathname==='/api/tides'){
      const result=await tideRequest(new Request(url,{method:req.method}),tideEnv);
      res.writeHead(result.status,Object.fromEntries(result.headers));
      return res.end(await result.text());
    }
    const file=files[url.pathname];
    if(!file){res.writeHead(404);return res.end();}
    const body=await readFile(new URL('./public/'+file,import.meta.url));
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()],...pageHeaders});
    res.end(body);
  } catch (error) {console.error(error.message);res.writeHead(500);res.end('Request failed');}
}).listen(Number(process.env.PORT||8788),'127.0.0.1',()=>console.log('Local app ready'));
