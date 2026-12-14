import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=f=>readFileSync('public/'+f,'utf8');
test('all pages have one main, local links and no leftover tokens',()=>{
 for(const file of ['index','terms','support','privacy','404']){
 const html=read(file+'.html');
 assert.equal(html.match(/<main\b/g)?.length,1);
 assert.equal(html.match(/<h1\b/g)?.length,1);
 assert.ok(!html.includes('{{'));
 for(const [,link] of html.matchAll(/(?:href|src)="([^"]*)"/g)){
 if(link.includes(':'))continue;
 const [path,id]=link.split('#');
 const target=path==='/'?'index.html':path?path.slice(1)+(path.includes('.')?'':'.html'):file+'.html';
 assert.ok(existsSync('public/'+target),target);if(id)assert.ok(read(target).includes('id="'+id+'"'),link);
 }
 }
});
test('no clinical free text or false submission fallback',()=>{
 const s=read('index.html');assert.ok(s.includes('action="/api/contact" method="post"'));assert.ok(!s.includes('<textarea'));assert.ok(!read('favicon.svg').includes('<main'));
});
