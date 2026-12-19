// PDF pages are drawn as the original PDF, not rebuilt from extracted text.
let enginePromise;
export async function pdfEngine(){
  if(!enginePromise)enginePromise=import('./vendor/pdf.min.mjs').then(pdfjs=>{pdfjs.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.min.mjs';return pdfjs;}).catch(e=>{enginePromise=null;throw e;});
  return enginePromise;
}
export async function openOriginalPdf(source){
  const pdfjs=await pdfEngine();
  const task=pdfjs.getDocument({data:new Uint8Array(await source.arrayBuffer()),isEvalSupported:false,useWasm:false,useSystemFonts:true,disableFontFace:false,stopAtErrors:false,enableXfa:false,standardFontDataUrl:'/vendor/standard_fonts/'});
  return {pdfjs,task};
}
const tokenPattern=/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*|[^\p{L}\p{N}]+/gu;
const isWord=/^[\p{L}\p{N}]/u;
const multiply=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
// Convert PDF text runs into visual word bounds; adjacent separately positioned glyphs
// are joined by measuring the actual gap rather than inserting a space between runs.
export function pdfWordBounds(content,viewport,measure){
  const words=[];let current=null;
  const flush=()=>{if(current&&/[\p{L}]/u.test(current.word))words.push(current);current=null;};
  for(const item of content.items||[]){
    if(typeof item.str!=='string'||!item.transform)continue;
    if(!item.str){if(item.hasEOL)flush();continue;}
    const tx=multiply(viewport.transform,item.transform);
    const angle=Math.atan2(tx[1],tx[0]),h=Math.max(1,Math.hypot(tx[2],tx[3]));
    // Upright Latin text is the normal case. Rotated or vertical words remain
    // visible in the original PDF and can be searched manually.
    if(Math.abs(angle)>0.12){flush();continue;}
    const x=tx[4],baseline=tx[5],width=Math.abs(item.width*viewport.scale||0);
    if(!Number.isFinite(x)||!Number.isFinite(baseline)||!width){if(/\s/.test(item.str))flush();continue;}
    const font=content.styles?.[item.fontName]?.fontFamily||'serif';
    const length=s=>Math.max(0,measure?measure(s,h,font):[...s].length);
    const full=length(item.str)||1;
    for(const match of item.str.matchAll(tokenPattern)){
      const part=match[0],offset=match.index;
      const left=x+width*length(item.str.slice(0,offset))/full;
      const right=x+width*length(item.str.slice(0,offset+part.length))/full;
      if(!isWord.test(part)){flush();continue;}
      let join=false;
      if(current){
        const gap=left-current.right;
        const sameLine=Math.abs(baseline-current.baseline)<=Math.max(h,current.height)*0.30;
        // Typical inter-letter gaps are much smaller than the visual word space.
        join=sameLine&&gap>=-h*0.22&&gap<=Math.max(0.7,h*0.17);
      }
      if(join){
        current.word+=part;current.right=Math.max(current.right,right);current.top=Math.min(current.top,baseline-h);
        current.bottom=Math.max(current.bottom,baseline+h*0.20);
      }else{
        flush();current={word:part,left,right,top:baseline-h,bottom:baseline+h*0.20,baseline,height:h};
      }
    }
    if(item.hasEOL)flush();
  }
  flush();
  return words.filter(w=>w.right>w.left&&w.bottom>w.top&&w.left<viewport.width&&w.right>0&&w.top<viewport.height&&w.bottom>0);
}
export async function pdfMetadata(source){
  const {task}=await openOriginalPdf(source);
  try{
    const doc=await task.promise,meta=await doc.getMetadata().catch(()=>null);
    return {total:doc.numPages,title:meta?.info?.Title||'',author:meta?.info?.Author||''};
  }catch(e){if(e?.name==='PasswordException')throw Error('Password-protected PDFs are not supported.');throw e;}
  finally{await task.destroy().catch(()=>{});}
}
