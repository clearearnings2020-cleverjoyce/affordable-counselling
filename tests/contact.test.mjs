import test from 'node:test';
import assert from 'node:assert/strict';
import {contact} from '../worker.mjs';
const host='affordablecounselling.co.uk',origin='https://'+host;
const payload={first:'Jo',email:'jo@example.org',time:'Morning',website:'',consent:true,token:'dummy'};
const cfg={live:true,turnstileSiteKey:'public-test',reviewDate:'test'};
async function run({fields={},headers={},verify={},fail=false,config=cfg,secret='test',method='POST'}={}){
 const sent=[];
 const req=new Request(origin+'/api/contact',{method,headers:{origin,'content-type':'application/json',...headers},body:method==='POST'?JSON.stringify({...payload,...fields}):undefined});
 const env={TURNSTILE_SECRET:secret,CONTACT_TO:'owner@example.org',EMAIL:{async send(m){if(fail)throw Error('private error');sent.push(m);return {messageId:'example'}}}};
 const res=await contact(req,env,config,async()=>Response.json({success:true,action:'enquiry',hostname:host,...verify}));
 return {sent,code:res.status,body:await res.json()};
}
test('routes to verified address only and does not forward extra fields',async()=>{
 const r=await run({fields:{to:'other@example.org',message:'ignored content'}});
 assert.equal(r.code,200);assert.equal(r.sent.length,1);assert.equal(r.sent[0].to,'owner@example.org');assert.match(r.sent[0].text,/jo@example.org/);assert.doesNotMatch(r.sent[0].text,/ignored content/);
});
for(const [description,options] of Object.entries({
 'foreign origin':{headers:{origin:'https://example.org'}},'wrong method':{method:'GET'},'oversized body':{fields:{first:'A'.repeat(5000)}},'invalid address':{fields:{email:'example'}},'missing consent':{fields:{consent:false}},'bad time':{fields:{time:'other'}},'bot field':{fields:{website:'spam'}},'wrong host':{verify:{hostname:'example.org'}},'wrong action':{verify:{action:'other'}},'failed challenge':{verify:{success:false}},'missing secret':{secret:''},'mail error':{fail:true},'preview on real domain':{config:{...cfg,live:false}},'line breaks':{fields:{first:'Jo\nDoe'}}
})) test(description,async()=>{const r=await run(options);assert.equal(r.sent.length,0);assert.ok(r.code>=400);assert.deepEqual(r.body,{ok:false})});
