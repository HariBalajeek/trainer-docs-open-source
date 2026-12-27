const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{create}=require('../public/excel.js');
const doc={title:'Invoice',subtitle:'Honorarium',date:'2026-11-27',time:'09:15',reference:'',typeOfTraining:'Workshop',profile:{name:'Sample Trainer',role:'Technical Trainer',contact:'+91 90000 00000',panNumber:'TESTX1234Z',accountHolder:'Sample Trainer',accountNumber:'00001234',branch:'Example',ifsc:'TEST0000001'},recipient:'Sample College',recipientDetails:'',details:[{label:'Topic',value:'AI Tools'}],message:'Kindly process payment.',showItems:true,items:[{name:'Training',description:'2 days',quantity:2,rate:3300},{name:'Accommodation',description:'',quantity:1,rate:1000},{name:'Travel',description:'',quantity:1,rate:2000}],showBank:true,showAttachments:false,attachments:{}};
function unzipStore(bytes){const a=Buffer.from(bytes),m={};let p=0;while(a.readUInt32LE(p)===0x04034b50){const n=a.readUInt16LE(p+26),size=a.readUInt32LE(p+18),name=a.subarray(p+30,p+30+n).toString();m[name]=a.subarray(p+30+n,p+30+n+size);p+=30+n+size}return m}
test('Excel contains formulas, correct totals and account as text',()=>{
 const ref='INV-SAMPLE-TRAINER-20261127-0915',buf=create(doc,ref,'Nine thousand six hundred rupees only.'),parts=unzipStore(buf),xml=parts['xl/worksheets/sheet1.xml'].toString();
 assert.match(xml,/<f>ROUND\(C\d+\*D\d+,2\)<\/f><v>6600<\/v>/);
 assert.match(xml,/<f>SUM\(E\d+:E\d+\)<\/f><v>9600<\/v>/);
 assert.match(xml,/t="inlineStr"><is><t xml:space="preserve">00001234<\/t>/);
 assert.doesNotMatch(xml,new RegExp(ref));assert.match(xml,/09:15/);assert.match(xml,/Type of Training/);assert.match(xml,/Workshop/);assert.match(xml,/PAN number/);assert.match(xml,/TESTX1234Z/);assert.match(xml,/Contact number/);assert.match(xml,/90000 00000/);assert.doesNotMatch(xml,/Contact \/ address/);assert.equal(parts['xl/worksheets/sheet2.xml'],undefined);
 const attachment={data:'data:image/jpeg;base64,AAAA',width:400,height:200};
 const withImages={...doc,showAttachments:true,attachments:{pan:attachment,accommodation:[attachment,attachment],travel:[attachment,attachment,attachment]}};
 const second=unzipStore(create(withImages,ref,''));
 assert.ok(second['xl/worksheets/sheet2.xml']);assert.ok(second['xl/media/image1.jpeg']);assert.ok(second['xl/media/image2.jpeg']);
 assert.match(second['xl/drawings/drawing1.xml'].toString(),/name="PAN card"/);assert.match(second['xl/drawings/drawing1.xml'].toString(),/name="Accommodation bill 2"/);assert.match(second['xl/drawings/drawing1.xml'].toString(),/name="Travel bill 3"/);
 assert.equal(Object.keys(second).filter(k=>k.startsWith('xl/media/')).length,6);
 assert.equal((second['xl/drawings/drawing1.xml'].toString().match(/<xdr:oneCellAnchor>/g)||[]).length,6);
 assert.match(second['xl/worksheets/sheet2.xml'].toString(),/Accommodation bill 2/);
 assert.match(second['xl/worksheets/sheet2.xml'].toString(),/Travel bill 3/);
 assert.equal(unzipStore(create({...withImages,showAttachments:false},ref,''))['xl/worksheets/sheet2.xml'],undefined);
 const legacy=unzipStore(create({...withImages,attachments:{pan:attachment,accommodation:attachment,travel:attachment}},ref,''));
 assert.equal(Object.keys(legacy).filter(k=>k.startsWith('xl/media/')).length,3);
 const full=unzipStore(create({...withImages,attachments:{pan:attachment,accommodation:Array(10).fill(attachment),travel:Array(10).fill(attachment)}},ref,''));
 assert.equal(Object.keys(full).filter(k=>k.startsWith('xl/media/')).length,21);
 assert.match(full['xl/worksheets/sheet2.xml'].toString(),/Travel bill 10/);
 // Exported untrusted user values are inline strings, never formulas.
 const unsafe=unzipStore(create({...doc,recipient:'=1+1'},ref,''));
 assert.match(unsafe['xl/worksheets/sheet1.xml'].toString(),/t="inlineStr"><is><t xml:space="preserve">=1\+1<\/t>/);
});
module.exports={doc};
