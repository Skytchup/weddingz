import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('app.js','utf8');
function render(page,language){
 let html='',redirect=null;
 const sandbox={
  document:{body:{dataset:{page}},documentElement:{},getElementById(){return {set innerHTML(value){html=value}}},querySelectorAll(){return []}},
  localStorage:{getItem:()=>language,setItem(){}},
  window:{location:{replace(url){redirect=url}}},
  WeddingGifts:{render:()=>'<div>Gifts</div>',mount(){}}
 };
 vm.runInNewContext(source,sandbox);
 return {html,redirect};
}
test('EN and FR homepages include exactly one local apps tile',()=>{
 for(const lang of ['en','fr']){
  const {html}=render('home',lang);
  assert.equal((html.match(/href="apps.html"/g)||[]).length,1);
  assert(html.includes(lang==='en'?'Local Apps':'Applications locales'));
 }
});
test('Marathi home does not expose apps or menu; direct apps access redirects',()=>{
 const home=render('home','mr');
 assert(!home.html.includes('apps.html'));
 assert(!home.html.includes('menu.html'));
 const app=render('apps','mr');
 assert.equal(app.redirect,'index.html');
 assert.equal(app.html,'');
});
test('EN/FR local apps page includes the twenty apps in six approved sections and source links',()=>{
 for(const lang of ['en','fr']){
  const {html,redirect}=render('apps',lang);
  assert.equal(redirect,null);
  assert.equal((html.match(/class="app-entry"/g)||[]).length,20);
  assert.equal((html.match(/class="apps-category"/g)||[]).length,6);
  assert.equal((html.match(/https:\/\/apps.apple.com\/in\/search\?term=/g)||[]).length,20);
  assert(html.includes('Google Pay (India)'));
  assert(html.includes('112 India'));
  for(const omitted of ['MakeMyTrip','Pune Metro','IRCTC Rail','GOOD TO KNOW','Exploring Pune'])assert(!html.includes(omitted));
 }
});
