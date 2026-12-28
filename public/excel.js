import { accountsBalance, currencyOf, savedFor } from './ledger.js?v=20261228-exchange';

const bytes = new TextEncoder();
const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const xml = value => String(value??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const sheetsNS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const officeNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const pkgNS = 'http://schemas.openxmlformats.org/package/2006/relationships';

function worksheet(rows){
  return declaration+`<worksheet xmlns="${sheetsNS}"><sheetData>`+rows.map((row,i)=>
    `<row r="${i+1}">`+row.map(value=>typeof value==='number'&&Number.isFinite(value)?
      `<c><v>${value}</v></c>`:`<c t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`).join('')+'</row>'
  ).join('')+'</sheetData></worksheet>';
}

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

export function workbook(sheets){
  const files=[
    ['[Content_Types].xml',declaration+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')+'</Types>'],
    ['_rels/.rels',declaration+`<Relationships xmlns="${pkgNS}"><Relationship Id="rId1" Type="${officeNS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',declaration+`<workbook xmlns="${sheetsNS}" xmlns:r="${officeNS}"><sheets>`+sheets.map(([name],i)=>`<sheet name="${xml(name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')+'</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels',declaration+`<Relationships xmlns="${pkgNS}">`+sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${officeNS}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')+'</Relationships>'],
    ...sheets.map(([,rows],i)=>[`xl/worksheets/sheet${i+1}.xml`,worksheet(rows)])
  ];
  return zip(files);
}

export function transactionRows(data,transactions){
  const accounts=new Map(data.accounts.map(a=>[a.id,a]));
  const goals=new Map(data.savings.map(g=>[g.id,g.title]));
  return [['Date','Type','Account','Destination','Category','Currency','Amount','Savings goal','Allocation','Note','Merchant','Tags','Recurring','Split categories','Received currency','Received amount','Exchange rate (MVR per USD)'],
    ...transactions.map(t=>[t.date,t.type,accounts.get(t.account)?.title,accounts.get(t.destination)?.title,t.category,
      currencyOf(accounts.get(t.account)),t.amount/100,goals.get(t.goal),t.direction,t.note,t.merchant,t.tags,t.recurring?'Yes':'',t.split?.map(p=>p.category+' '+(p.amount/100).toFixed(2)).join(' / '),
      ...(t.received===undefined?['','','']:[currencyOf(accounts.get(t.destination)),t.received/100,t.rate])])];
}

export function financeReport(data){
  return workbook([
    ['Transactions',transactionRows(data,data.transactions)],
    ['Accounts',[['Account','Type','Currency','Balance','Status'],...data.accounts.map(a=>
      [a.title,a.kind,currencyOf(a),accountsBalance(a,data.transactions)/100,a.archived?'Archived':'Active'])]],
    ['Savings goals',[['Goal','Currency','Target','Saved','Remaining','Target date'],...data.savings.map(g=>{
      const saved=savedFor(g.id,data.transactions);
      return [g.title,currencyOf(g),g.amount/100,saved/100,Math.max(0,g.amount-saved)/100,g.due];
    })]],
    ['Monthly budgets',[['Month','Category','Currency','Budget'],...data.budgets.map(b=>[b.month,b.category,currencyOf(b),b.amount/100])]]
  ]);
}
