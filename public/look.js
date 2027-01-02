// How the app looks on this device. Saved in this browser only, never with the workspace data.
const KEY='steady-days:look', PHOTO='steady-days:wall-photo';
export const accents=[['#174a7c','Blue'],['#0b7285','Teal'],['#1f7a4d','Green'],['#a8710a','Gold'],['#c2541b','Orange'],['#b3313b','Red'],['#b0357a','Pink'],['#6a45c4','Purple'],['#4a5563','Grey']];
const sizes=[['small','Small',15],['normal','Normal',16],['large','Large',17.5],['huge','Extra large',19]];
const fonts=[['modern','Modern',''],['phone','Phone font','system-ui,-apple-system,Roboto,sans-serif'],['classic','Classic','Georgia,"Noto Serif","Times New Roman",serif'],['clear','Easy read','Verdana,"DejaVu Sans",Tahoma,sans-serif']];
const iconStyles=[['colour','Colourful'],['one','My colour'],['soft','Soft'],['plain','Simple']], shapes=[['round','Rounded'],['circle','Circle'],['square','Square']];
const walls=[['','Plain'],['ocean','Ocean'],['sunset','Sunset'],['lagoon','Lagoon'],['forest','Forest'],['lavender','Lavender'],['sand','Sand'],['night','Night']];
const defaults={accent:'',size:'normal',font:'modern',icons:'colour',shape:'round',wall:'',name:'Ibrahim',order:[],hidden:['settings'],mode:''};
export let look={...defaults,hidden:[...defaults.hidden]};
let photo='';
const list=value=>Array.isArray(value)?value.filter(item=>typeof item==='string').slice(0,60):[];
const one=(value,options,fallback)=>options.some(([id])=>id===value)?value:fallback;
export function loadLook(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{};
    look={accent:/^#[0-9a-f]{6}$/i.test(saved.accent)?saved.accent:'',size:one(saved.size,sizes,'normal'),font:one(saved.font,fonts,'modern'),icons:one(saved.icons,iconStyles,'colour'),shape:one(saved.shape,shapes,'round'),
      wall:saved.wall==='photo'?'photo':one(saved.wall,walls,''),name:typeof saved.name==='string'?saved.name.slice(0,24):defaults.name,order:list(saved.order),hidden:saved.hidden?list(saved.hidden):[...defaults.hidden],mode:saved.mode==='auto'?'auto':''};
    photo=localStorage.getItem(PHOTO)||'';
    if(!/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(photo))photo='';
  }catch{}
  if(look.wall==='photo'&&!photo)look.wall='';
}
export function saveLook(change){
  look={...look,...change};
  try{localStorage.setItem(KEY,JSON.stringify(look));return true;}catch{return false;}
}
export const homeIds=all=>[...look.order.filter(id=>all.includes(id)),...all.filter(id=>!look.order.includes(id))];

