import { accountsBalance, accountMovement, currencies, currencyOf, everydayIds, isSeparate, netFlow, savedFor, savingsPlan, transactionParts } from './ledger.js?v=20270102-trading';

const bytes = new TextEncoder();
const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const xml = value => String(value??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const sheetsNS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const officeNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const pkgNS = 'http://schemas.openxmlformats.org/package/2006/relationships';

function crc32(data){
  let crc=-1;
  for(const b of data){
    crc^=b;
    for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  }
  return (crc^-1)>>>0;
}

function zip(files){
  const parts=[], directory=[];
  let start=0, directorySize=0;
  for(const [path,content] of files){
    const filename=bytes.encode(path), data=bytes.encode(content), crc=crc32(data);
    const local=new DataView(new ArrayBuffer(30)), central=new DataView(new ArrayBuffer(46));
    local.setUint32(0,0x04034b50,true);local.setUint16(4,20,true);
    local.setUint32(14,crc,true);local.setUint32(18,data.length,true);
    local.setUint32(22,data.length,true);local.setUint16(26,filename.length,true);
    central.setUint32(0,0x02014b50,true);central.setUint16(4,20,true);central.setUint16(6,20,true);
    central.setUint32(16,crc,true);central.setUint32(20,data.length,true);
    central.setUint32(24,data.length,true);central.setUint16(28,filename.length,true);central.setUint32(42,start,true);
    parts.push(local.buffer,filename,data);directory.push(central.buffer,filename);
    start+=30+filename.length+data.length;
    directorySize+=46+filename.length;
  }
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
  end.setUint32(12,directorySize,true);end.setUint32(16,start,true);
  return new Blob([...parts,...directory,end.buffer],{type:mime});
}

const drawingNS = 'http://schemas.openxmlformats.org/drawingml/2006/main', chartNS = 'http://schemas.openxmlformats.org/drawingml/2006/chart', placeNS = 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing';
const NAVY='174A7C', INK='14263B', SOFT='5B6B80', PALE='EAF1F8', BAND='F6F9FC', LINE='D5DEE8', GREEN='1F8A5B', RED='C8452F', GOLD='F2C14E';
const column = n => {let name='';for(n++;n;n=Math.floor((n-1)/26))name=String.fromCharCode(65+(n-1)%26)+name;return name;};
const serial = day => Date.parse(day)/86400000+25569;

/* A cell is a value, or {v:value, f:formula, s:style}. Values stay saved beside every formula, so phone viewers show them too. */
function styleBook(){
  const fonts=['<font><sz val="11"/><color rgb="FF'+INK+'"/><name val="Calibri"/><family val="2"/></font>'], fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'], borders=['<border><left/><right/><top/><bottom/><diagonal/></border>'], formats=[], cells=['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'], seen=new Map();
  const index=(list,item)=>{const at=list.indexOf(item);return at<0?list.push(item)-1:at;};
  return {
    id(style){
      if(!style)return 0;
      const key=JSON.stringify(style);if(seen.has(key))return seen.get(key);
      const font=index(fonts,`<font>${style.bold?'<b/>':''}${style.italic?'<i/>':''}<sz val="${style.size||11}"/><color rgb="FF${style.color||INK}"/><name val="Calibri"/><family val="2"/></font>`);
      const fill=style.fill?index(fills,`<fill><patternFill patternType="solid"><fgColor rgb="FF${style.fill}"/><bgColor indexed="64"/></patternFill></fill>`):0;
      const edge=(name,kind)=>kind?`<${name} style="${kind==='strong'?'medium':'thin'}"><color rgb="FF${kind==='strong'?NAVY:LINE}"/></${name}>`:`<${name}/>`;
      const border=index(borders,`<border><left/><right/>${edge('top',style.top)}${edge('bottom',style.bottom)}<diagonal/></border>`);
      const format=style.format?164+index(formats,style.format):0;
      const id=cells.push(`<xf numFmtId="${format}" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" horizontal="${style.align||(style.indent?'left':'general')}"${style.wrap?' wrapText="1"':''}${style.indent?` indent="${style.indent}"`:''}/></xf>`)-1;
      seen.set(key,id);return id;
    },
    xml:()=>declaration+`<styleSheet xmlns="${sheetsNS}">${formats.length?`<numFmts count="${formats.length}">${formats.map((format,i)=>`<numFmt numFmtId="${164+i}" formatCode="${xml(format)}"/>`).join('')}</numFmts>`:''}<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="${borders.length}">${borders.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${cells.length}">${cells.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="3"><dxf><font><b/><color rgb="FF${RED}"/></font></dxf><dxf><font><b/><color rgb="FF9A6A00"/></font></dxf><dxf><font><color rgb="FF${GREEN}"/></font></dxf></dxfs></styleSheet>`
  };
}
function sheetXml(sheet,styles,first,hasDrawing){
  const {rows,widths=[],heights={},merges=[],freeze,filter,rules=[],wide=true,color=NAVY,titles}=sheet;
  const body=rows.map((row,r)=>{
    if(!row?.length)return heights[r]?`<row r="${r+1}" ht="${heights[r]}" customHeight="1"/>`:'';
    const cells=row.map((cell,c)=>{
      if(cell===undefined||cell===null)return '';
      const {v,f,s}=typeof cell==='object'?cell:{v:cell}, at=`r="${column(c)}${r+1}" s="${styles.id(s)}"`, number=typeof v==='number'&&Number.isFinite(v), formula=f?`<f>${xml(f)}</f>`:'';
      if(number)return `<c ${at}>${formula}<v>${v}</v></c>`;
      if(v===undefined||v==='')return f?`<c ${at} t="str">${formula}<v></v></c>`:`<c ${at}/>`;
      return f?`<c ${at} t="str">${formula}<v>${xml(v)}</v></c>`:`<c ${at} t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
    }).join('');
    return `<row r="${r+1}"${heights[r]?` ht="${heights[r]}" customHeight="1"`:''}>${cells}</row>`;
  }).join('');
  const pane=freeze?`<pane ${freeze.columns?`xSplit="${freeze.columns}" `:''}ySplit="${freeze.rows}" topLeftCell="${column(freeze.columns||0)}${freeze.rows+1}" activePane="${freeze.columns?'bottomRight':'bottomLeft'}" state="frozen"/>`:'';
  return declaration+`<worksheet xmlns="${sheetsNS}" xmlns:r="${officeNS}"><sheetPr><tabColor rgb="FF${color}"/><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0"${first?' tabSelected="1"':''} workbookViewId="0">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="18" customHeight="1"/>${widths.length?`<cols>${widths.map((width,i)=>`<col min="${i+1}" max="${i+1}" width="${width}" customWidth="1"/>`).join('')}</cols>`:''}<sheetData>${body}</sheetData>${filter?`<autoFilter ref="${filter}"/>`:''}${merges.length?`<mergeCells count="${merges.length}">${merges.map(ref=>`<mergeCell ref="${ref}"/>`).join('')}</mergeCells>`:''}${rules.map(({range,xml:rule})=>`<conditionalFormatting sqref="${range}">${rule}</conditionalFormatting>`).join('')}<printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${wide?'landscape':'portrait'}" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>&amp;L&amp;9Steady Days money report&amp;R&amp;9Page &amp;P of &amp;N</oddFooter></headerFooter>${hasDrawing?'<drawing r:id="rId1"/>':''}</worksheet>`;
}
const words=(size,color,bold=false)=>`<a:defRPr sz="${size}" b="${bold?1:0}"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill></a:defRPr>`;
function chartXml({title,bars='col',series,format='#,##0'}){
  const list=(tag,ref,values,number)=>`<c:${tag}><c:${number?'num':'str'}Ref><c:f>${xml(ref)}</c:f><c:${number?'num':'str'}Cache>${number?`<c:formatCode>${tag==='cat'?'mmm yy':format}</c:formatCode>`:''}<c:ptCount val="${values.length}"/>${values.map((value,i)=>`<c:pt idx="${i}"><c:v>${xml(value)}</c:v></c:pt>`).join('')}</c:${number?'num':'str'}Cache></c:${number?'num':'str'}Ref></c:${tag}>`;
  const dated=typeof series[0].labels[0]==='number';
  const axis=(grid,position,id,cross,tag,extra)=>`<c:${tag}><c:axId val="${id}"/><c:scaling><c:orientation val="${bars==='bar'&&tag==='catAx'?'maxMin':'minMax'}"/>${grid?'<c:min val="0"/>':''}</c:scaling><c:delete val="${grid&&bars==='bar'?1:0}"/><c:axPos val="${position}"/>${grid?`<c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="${LINE}"/></a:solidFill></a:ln></c:spPr></c:majorGridlines>`:''}<c:numFmt formatCode="${grid?'#,##0':dated?'mmm yy':'General'}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/><c:spPr><a:ln><a:solidFill><a:srgbClr val="${LINE}"/></a:solidFill></a:ln></c:spPr><c:txPr><a:bodyPr/><a:p><a:pPr>${words(900,SOFT)}</a:pPr><a:endParaRPr lang="en-GB"/></a:p></c:txPr><c:crossAx val="${cross}"/><c:crosses val="${bars==='bar'&&grid?'max':'autoZero'}"/>${extra}</c:${tag}>`;
  return declaration+`<c:chartSpace xmlns:c="${chartNS}" xmlns:a="${drawingNS}" xmlns:r="${officeNS}"><c:roundedCorners val="0"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:p><a:pPr>${words(1300,INK,true)}</a:pPr><a:r><a:rPr lang="en-GB" sz="1300" b="1"><a:solidFill><a:srgbClr val="${INK}"/></a:solidFill></a:rPr><a:t>${xml(title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:barChart><c:barDir val="${bars}"/><c:grouping val="clustered"/><c:varyColors val="0"/>${series.map((item,i)=>`<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:strRef><c:f>${xml(item.nameRef)}</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${xml(item.name)}</c:v></c:pt></c:strCache></c:strRef></c:tx><c:spPr><a:solidFill><a:srgbClr val="${item.color}"/></a:solidFill></c:spPr><c:invertIfNegative val="0"/>${bars==='bar'?`<c:dLbls><c:numFmt formatCode="#,##0" sourceLinked="0"/><c:spPr><a:noFill/></c:spPr><c:txPr><a:bodyPr/><a:p><a:pPr>${words(900,INK)}</a:pPr><a:endParaRPr lang="en-GB"/></a:p></c:txPr><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls>`:''}${list('cat',item.labelsRef,item.labels,dated)}${list('val',item.valuesRef,item.values,true)}</c:ser>`).join('')}<c:gapWidth val="${bars==='bar'?45:70}"/><c:axId val="1001"/><c:axId val="1002"/></c:barChart>${axis(false,bars==='bar'?'l':'b',1001,1002,'catAx','<c:auto val="0"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/>')}${axis(true,bars==='bar'?'b':'l',1002,1001,'valAx','<c:crossBetween val="between"/>')}<c:spPr><a:noFill/></c:spPr></c:plotArea>${series.length>1?`<c:legend><c:legendPos val="b"/><c:overlay val="0"/><c:txPr><a:bodyPr/><a:p><a:pPr>${words(1000,INK)}</a:pPr><a:endParaRPr lang="en-GB"/></a:p></c:txPr></c:legend>`:''}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln w="9525"><a:solidFill><a:srgbClr val="${LINE}"/></a:solidFill></a:ln></c:spPr></c:chartSpace>`;
}
const drawingXml=charts=>declaration+`<xdr:wsDr xmlns:xdr="${placeNS}" xmlns:a="${drawingNS}">${charts.map(({from,to,title},i)=>`<xdr:twoCellAnchor>${[['from',from],['to',to]].map(([tag,[col,row]])=>`<xdr:${tag}><xdr:col>${col}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${row}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:${tag}>`).join('')}<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${i+2}" name="Chart ${i+1}" descr="${xml(title)}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="${chartNS}"><c:chart xmlns:c="${chartNS}" xmlns:r="${officeNS}" r:id="rId${i+1}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`).join('')}</xdr:wsDr>`;

export function workbook(sheets){
  const styles=styleBook(), type='application/vnd.openxmlformats-officedocument.', override=(path,kind)=>`<Override PartName="/${path}" ContentType="${type}${kind}+xml"/>`;
  const links=list=>declaration+`<Relationships xmlns="${pkgNS}">${list.map(([kind,target],i)=>`<Relationship Id="rId${i+1}" Type="${officeNS}/${kind}" Target="${target}"/>`).join('')}</Relationships>`;
  const files=[], types=[], names=[];let charts=0, drawings=0;
  sheets.forEach((sheet,i)=>{
    const drawn=sheet.charts||[], path=`xl/worksheets/sheet${i+1}.xml`;
    files.push([path,sheetXml(sheet,styles,!i,drawn.length>0)]);types.push(override(path,'spreadsheetml.worksheet'));
    if(sheet.filter)names.push(`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${xml(sheet.name)}'!${sheet.filter.replace(/([A-Z]+)(\d+)/g,'$$$1$$$2')}</definedName>`);
    if(sheet.titles)names.push(`<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${xml(sheet.name)}'!$${sheet.titles}:$${sheet.titles}</definedName>`);
    if(!drawn.length)return;
    drawings++;
    files.push([`xl/worksheets/_rels/sheet${i+1}.xml.rels`,links([['drawing',`../drawings/drawing${drawings}.xml`]])],[`xl/drawings/drawing${drawings}.xml`,drawingXml(drawn)]);
    types.push(override(`xl/drawings/drawing${drawings}.xml`,'drawing'));
    files.push([`xl/drawings/_rels/drawing${drawings}.xml.rels`,links(drawn.map(chart=>{charts++;files.push([`xl/charts/chart${charts}.xml`,chartXml(chart)]);types.push(override(`xl/charts/chart${charts}.xml`,'drawingml.chart'));return ['chart',`../charts/chart${charts}.xml`];}))]);
  });
  return zip([
    ['[Content_Types].xml',declaration+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${override('xl/workbook.xml','spreadsheetml.sheet.main')}${override('xl/styles.xml','spreadsheetml.styles')}${types.join('')}</Types>`],
    ['_rels/.rels',links([['officeDocument','xl/workbook.xml']])],
    ['xl/workbook.xml',declaration+`<workbook xmlns="${sheetsNS}" xmlns:r="${officeNS}"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${sheets.map(({name},i)=>`<sheet name="${xml(name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets>${names.length?`<definedNames>${names.join('')}</definedNames>`:''}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels',links([...sheets.map((_,i)=>['worksheet',`worksheets/sheet${i+1}.xml`]),['styles','styles.xml']])],
    ['xl/styles.xml',styles.xml()],...files
  ]);
}

/* The money report */
const MONEY='#,##0.00;[Red]-#,##0.00;"–"', PLAIN='#,##0.00', DAY='dd mmm yyyy', MONTH='mmm yyyy', PERCENT='0%';
const S={
  title:{size:20,bold:true,color:'FFFFFF',fill:NAVY,indent:1},titleFill:{fill:NAVY},sub:{color:'DCE8F4',fill:NAVY,indent:1},
  section:{size:13,bold:true,color:NAVY,bottom:'strong'},line:{bottom:'strong'},
  head:{bold:true,color:'FFFFFF',fill:NAVY,align:'left',wrap:true},headRight:{bold:true,color:'FFFFFF',fill:NAVY,align:'right',wrap:true},
  note:{color:SOFT,italic:true},total:{bold:true,fill:PALE,top:'strong'}
};
const cell=(v,s,f)=>({v,s,f});
const body=(row,extra={})=>({bottom:'thin',...(row%2?{fill:BAND}:{}),...extra});
const nice=day=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(day));
const monthName=month=>new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01'));
const nextMonth=month=>{const [year,at]=month.split('-').map(Number);return new Date(Date.UTC(year,at,1)).toISOString().slice(0,7);};
const banner=(title,sub,columns)=>[[cell(title,S.title),...Array(columns-1).fill(cell('',S.titleFill))],[cell(sub,S.sub),...Array(columns-1).fill(cell('',S.titleFill))],[]];
const bannerLook=columns=>({heights:{0:36,1:22,2:10},merges:[`A1:${column(columns-1)}1`,`A2:${column(columns-1)}2`]});
const heading=(text,columns)=>[cell(text,S.section),...Array(columns-1).fill(cell('',S.line))];
const sum=(list,pick)=>list.reduce((total,item)=>total+pick(item),0);

function transactionSheet(data,transactions,used,sub){
  const accounts=new Map(data.accounts.map(a=>[a.id,a])), goals=new Map(data.savings.map(g=>[g.id,g.title])), ids=Object.fromEntries(currencies.map(c=>[c,everydayIds(data.accounts,c)]));
  const lines=transactions.flatMap(t=>{
    const parts=transactionParts(t), c=currencyOf(accounts.get(t.account));
    return parts.map((part,i)=>({t,c,part,count:parts.length,i,change:Object.fromEntries(used.map(currency=>[currency,parts.length>1?(ids[currency].has(t.account)?(t.type==='income'?1:-1)*part.amount:0):netFlow(t,ids[currency])]))}));
  });
  const columns=[
    ['Date',13,l=>serial(l.t.date),{format:DAY,align:'left'}],
    ['Type',11,l=>l.t.type==='income'?'Income':l.t.type==='expense'?'Expense':'Transfer',null],
    ['Category',20,l=>l.part.category||(l.t.type==='transfer'?'Transfer':'')],
    ['Note',30,l=>[l.t.note,l.count>1?`(part ${l.i+1} of ${l.count})`:''].filter(Boolean).join(' '),{wrap:true}],
    ['Merchant',18,l=>l.t.merchant||''],
    ['Account',22,l=>accounts.get(l.t.account)?.title||''],
    ['To account',22,l=>accounts.get(l.t.destination)?.title||''],
    ['Currency',10,l=>l.c,{align:'center'}],
    ['Amount',15,l=>l.part.amount/100,{format:PLAIN}],
    ...used.map(c=>[`Cash flow ${c}`,16,l=>l.change[c]/100,{format:MONEY}]),
    ['Received',14,l=>l.t.received===undefined?'':l.t.received/100,{format:PLAIN}],
    ['Rate (MVR per USD)',12,l=>l.t.received===undefined?'':l.t.rate,{format:'0.00##'}],
    ['Savings goal',18,l=>goals.get(l.t.goal)||'',{indent:1}],
    ['Tags',16,l=>l.t.tags||''],
    ['Repeats',10,l=>l.t.recurring?'Yes':'',{align:'center'}]
  ];
  const rows=[...banner('Transactions',sub,columns.length),columns.map(([name,,,style])=>cell(name,style?.format&&style.format!==DAY?S.headRight:style?.indent?{...S.head,indent:1}:S.head))];
  lines.forEach((line,r)=>rows.push(columns.map(([name,,value,style])=>{const v=value(line), color=name==='Type'?{color:v==='Income'?GREEN:v==='Expense'?RED:NAVY,bold:true}:{};return cell(v,body(r,{...style,...color}));})));
  if(!lines.length)rows.push([cell('No transactions in this period.',S.note)]);
  const look=bannerLook(columns.length), last=Math.max(5,4+lines.length);
  const at=name=>column(columns.findIndex(([title])=>title===name)), range=name=>`Transactions!$${at(name)}$5:$${at(name)}$${last}`;
  return {sheet:{name:'Transactions',rows,widths:columns.map(([,width])=>width),...look,heights:{...look.heights,3:32},freeze:{rows:4,columns:1},filter:`A4:${column(columns.length-1)}${last}`,titles:4,color:'5B6B80'},lines,range};
}
export function transactionReport(data,transactions,label){
  const used=currencies.filter(c=>transactions.some(t=>[t.account,t.destination].some(id=>id&&currencyOf(data.accounts.find(a=>a.id===id))===c)));
  return workbook([transactionSheet(data,transactions,used.length?used:['MVR'],label).sheet]);
}
export function financeReport(data,{from='',to='',label='All records',today,name='',only}={}){
  const accountOf=new Map(data.accounts.map(a=>[a.id,a])), touches=(t,c)=>[t.account,t.destination].some(id=>id&&currencyOf(accountOf.get(id))===c);
  const transactions=data.transactions.filter(t=>(!from||t.date>=from)&&(!to||t.date<=to)&&(!only||touches(t,only))).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  const used=only?[only]:currencies.filter(c=>data.accounts.some(a=>currencyOf(a)===c)&&(c==='MVR'||transactions.some(t=>touches(t,c))||data.accounts.some(a=>currencyOf(a)===c&&accountsBalance(a,data.transactions))));
  if(!used.length)used.push('MVR');
  const dates=transactions.map(t=>t.date), start=from||dates.at(-1)||today, end=to&&to<today?to:dates[0]>today?dates[0]:today, sub=`${label} · ${nice(start)} to ${nice(end)} · Made on ${nice(today)}`;
  const {sheet:list,lines,range}=transactionSheet(data,transactions,used,sub);
  const money=(type,c,month,category)=>sum(lines.filter(l=>l.t.type===type&&l.c===c&&(!month||l.t.date.startsWith(month))&&(category===undefined||l.part.category===category)),l=>l.part.amount)/100;
  const change=(c,month)=>sum(lines.filter(l=>!month||l.t.date.startsWith(month)),l=>l.change[c])/100;
  const sumifs=(type,c,extra='')=>`SUMIFS(${range('Amount')},${range('Type')},"${type}",${range('Currency')},"${c}"${extra})`;
  const quoted=text=>text.replace(/[~*?]/g,'~$&');

  /* Monthly */
  const months=[];for(let month=start.slice(0,7);month<=end.slice(0,7)&&months.length<240;month=nextMonth(month))months.push(month);
  const perCurrency=5, monthlyColumns=1+used.length*perCurrency, firstMonth=6, lastMonth=5+months.length;
  const monthly=[...banner('Month by month',sub,monthlyColumns),[cell('',S.head),...used.flatMap(c=>[cell(c,{...S.head,size:13}),...Array(perCurrency-1).fill(cell('',S.head))])],[cell('Month',S.head),...used.flatMap(()=>['Income','Expenses','Transfers','Net cash flow','Running total'].map(text=>cell(text,S.headRight)))]];
  const running=Object.fromEntries(used.map(c=>[c,0]));
  months.forEach((month,r)=>{
    const row=firstMonth+r, dates=`,${range('Date')},">="&$A${row},${range('Date')},"<"&EDATE($A${row},1)`, style=body(r,{format:MONEY});
    monthly.push([cell(serial(month+'-01'),body(r,{format:MONTH,align:'left',bold:true})),...used.flatMap((c,i)=>{
      const col=n=>column(1+i*perCurrency+n), income=money('income',c,month), expense=money('expense',c,month), net=change(c,month);running[c]+=net;
      return [cell(income,style,sumifs('Income',c,dates)),cell(expense,style,sumifs('Expense',c,dates)),cell(net-income+expense,style,`${col(3)}${row}-${col(0)}${row}+${col(1)}${row}`),
        cell(net,{...style,bold:true},`SUMIFS(${range('Cash flow '+c)}${dates})`),cell(running[c],style,r?`${col(4)}${row-1}+${col(3)}${row}`:`${col(3)}${row}`)];
    })]);
  });
  const totalRow=lastMonth+1;
  monthly.push([cell('Total',S.total),...used.flatMap((c,i)=>[money('income',c),money('expense',c),change(c)-money('income',c)+money('expense',c),change(c)].map((value,n)=>cell(value,{...S.total,format:MONEY},`SUM(${column(1+i*perCurrency+n)}${firstMonth}:${column(1+i*perCurrency+n)}${lastMonth})`)).concat(cell('',S.total)))]);
  const monthlyLook=bannerLook(monthlyColumns);
  const monthlySheet={name:'Monthly',rows:monthly,widths:[14,...Array(monthlyColumns-1).fill(15)],...monthlyLook,heights:{...monthlyLook.heights,3:22,4:22},freeze:{rows:5,columns:1},titles:5,color:GREEN};

  /* Spending: totals, then a month map */
  const shown=months.slice(-12), categories=used.flatMap(c=>[...new Set(lines.filter(l=>l.t.type==='expense'&&l.c===c).map(l=>l.part.category))].map(category=>({c,category,total:money('expense',c,'',category),count:lines.filter(l=>l.t.type==='expense'&&l.c===c&&l.part.category===category).length})).sort((a,b)=>b.total-a.total));
  const spendingColumns=6+shown.length, spending=[...banner('Where the money goes',sub,spendingColumns)], spendingLook=bannerLook(spendingColumns), spendingRules=[], places={};
  for(const c of used){
    const mine=categories.filter(item=>item.c===c);
    spending.push(heading(`Spending in ${c}`,spendingColumns),[cell('Category',S.head),...['Total','Share','Payments','Average','Per month'].map(text=>cell(text,S.headRight)),...shown.map(month=>cell(serial(month+'-01'),{...S.headRight,format:'mmm yy'}))]);
    const headRow=spending.length, first=headRow+1, last=headRow+Math.max(1,mine.length), all=sum(mine,item=>item.total);
    places[c]={first,last,mine};
    mine.forEach((item,r)=>{
      const row=first+r, match=`,${range('Category')},$A${row}`, style=body(r,{format:MONEY});
      const safe=quoted(item.category)===item.category?match:`,${range('Category')},"${quoted(item.category).replace(/"/g,'""')}"`;
      spending.push([cell(item.category,body(r,{bold:true})),cell(item.total,{...style,bold:true},sumifs('Expense',c,safe)),cell(all?item.total/all:0,body(r,{format:PERCENT}),`IF(B$${last+1}=0,0,B${row}/B$${last+1})`),
        cell(item.count,body(r,{format:'0'}),`COUNTIFS(${range('Type')},"Expense",${range('Currency')},"${c}"${safe})`),cell(item.count?item.total/item.count:0,style,`IF(D${row}=0,0,B${row}/D${row})`),cell(item.total/months.length,style,`B${row}/${months.length}`),
        ...shown.map((month,i)=>{const at=column(6+i);return cell(money('expense',c,month,item.category),style,sumifs('Expense',c,`${safe},${range('Date')},">="&${at}$${headRow},${range('Date')},"<"&EDATE(${at}$${headRow},1)`));})]);
    });
    if(!mine.length)spending.push([cell('No spending in this period.',S.note)]);
    const totals=[['B',all],['C',all?1:0],['D',sum(mine,item=>item.count)]];
    spending.push([cell('Total',S.total),...totals.map(([at,value])=>cell(value,{...S.total,format:at==='C'?PERCENT:at==='D'?'0':MONEY},`SUM(${at}${first}:${at}${last})`)),cell('',S.total),cell(all/months.length,{...S.total,format:MONEY},`SUM(F${first}:F${last})`),
      ...shown.map((month,i)=>cell(money('expense',c,month),{...S.total,format:MONEY},`SUM(${column(6+i)}${first}:${column(6+i)}${last})`))],[]);
    if(mine.length)spendingRules.push({range:`G${first}:${column(5+shown.length)}${last}`,xml:`<cfRule type="colorScale" priority="${spendingRules.length+1}"><colorScale><cfvo type="num" val="0"/><cfvo type="max"/><color rgb="FFFFFFFF"/><color rgb="FFF5A58F"/></colorScale></cfRule>`},
      {range:`C${first}:C${last}`,xml:`<cfRule type="dataBar" priority="${spendingRules.length+2}"><dataBar><cfvo type="num" val="0"/><cfvo type="num" val="1"/><color rgb="FF8DB6DD"/></dataBar></cfRule>`});
  }
  const spendingSheet={name:'Spending',rows:spending,widths:[24,15,10,11,14,14,...shown.map(()=>12)],...spendingLook,rules:spendingRules,freeze:{rows:3,columns:1},color:RED};

  /* Accounts */
  const accountList=data.accounts.filter(a=>used.includes(currencyOf(a))).sort((a,b)=>used.indexOf(currencyOf(a))-used.indexOf(currencyOf(b))||isSeparate(a)-isSeparate(b));
  const accountRows=[...banner('Accounts',`Balances on ${nice(today)}, from all records`,9),['Account','Kind','Group','Currency','Opening balance','Money in','Money out','Balance','Status'].map((text,i)=>cell(text,i>3&&i<8?S.headRight:i===8?{...S.head,indent:1}:S.head))];
  accountList.forEach((a,r)=>{
    const moves=data.transactions.map(t=>accountMovement(a.id,t)), into=sum(moves,n=>Math.max(0,n))/100, out=-sum(moves,n=>Math.min(0,n))/100, row=5+r, style=body(r,{format:MONEY});
    accountRows.push([cell(a.title,body(r,{bold:true})),cell(a.kind,body(r)),cell(isSeparate(a)?'Separate':'Everyday',body(r)),cell(currencyOf(a),body(r,{align:'center'})),cell(a.opening/100,style),cell(into,style),cell(out,style),cell(accountsBalance(a,data.transactions)/100,{...style,bold:true},`E${row}+F${row}-G${row}`),cell(a.archived?'Archived':'Active',body(r,{indent:1,color:a.archived?SOFT:GREEN}))]);
  });
  const lastAccount=4+Math.max(1,accountList.length), balance=(c,separate)=>sum(accountList.filter(a=>currencyOf(a)===c&&(separate===undefined||isSeparate(a)===separate)),a=>accountsBalance(a,data.transactions))/100;
  if(!accountList.length)accountRows.push([cell('No accounts yet.',S.note)]);
  for(const c of used)accountRows.push([cell(`Total ${c}`,S.total),...Array(6).fill(cell('',S.total)),cell(balance(c),{...S.total,format:MONEY},`SUMIFS(H$5:H$${lastAccount},D$5:D$${lastAccount},"${c}")`),cell('',S.total)]);
  const accountLook=bannerLook(9), accountsSheet={name:'Accounts',rows:accountRows,widths:[32,13,13,11,17,17,17,18,12],...accountLook,heights:{...accountLook.heights,3:22},freeze:{rows:4},color:NAVY};

  /* Budgets */
  const budgets=data.budgets.filter(b=>used.includes(currencyOf(b))&&b.month>=start.slice(0,7)&&(to?b.month<=to.slice(0,7):true)).sort((a,b)=>a.month<b.month?1:a.month>b.month?-1:b.amount-a.amount);
  const budgetRows=[...banner('Budgets',sub,8),['Month','Category','Currency','Budget','Spent','Left','Used','Result'].map((text,i)=>cell(text,i>2&&i<7?S.headRight:i===7?{...S.head,indent:1}:S.head))];
  budgets.forEach((b,r)=>{
    const c=currencyOf(b), row=5+r, style=body(r,{format:MONEY}), spent=money('expense',c,b.month,b.category), used=spent/(b.amount/100), plain=quoted(b.category)===b.category?`$B${row}`:`"${quoted(b.category).replace(/"/g,'""')}"`;
    budgetRows.push([cell(serial(b.month+'-01'),body(r,{format:MONTH,align:'left'})),cell(b.category,body(r,{bold:true})),cell(c,body(r,{align:'center'})),cell(b.amount/100,style),cell(spent,style,sumifs('Expense',c,`,${range('Category')},${plain},${range('Date')},">="&$A${row},${range('Date')},"<"&EDATE($A${row},1)`)),cell(b.amount/100-spent,style,`D${row}-E${row}`),cell(used,body(r,{format:PERCENT}),`IF(D${row}=0,0,E${row}/D${row})`),cell(used>1?'Over budget':used>=.8?'Almost full':'Good',body(r,{indent:1}),`IF(G${row}>1,"Over budget",IF(G${row}>=0.8,"Almost full","Good"))`)]);
  });
  const lastBudget=4+Math.max(1,budgets.length);
  if(!budgets.length)budgetRows.push([cell('No budgets in this period. Set a budget in Money to see it here.',S.note)]);
  const budgetLook=bannerLook(8), budgetSheet={name:'Budgets',rows:budgetRows,widths:[13,24,11,16,16,16,13,16],...budgetLook,heights:{...budgetLook.heights,3:22},freeze:{rows:4},filter:budgets.length?`A4:H${lastBudget}`:undefined,color:GOLD,
    rules:budgets.length?[{range:`H5:H${lastBudget}`,xml:`<cfRule type="expression" dxfId="0" priority="1"><formula>$G5&gt;1</formula></cfRule><cfRule type="expression" dxfId="1" priority="2"><formula>$G5&gt;=0.8</formula></cfRule><cfRule type="expression" dxfId="2" priority="3"><formula>$G5&lt;0.8</formula></cfRule>`},{range:`G5:G${lastBudget}`,xml:'<cfRule type="dataBar" priority="4"><dataBar><cfvo type="num" val="0"/><cfvo type="num" val="1"/><color rgb="FFF2C14E"/></dataBar></cfRule>'}]:[]};

  /* Savings goals */
  const goals=data.savings.filter(g=>used.includes(currencyOf(g)));
  const goalRows=[...banner('Savings goals',`Saved until ${nice(today)}, from all records`,8),['Goal','Currency','Target','Saved','Left','Progress','Target date','Save each month'].map((text,i)=>cell(text,[2,3,4,5,7].includes(i)?S.headRight:i===6?{...S.head,indent:1}:S.head))];
  goals.forEach((g,r)=>{
    const saved=savedFor(g.id,data.transactions), plan=savingsPlan(g,saved,today), row=5+r, style=body(r,{format:MONEY});
    goalRows.push([cell(g.title,body(r,{bold:true})),cell(currencyOf(g),body(r,{align:'center'})),cell(g.amount/100,style),cell(saved/100,style),cell(Math.max(0,g.amount-saved)/100,style,`MAX(0,C${row}-D${row})`),cell(g.amount?saved/g.amount:0,body(r,{format:PERCENT}),`IF(C${row}=0,0,D${row}/C${row})`),cell(g.due?serial(g.due):'No date',body(r,{format:DAY,align:'left',indent:1})),plan.status==='monthly'?cell(plan.amount/100,style):cell({reached:'Reached',undated:'–',overdue:'Date passed',due:'This month'}[plan.status],body(r,{align:'right'}))]);
  });
  if(!goals.length)goalRows.push([cell('No savings goals yet.',S.note)]);
  const goalLook=bannerLook(8), goalSheet={name:'Savings goals',rows:goalRows,widths:[30,11,16,16,16,14,16,18],...goalLook,heights:{...goalLook.heights,3:22},freeze:{rows:4},color:'7A5BD0',rules:goals.length?[{range:`F5:F${4+goals.length}`,xml:'<cfRule type="dataBar" priority="1"><dataBar><cfvo type="num" val="0"/><cfvo type="num" val="1"/><color rgb="FF7CC8A4"/></dataBar></cfRule>'}]:[]};

  /* Summary */
  const width=8, summary=[...banner('Money report',[name,sub].filter(Boolean).join(' · '),width),heading('At a glance',width),[cell('',S.head),cell('',S.head),...used.map(c=>cell(c,{...S.headRight,size:13}))]];
  const monthCol=(c,n)=>column(1+used.indexOf(c)*perCurrency+n), accountSum=(c,group)=>`SUMIFS(Accounts!H$5:H$${lastAccount},Accounts!D$5:D$${lastAccount},"${c}"${group?`,Accounts!C$5:C$${lastAccount},"${group}"`:''})`;
  const figures=[
    ['Income',c=>money('income',c),c=>`Monthly!${monthCol(c,0)}${totalRow}`,{color:GREEN}],
    ['Expenses',c=>money('expense',c),c=>`Monthly!${monthCol(c,1)}${totalRow}`,{color:RED}],
    ['Transfers in and out',c=>change(c)-money('income',c)+money('expense',c),c=>`Monthly!${monthCol(c,2)}${totalRow}`,{}],
    ['Net cash flow',c=>change(c),c=>`Monthly!${monthCol(c,3)}${totalRow}`,{bold:true,size:13}],
    ['Part of income not spent',c=>money('income',c)?1-money('expense',c)/money('income',c):'–',(c,at)=>`IF(${at}6=0,"–",1-${at}7/${at}6)`,{format:PERCENT,align:'right'}],
    ['Spending on an average day',c=>money('expense',c)/days,(c,at)=>`${at}7/${days}`,{}],
    ['Everyday accounts now',c=>balance(c,false),c=>accountSum(c,'Everyday'),{}],
    ['Separate accounts now (savings, joint, investment)',c=>balance(c,true),c=>accountSum(c,'Separate'),{}],
    ['All accounts now',c=>balance(c),c=>accountSum(c),{bold:true,size:13}]
  ];
  const days=Math.max(1,serial(end)-serial(start)+1);
  figures.forEach(([text,value,formula,style],r)=>{const row=summary.length+1;summary.push([cell(text,body(r,{bold:style.bold})),cell('',body(r)),...used.map((c,i)=>cell(value(c),body(r,{format:MONEY,...style}),formula(c,column(2+i))))]);});
  const look=bannerLook(width), merges=[...look.merges,...Array.from({length:figures.length+1},(_,i)=>`A${5+i}:B${5+i}`)], heights={...look.heights,4:24};
  figures.forEach((_,i)=>{heights[5+i]=23;});
  summary.push([]);
  const facts=[];
  for(const c of used){
    const mine=places[c].mine, income=money('income',c), expense=money('expense',c), all=sum(mine,item=>item.total), best=months.filter(month=>month<today.slice(0,7)).map(month=>[month,change(c,month)]).sort((a,b)=>b[1]-a[1]);
    const show=value=>`${c} ${new Intl.NumberFormat('en',{maximumFractionDigits:0}).format(value)}`;
    if(mine.length)facts.push(`${c}: your biggest spending is ${mine[0].category}, ${show(mine[0].total)}. That is ${Math.round(100*mine[0].total/all)}% of all spending.`);
    if(income)facts.push(expense>income?`${c}: you spent ${show(expense-income)} more than your income.`:`${c}: you kept ${show(income-expense)} from your income of ${show(income)}.`);
    if(best.length>2)facts.push(`${c}: best month ${monthName(best[0][0])} (${best[0][1]<0?'−':'+'}${show(Math.abs(best[0][1]))}), hardest month ${monthName(best.at(-1)[0])} (${best.at(-1)[1]<0?'−':'+'}${show(Math.abs(best.at(-1)[1]))}).`);
  }
  const over=budgets.filter(b=>money('expense',currencyOf(b),b.month,b.category)>b.amount/100).length;
  if(budgets.length)facts.push(over?`${over} of ${budgets.length} budgets went over the limit.`:`All ${budgets.length} budgets stayed inside the limit.`);
  if(facts.length){
    summary.push(heading('What the numbers say',width));
    for(const fact of facts){summary.push([cell('•  '+fact,{wrap:true}),...Array(width-1).fill(cell(''))]);merges.push(`A${summary.length}:${column(width-1)}${summary.length}`);heights[summary.length-1]=21;}
    summary.push([]);
  }
  const charts=[];let row=summary.length;
  const chartMonths=months.slice(-12), monthRow=firstMonth+months.length-chartMonths.length;
  for(const c of used){
    const mine=places[c].mine.slice(0,8);
    if(!money('income',c)&&!mine.length)continue;
    const series=(title,n,type,color)=>({name:title,nameRef:`Monthly!$${monthCol(c,n)}$5`,color,labelsRef:`Monthly!$A$${monthRow}:$A$${lastMonth}`,labels:chartMonths.map(month=>serial(month+'-01')),valuesRef:`Monthly!$${monthCol(c,n)}$${monthRow}:$${monthCol(c,n)}$${lastMonth}`,values:chartMonths.map(month=>money(type,c,month))});
    charts.push({title:`Income and expenses by month, ${c}`,from:[0,row],to:[mine.length?4:width,row+17],series:[series('Income',0,'income',GREEN),series('Expenses',1,'expense',RED)]});
    if(mine.length)charts.push({title:`Top spending, ${c}`,bars:'bar',from:[4,row],to:[width,row+17],series:[{name:'Total',nameRef:`Spending!$B$${places[c].first-1}`,color:NAVY,labelsRef:`Spending!$A$${places[c].first}:$A$${places[c].first+mine.length-1}`,labels:mine.map(item=>item.category),valuesRef:`Spending!$B$${places[c].first}:$B$${places[c].first+mine.length-1}`,values:mine.map(item=>item.total)}]});
    row+=18;
  }
  while(summary.length<row)summary.push([]);
  summary.push([cell('Net cash flow counts only your everyday accounts, the same as in the app. Most figures update by themselves if you edit the Transactions sheet.',S.note)]);
  const summarySheet={name:'Summary',rows:summary,widths:[26,24,19,19,16,16,16,16],...look,heights,merges,charts,wide:false,color:NAVY};
  return workbook([summarySheet,monthlySheet,spendingSheet,budgetSheet,accountsSheet,goalSheet,list]);
}
