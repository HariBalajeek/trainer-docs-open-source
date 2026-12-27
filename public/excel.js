/* Copyright (c) 2026 Hari Balajee K · Devloom Studio (https://devloom.co.in/) · MIT License */
/* Trainer Docs — small, standalone Open XML workbook exporter. MIT licensed. */
(function(root){
'use strict';
const enc=new TextEncoder();
const XML='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const REL='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PKG='http://schemas.openxmlformats.org/package/2006/relationships';
const CT='http://schemas.openxmlformats.org/package/2006/content-types';
const x=s=>String(s??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=(i&1)?(0xEDB88320^(i>>>1)):(i>>>1);return i>>>0});
function crc32(b){let n=0xFFFFFFFF;for(const c of b)n=(n>>>8)^crcTable[(n^c)&255];return (n^0xFFFFFFFF)>>>0}
function zip(files){
 const parts=[], central=[];let offset=0,cs=0;
 for(const [path,raw] of Object.entries(files)){
  const name=enc.encode(path), data=typeof raw==='string'?enc.encode(raw):raw, crc=crc32(data);
  const l=new Uint8Array(30+name.length);let d=new DataView(l.buffer);d.setUint32(0,0x04034b50,true);d.setUint16(4,20,true);d.setUint16(6,0x0800,true);d.setUint32(14,crc,true);d.setUint32(18,data.length,true);d.setUint32(22,data.length,true);d.setUint16(26,name.length,true);l.set(name,30);
  const c=new Uint8Array(46+name.length);d=new DataView(c.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x0800,true);d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,name.length,true);d.setUint32(42,offset,true);c.set(name,46);
  parts.push(l,data);central.push(c);offset+=l.length+data.length;cs+=c.length;
 }
 const e=new Uint8Array(22),d=new DataView(e.buffer);d.setUint32(0,0x06054b50,true);d.setUint16(8,central.length,true);d.setUint16(10,central.length,true);d.setUint32(12,cs,true);d.setUint32(16,offset,true);
 const all=new Uint8Array(offset+cs+22);let at=0;for(const b of [...parts,...central,e]){all.set(b,at);at+=b.length}return all;
}
const col=i=>String.fromCharCode(65+i);
const cell=(r,i,v,style=0)=>{const a=col(i)+r;
 if(v&&typeof v==='object'&&'formula' in v)return '<c r="'+a+'" s="'+style+'"><f>'+x(v.formula)+'</f><v>'+Number(v.value||0)+'</v></c>';
 if(typeof v==='number'&&Number.isFinite(v))return '<c r="'+a+'" s="'+style+'"><v>'+v+'</v></c>';
 return '<c r="'+a+'" s="'+style+'" t="inlineStr"><is><t xml:space="preserve">'+x(v)+'</t></is></c>';
};
const rels=list=>XML+'<Relationships xmlns="'+PKG+'">'+list.map(([id,type,target])=>'<Relationship Id="'+id+'" Type="'+REL+'/'+type+'" Target="'+target+'"/>').join('')+'</Relationships>';
const styleXml=XML+'<styleSheet xmlns="'+NS+'"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="4"><font><sz val="10"/><name val="Arial"/><color rgb="FF18334A"/></font><font><b/><sz val="15"/><name val="Arial"/><color rgb="FF18334A"/></font><font><b/><sz val="10"/><name val="Arial"/><color rgb="FFFFFFFF"/></font><font><b/><sz val="10"/><name val="Arial"/><color rgb="FF18334A"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF18334A"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEEF3F6"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="3" fillId="3" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="3" fillId="3" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
function sheet(rows,merges=[],drawing=false){
 return XML+'<worksheet xmlns="'+NS+'" xmlns:r="'+REL+'"><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>'+[33,43,14,18,20].map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rows.join('')+'</sheetData>'+(merges.length?'<mergeCells count="'+merges.length+'">'+merges.map(m=>'<mergeCell ref="'+m+'"/>').join('')+'</mergeCells>':'')+'<pageMargins left="0.3" right="0.3" top="0.45" bottom="0.45" header="0.2" footer="0.2"/>'+(drawing?'<drawing r:id="rId1"/>':'')+'</worksheet>';
}
function create(doc,ref,words){
 const rows=[],merges=[];let n=0;
 function row(values,styles=[],height=20,merge=null){n++;rows.push('<row r="'+n+'" ht="'+height+'" customHeight="1">'+values.map((v,i)=>cell(n,i,v,styles[i]||0)).join('')+'</row>');if(merge)merges.push(merge(n));return n}
 const merged=r=>'A'+r+':E'+r;
 function section(s){row([s,'','','',''],[2,2,2,2,2],23,merged)}
 function meta(label,value){let v=String(value??'');row([label,v],[3,0],Math.min(160,Math.max(22,Math.ceil(v.length/40)*17)),r=>'B'+r+':E'+r)}
 row([doc.title||'Document'],[1],30,merged);if(doc.subtitle)row([doc.subtitle],[],20,merged);
 meta('Date',doc.date);meta('Time',doc.time||'');
 section('Submitted by');meta('Name',doc.profile.name);if(doc.profile.role)meta('Designation',doc.profile.role);if(doc.profile.contact)meta('Contact number',doc.profile.contact);
 section('Submitted to');meta('Recipient',doc.recipient);if(doc.recipientDetails)meta('Recipient details',doc.recipientDetails);
 section('Additional information');meta('Type of Training',doc.typeOfTraining||'');for(const v of doc.details)if(v.label||v.value)meta(v.label,v.value)
 if(doc.message){section('Message / notes');const height=Math.min(390,Math.max(28,doc.message.split('\n').reduce((s,l)=>s+Math.max(1,Math.ceil(l.length/100)),0)*16));row([doc.message],[],height,merged)}
 if(doc.showItems){
   section('Payment breakdown (INR)');row(['Description','Details','Qty','Rate (INR)','Amount (INR)'],[2,2,2,2,2],24);const first=n+1;let sum=0;
   for(const item of doc.items){const q=Number(item.quantity)||0,r=Number(item.rate)||0,a=Math.round(q*r*(1+Number.EPSILON)*100)/100;sum+=Math.round(a*100);const height=Math.max(22,Math.min(160,Math.max(Math.ceil((item.name||'').length/30),Math.ceil((item.description||'').length/39))*17));row([item.name,item.description,q,r,{formula:'ROUND(C'+(n+1)+'*D'+(n+1)+',2)',value:a}],[0,0,0,4,4],height)}
   const end=n;row(['Total amount','','','',doc.items.length?{formula:'SUM(E'+first+':E'+end+')',value:sum/100}:0],[3,3,3,3,5],24,r=>'A'+r+':D'+r);if(words)meta('Amount in words',words);
 }
 if(doc.showBank){const p=doc.profile,bank=[['Account holder',p.accountHolder],['Account number',p.accountNumber],['Bank',p.bank],['Branch',p.branch],['IFSC',p.ifsc],['PAN number',p.panNumber]].filter(([,v])=>v);if(bank.length){section('Bank details for payment');for(const [k,v] of bank)meta(k,v)}}
 const labels={pan:'PAN card',accommodation:'Accommodation bill',travel:'Travel bill'};
 const images=doc.showAttachments?Object.entries(labels).flatMap(([key,label])=>{
   const value=doc.attachments?.[key],list=(key==='pan'?[value]:Array.isArray(value)?value:[value]).filter(v=>v&&/^data:image\/jpeg;base64,/.test(v.data||''));
   return list.map((img,i)=>({img,title:label+(key!=='pan'&&list.length>1?' '+(i+1):'')}));
 }):[];
 const files={'xl/worksheets/sheet1.xml':sheet(rows,merges),'xl/styles.xml':styleXml};
 if(images.length){
   const arows=[], anchors=[], drawingRels=[];let rownum=1;
   const label=(r,v,style=3)=>'<row r="'+r+'" ht="24" customHeight="1">'+cell(r,0,v,style)+'</row>';
   arows.push(label(rownum++,'Supporting documents',1));arows.push(label(rownum++,[(doc.profile||{}).name,doc.date,doc.time].filter(Boolean).join(' · '),0));
   images.forEach(({img,title},i)=>{
     arows.push(label(rownum++,title));const start=rownum-1;
     const scale=Math.min(1,620/img.width,350/img.height);const w=Math.round(img.width*scale),h=Math.round(img.height*scale);const cx=w*9525,cy=h*9525;
     const rId='rId'+(i+1),file='image'+(i+1)+'.jpeg';
     const raw=atob(img.data.split(',')[1]);files['xl/media/'+file]=Uint8Array.from(raw,ch=>ch.charCodeAt(0));
     drawingRels.push([rId,'image','../media/'+file]);
     anchors.push('<xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+start+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="'+cx+'" cy="'+cy+'"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="'+(i+1)+'" name="'+title+'"/><xdr:cNvPicPr/></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="'+rId+'"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>');
     rownum+=Math.ceil(h/24)+2;
   });
   files['xl/worksheets/sheet2.xml']=sheet(arows,[],true);
   files['xl/worksheets/_rels/sheet2.xml.rels']=rels([['rId1','drawing','../drawings/drawing1.xml']]);
   files['xl/drawings/drawing1.xml']=XML+'<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="'+REL+'">'+anchors.join('')+'</xdr:wsDr>';
   files['xl/drawings/_rels/drawing1.xml.rels']=rels(drawingRels);
 }
 files['xl/workbook.xml']=XML+'<workbook xmlns="'+NS+'" xmlns:r="'+REL+'"><sheets><sheet name="Document" sheetId="1" r:id="rId1"/>'+(images.length?'<sheet name="Attachments" sheetId="2" r:id="rId2"/>':'')+'</sheets><calcPr calcMode="auto" fullCalcOnLoad="1"/></workbook>';
 files['xl/_rels/workbook.xml.rels']=rels([['rId1','worksheet','worksheets/sheet1.xml'],...(images.length?[['rId2','worksheet','worksheets/sheet2.xml']]:[]),['rId3','styles','styles.xml']]);
 files['_rels/.rels']=rels([['rId1','officeDocument','xl/workbook.xml']]);
 files['[Content_Types].xml']=XML+'<Types xmlns="'+CT+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+(images.length?'<Default Extension="jpeg" ContentType="image/jpeg"/>':'')+'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'+(images.length?'<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>':'')+'</Types>';
 return zip(files);
}
root.TrainerExcel={create};
if(typeof module!=='undefined')module.exports={create};
})(globalThis);