/* Colours: one colour becomes a full set that is always easy to read. */
const parts=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function toHsl(hex){
  const [r,g,b]=parts(hex).map(n=>n/255), high=Math.max(r,g,b), low=Math.min(r,g,b), span=high-low, l=(high+low)/2;
  if(!span)return [0,0,l];
  const h=high===r?(g-b)/span+(g<b?6:0):high===g?(b-r)/span+2:(r-g)/span+4;
  return [h*60,span/(1-Math.abs(2*l-1)),l];
}
export function fromHsl(h,s,l){
  const a=s*Math.min(l,1-l);
  return '#'+[0,8,4].map(n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');}).join('');
}
const light=hex=>{const [r,g,b]=parts(hex).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;};
export const contrast=(a,b)=>{const [x,y]=[light(a),light(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05);};
export function palette(hex,dark){
  let [h,s,l]=toHsl(hex);
  const back=dark?'#1a2b43':'#eef2f7', step=dark?.01:-.01;
  l=dark?Math.max(l,.55):Math.min(l,.9);
  l=Math.min(l,.96);
  while(contrast(fromHsl(h,s,l),back)<(dark?5.2:5)&&l>.02&&l<.97)l+=step;
  const action=fromHsl(h,s,l);
  return {action,hover:fromHsl(h,s,Math.max(.05,Math.min(.95,l+(dark?.08:-.07)))),on:dark?'#0a1320':'#ffffff',
    wash:fromHsl(h,Math.min(s,.5),.945),deep:fromHsl(h,Math.min(s,.65),.17),end:fromHsl(h,Math.min(s,.62),.32),tile:[fromHsl(h,Math.min(s,.75),.46),fromHsl(h,Math.min(s,.8),.31)]};
}
export function applyLook({dark,modern}){
  const root=document.documentElement, style=root.style;
  for(const name of ['--action','--action-hover','--on-action','--accent','--wash','--dark','--panel-end','--plum','--plum-wash','--macaw-gold','--panel-gradient','--look-a','--look-b','--wall-photo'])style.removeProperty(name);
  const set=values=>Object.entries(values).forEach(([name,value])=>style.setProperty(name,value)), base=palette(look.accent||(dark?'#2f6fb0':'#174a7c'),dark);
  set({'--look-a':base.tile[0],'--look-b':base.tile[1]});
  if(look.accent){
    set({'--action':base.action,'--action-hover':base.hover,'--on-action':base.on});
    if(modern&&dark)set({'--macaw-gold':base.action,'--accent':base.action,'--panel-gradient':`linear-gradient(140deg,${base.deep},${base.end})`});
    if(modern&&!dark)set({'--accent':base.action,'--wash':base.wash,'--plum-wash':base.wash,'--dark':base.deep,'--panel-end':base.end,'--plum':base.end});
  }
  style.fontSize=look.size==='normal'?'':sizes.find(([id])=>id===look.size)[2]+'px';
  style.fontFamily=fonts.find(([id])=>id===look.font)[2];
  root.dataset.icons=look.icons;root.dataset.shape=look.shape;
  if(look.wall)root.dataset.wall=look.wall;else delete root.dataset.wall;
  if(look.wall==='photo')style.setProperty('--wall-photo',`url("${photo}")`);
}

/* A photo from the phone becomes a small picture that stays on this device. */
async function readPhoto(file){
  let picture;
  try{picture=await createImageBitmap(file);}catch{throw Error('This picture cannot be opened. Choose a JPG or PNG photo.');}
  let longest=1500;
  for(const quality of [.8,.7,.55]){
    const scale=Math.min(1,longest/Math.max(picture.width,picture.height)), canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(picture.width*scale));canvas.height=Math.max(1,Math.round(picture.height*scale));
    canvas.getContext('2d').drawImage(picture,0,0,canvas.width,canvas.height);
    const url=canvas.toDataURL('image/jpeg',quality);
    if(url.length<900000||quality===.55)return url;
    longest-=300;
  }
}

/* The Personalize page */
let tab='colour';
export function mountLook(root,ctx){
  const {esc,toast,themes,theme,pages,labels,all}=ctx, dark=ctx.isDark();
  const choices=(name,options,value,label)=>`<div class="lk-choices" role="group" aria-label="${label}">${options.map(([id,text])=>`<button type="button" data-look="${name}:${id}" aria-pressed="${id===value}">${text}</button>`).join('')}</div>`;
  const tile=(id,text)=>`<span class="launcher-app app-${id}"><span class="launcher-icon"><span><span class="nav-icon icon-${id}"></span></span></span><span class="launcher-label">${text}</span></span>`;
  const mode=look.mode==='auto'?'auto':theme==='daylight'?'light':theme==='macaw'?'dark':'';
  const panels={
    colour:()=>`<section class="lk-card"><h2>Light or dark</h2>${choices('mode',[['light','Light'],['dark','Dark'],['auto','Automatic']],mode,'Light or dark')}<p>Automatic follows your phone.</p></section>
      <section class="lk-card"><h2>My colour</h2><div class="lk-colours" role="group" aria-label="My colour"><button type="button" class="lk-none" data-look="accent:" aria-pressed="${!look.accent}">Theme</button>
        ${accents.map(([hex,name])=>`<button type="button" class="lk-dot" data-look="accent:${hex}" data-colour="${hex}" aria-pressed="${look.accent===hex}" aria-label="${name}" title="${name}"></button>`).join('')}
        <label class="lk-own" title="Choose any colour"><input type="color" value="${look.accent||'#174a7c'}" aria-label="Choose any colour"><span>Any colour</span></label></div><p>Buttons, rings and headings use this colour. The app keeps it easy to read.</p></section>
      <details class="lk-card"${mode?'':' open'}><summary>All colour themes</summary><div class="theme-options" role="group" aria-label="Colour theme">${Object.entries(themes).map(([id,{label}])=>`<button type="button" class="theme-option" data-look="theme:${id}" aria-pressed="${id===theme&&look.mode!=='auto'}"><span class="theme-swatch swatch-${id}" aria-hidden="true"></span><span>${esc(label)}</span></button>`).join('')}</div></details>`,
    home:()=>{const ids=homeIds(all), shown=ids.filter(id=>!look.hidden.includes(id));return `<section class="lk-card"><h2>My name</h2><label class="lk-name"><span class="visually-hidden">My name</span><input id="lk-name" maxlength="24" value="${esc(look.name)}" placeholder="Your name" autocomplete="off"></label></section>
      <section class="lk-card"><h2>Home background</h2><div class="lk-walls" role="group" aria-label="Home background">${walls.map(([id,name])=>`<button type="button" data-look="wall:${id}" aria-pressed="${look.wall===id}"><span class="lk-wall wall-${id||'plain'}" aria-hidden="true"></span>${name}</button>`).join('')}${photo?`<button type="button" data-look="wall:photo" aria-pressed="${look.wall==='photo'}"><span class="lk-wall wall-photo" aria-hidden="true"></span>My photo</button>`:''}</div>
        <div class="lk-photo"><label class="lk-file"><input type="file" accept="image/*"><span>${photo?'Change my photo':'Use my own photo'}</span></label>${photo?'<button type="button" data-look="photo-remove">Remove photo</button>':''}</div><p>Your photo stays on this phone. It is not uploaded.</p></section>
      <section class="lk-card"><h2>Icon colours</h2>${choices('icons',iconStyles,look.icons,'Icon colours')}<h2>Icon shape</h2>${choices('shape',shapes,look.shape,'Icon shape')}</section>
      <section class="lk-card"><h2>Icons on home</h2><p>${shown.length} shown. Up to 16 fit on one screen. Hidden pages stay in More.</p><ul class="lk-list">${ids.map((id,i)=>{const on=!look.hidden.includes(id), name=esc(labels[id]||pages[id]);return `<li class="${on?'':'off'}"><span class="launcher-app app-${id}" aria-hidden="true"><span class="launcher-icon"><span><span class="nav-icon icon-${id}"></span></span></span></span><strong>${name}</strong>
        <button type="button" data-look="up:${id}" aria-label="Move ${name} up" ${i?'':'disabled'}>↑</button><button type="button" data-look="down:${id}" aria-label="Move ${name} down" ${i<ids.length-1?'':'disabled'}>↓</button><button type="button" class="lk-switch" role="switch" data-look="show:${id}" aria-checked="${on}" aria-label="Show ${name}"><i></i></button></li>`;}).join('')}</ul></section>`;},
    text:()=>`<section class="lk-card"><h2>Text size</h2>${choices('size',sizes,look.size,'Text size')}<p>With large text, the home screen may scroll a little.</p></section>
      <section class="lk-card"><h2>Letter style</h2><div class="lk-fonts" role="group" aria-label="Letter style">${fonts.map(([id,name])=>`<button type="button" data-look="font:${id}" class="font-${id}" aria-pressed="${look.font===id}"><b>Aa</b>${name}</button>`).join('')}</div></section>`
  };
  const first=homeIds(all).filter(id=>!look.hidden.includes(id)).slice(0,4);
  root.innerHTML=`<div class="hb-top canvas-top"><button type="button" class="hb-back" data-look="back" aria-label="Back to settings"><span class="nav-icon icon-h-left" aria-hidden="true"></span></button><div><h1 tabindex="-1">Personalize</h1><small>Only on this device</small></div></div>
    <section class="lk-preview" aria-label="Preview"><strong>Good morning${look.name?', '+esc(look.name):''}</strong><div class="lk-sample"><span>3 of 4 habits done</span><b>Done</b></div><div class="lk-apps" aria-hidden="true">${first.map(id=>tile(id,labels[id]||pages[id])).join('')}</div></section>
    <div class="segmented module-tabs lk-tabs" role="group" aria-label="What to change">${[['colour','Colours'],['home','Home'],['text','Text']].map(([id,name])=>`<button type="button" data-look="tab:${id}" aria-pressed="${tab===id}">${name}</button>`).join('')}</div>
    ${panels[tab]()}<button type="button" class="lk-reset" data-look="reset">Go back to the original look</button>`;
  root.querySelectorAll('[data-colour]').forEach(node=>node.style.setProperty('--dot',node.dataset.colour));
  const again=focus=>{ctx.apply();const y=window.scrollY;mountLook(root,{...ctx,theme:ctx.current()});window.scrollTo(0,y);if(focus)root.querySelector(`[data-look="${CSS.escape(focus)}"]`)?.focus({preventScroll:true});};
  const keep=(change,focus)=>{if(!saveLook(change))toast('This browser could not save your choice.');again(focus);};
  root.onclick=event=>{
    const node=event.target.closest('[data-look]');if(!node||node.disabled)return;
    const action=node.dataset.look, at=action.indexOf(':'), name=at<0?action:action.slice(0,at), value=at<0?'':action.slice(at+1);
    if(name==='back'){ctx.back();return;}
    if(name==='tab'){tab=value;again(action);return;}
    if(name==='mode'){ctx.setTheme(value==='auto'?ctx.auto():value==='dark'?'macaw':'daylight');keep({mode:value==='auto'?'auto':''},action);return;}
    if(name==='theme'){ctx.setTheme(value);keep({mode:'',accent:''},action);return;}
    if(name==='show'){keep({hidden:look.hidden.includes(value)?look.hidden.filter(id=>id!==value):[...look.hidden,value]},action);return;}
    if(name==='up'||name==='down'){const order=homeIds(all), i=order.indexOf(value), to=i+(name==='up'?-1:1);if(to<0||to>=order.length)return;[order[i],order[to]]=[order[to],order[i]];keep({order},action);return;}
    if(name==='photo-remove'){photo='';try{localStorage.removeItem(PHOTO);}catch{}keep({wall:look.wall==='photo'?'':look.wall});return;}
    if(name==='reset'){if(!confirm('Go back to the original look? Your records do not change.'))return;photo='';try{localStorage.removeItem(PHOTO);}catch{}ctx.setTheme('daylight');keep({...defaults,hidden:[...defaults.hidden]});toast('The original look is back.');return;}
    keep({[name]:value},action);
  };
  const colour=root.querySelector('.lk-own input');
  if(colour){colour.oninput=()=>{saveLook({accent:colour.value});ctx.apply();};colour.onchange=()=>keep({accent:colour.value});}
  const nameField=root.querySelector('#lk-name');
  if(nameField)nameField.oninput=()=>{saveLook({name:nameField.value.trim().slice(0,24)});root.querySelector('.lk-preview strong').textContent='Good morning'+(look.name?', '+look.name:'');};
  const file=root.querySelector('.lk-file input');
  if(file)file.onchange=async()=>{
    if(!file.files[0])return;
    try{const url=await readPhoto(file.files[0]);try{localStorage.setItem(PHOTO,url);}catch{throw Error('There is no space to save this photo. Try a smaller one.');}photo=url;keep({wall:'photo'});}
    catch(error){toast(error.message);}
  };
}
