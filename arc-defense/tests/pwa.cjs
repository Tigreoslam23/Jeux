const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const progress=require('../progress.js');let count=0;const test=(n,f)=>{f();console.log('PASS '+n);count++};
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),data}};
const campaign=(stars,lives)=>({version:1,unlocked:['precision','rapid','maw'],cleared:{'1':true},best:{'1':{stars,lives,kills:15,energy:80,level:2}}});
const envelope=data=>JSON.stringify({app:'arc-defense',schema:1,data});
test('backup round-trip includes campaign, fifteen circuits and settings but no other website data',()=>{const s=storage();s.setItem('arc_campaign_v1',JSON.stringify(campaign(3,20)));for(let i=1;i<=15;i++)s.setItem('arc_free_v1_'+i,JSON.stringify({won:true,kills:100,lives:20,count:100}));s.setItem('arc_arena_theme','rupture');s.setItem('unrelated-secret','private');const data=progress.parse(progress.export(s));assert.equal(Object.keys(data).length,17);assert.equal(data.arc_campaign_v1.best['1'].stars,3);assert(!JSON.stringify(data).includes('private'))});
test('malformed, excessive, foreign, prototype and arbitrary-key backups are rejected',()=>{for(const text of ['x','x'.repeat(524289),envelope({unknown:{}}),envelope({'__proto__':{}}),envelope({arc_campaign_v1:{version:1}}),envelope({arc_free_v1_16:{won:true,kills:1,lives:20,count:1}}),JSON.stringify({app:'other',schema:1,data:{}})])assert.throws(()=>progress.parse(text));assert.throws(()=>progress.parse('{"app":"arc-defense","schema":1,"data":{"__proto__":{"admin":true}}}'))});
test('merging keeps better existing scores, unions technologies and restores incoming victories',()=>{const a={arc_campaign_v1:campaign(3,20),arc_free_v1_1:{won:true,kills:100,lives:18,count:100}},b={arc_campaign_v1:campaign(2,17),arc_free_v1_1:{won:false,kills:99,lives:0,count:100},arc_free_v1_10:{won:true,kills:100,lives:20,count:100}};b.arc_campaign_v1.unlocked.push('elink');b.arc_campaign_v1.cleared['2']=true;const m=progress.merge(a,b);assert.equal(m.arc_campaign_v1.best['1'].stars,3);assert(m.arc_campaign_v1.unlocked.includes('elink'));assert(m.arc_campaign_v1.cleared['2']);assert(m.arc_free_v1_1.won);assert(m.arc_free_v1_10.won);assert(!a.arc_campaign_v1.cleared['2'])});
test('Anomaly records round-trip and keep the best integrity independently',()=>{
 const s=storage();s.setItem('arc_anomaly_v1_1',JSON.stringify({lives:15}));
 const backup=progress.parse(progress.export(s));
 assert.equal(backup.arc_anomaly_v1_1.lives,15);
 assert.equal(progress.merge(backup,{arc_anomaly_v1_1:{lives:12}}).arc_anomaly_v1_1.lives,15);
 assert.equal(progress.merge(backup,{arc_anomaly_v1_1:{lives:20}}).arc_anomaly_v1_1.lives,20);
 assert.throws(()=>progress.parse(envelope({arc_anomaly_v1_1:{lives:21}})));
 assert.deepEqual(progress.merge(backup,{arc_anomaly_v1_5:{lives:18}}).arc_anomaly_v1_5,{lives:18});
 assert.throws(()=>progress.parse(envelope({arc_anomaly_v1_6:{lives:20}})));
});
test('Orbital records round-trip and compare core integrity before destroyed rocks',()=>{
 const s=storage();s.setItem('arc_orbital_v1_1',JSON.stringify({lives:19,rocks:36}));
 const backup=progress.parse(progress.export(s));
 assert.deepEqual(backup.arc_orbital_v1_1,{lives:19,rocks:36});
 assert.equal(progress.merge(backup,{arc_orbital_v1_1:{lives:15,rocks:47}}).arc_orbital_v1_1.lives,19);
 assert.equal(progress.merge(backup,{arc_orbital_v1_1:{lives:19,rocks:41}}).arc_orbital_v1_1.rocks,41);
 const crown={arc_orbital_v1_5:{lives:20,rocks:301}};
 assert.deepEqual(progress.parse(envelope(crown)),crown);
 assert.equal(progress.merge(backup,crown).arc_orbital_v1_1.rocks,36);
 assert.throws(()=>progress.parse(envelope({arc_orbital_v1_1:{lives:20,rocks:48}})));
 assert.throws(()=>progress.parse(envelope({arc_orbital_v1_5:{lives:20,rocks:302}})));
});
test('Meteor records round-trip independently and keep the lowest successful leak count',()=>{
 const s=storage();s.setItem('arc_meteor_v1_1',JSON.stringify({escaped:9}));
 const backup=progress.parse(progress.export(s));assert.equal(backup.arc_meteor_v1_1.escaped,9);
 const merged=progress.merge(backup,{arc_meteor_v1_1:{escaped:6},arc_meteor_v1_5:{escaped:50}});
 assert.equal(merged.arc_meteor_v1_1.escaped,6);assert.equal(merged.arc_meteor_v1_5.escaped,50);
 assert.throws(()=>progress.parse(envelope({arc_meteor_v1_5:{escaped:51}})));
});
test('invalid lives, stars, types and settings cannot enter local storage',()=>{assert(!progress.valid('arc_campaign_v1',campaign(4,20)));assert(!progress.valid('arc_campaign_v1',campaign(3,21)));assert(!progress.valid('arcAudioV912',{enabled:true,music:2,fx:.5}));assert(!progress.valid('arc_free_v1_1',{won:true,kills:101,lives:20,count:100}));assert.throws(()=>progress.write(storage(),{foreign:'x'}))});
test('a failed storage write rolls back completed writes without deleting unrelated keys',()=>{const s=storage();s.setItem('arc_arena_theme','contact');s.setItem('other','untouched');const original=s.setItem;let calls=0;s.setItem=(k,v)=>{if(++calls===2)throw Error('quota');original(k,v)};assert.throws(()=>progress.write(s,{arc_arena_theme:'rupture','arc-graphics-quality':'eco'}));assert.equal(s.getItem('arc_arena_theme'),'contact');assert.equal(s.getItem('arc-graphics-quality'),null);assert.equal(s.getItem('other'),'untouched')});
const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
function worker(){const handlers={},cacheData=new Map();let online=true,skips=0,fetches=0;const open=async name=>{if(!cacheData.has(name))cacheData.set(name,new Map());const data=cacheData.get(name);return {put:async(k,v)=>data.set(k,v),match:async(k,options={})=>{const url=typeof k==='string'?k:k.url;return data.get(url)||(options.ignoreSearch?[...data].find(([key])=>new URL(key).pathname===new URL(url).pathname)?.[1]:undefined)}}};const clients=[];
 const c=vm.createContext({URL,Request,Response,Promise,console,MessageChannel:class{constructor(){this.port1={close(){}};this.port2={postMessage:data=>this.port1.onmessage?.({data})}}},setTimeout,clearTimeout,fetch:async r=>{fetches++;if(!online)throw Error('offline');return new Response('version 9.60 '+r.url,{status:200})},caches:{open,keys:async()=>[...cacheData.keys()],delete:async n=>cacheData.delete(n)},self:{location:{href:'https://example.com/Jeux/arc-defense/sw.js'},addEventListener:(n,f)=>handlers[n]=f,clients:{matchAll:async()=>clients,claim:async()=>{}},skipWaiting:async()=>skips++}});vm.runInContext(sw,c);
 return {clients,data:cacheData,open,offline:()=>online=false,skips:()=>skips,fetches:()=>fetches,async event(type,extra={}){let pending,answer;handlers[type]({...extra,waitUntil:p=>pending=p,respondWith:p=>answer=p});if(pending)await pending;return answer?await answer:undefined}};
}
(async()=>{
 let w=worker();await w.event('install');assert.equal(w.data.values().next().value.size,8);assert.equal(w.skips(),0);console.log('PASS complete offline shell is cached without automatically activating an update');count++;
 w.offline();const r=await w.event('fetch',{request:new Request('https://example.com/Jeux/arc-defense/?mode=challenge',{mode:'same-origin'})});assert(r.ok);const nav={method:'GET',url:'https://example.com/Jeux/arc-defense/?mode=challenge',mode:'navigate'};assert((await w.event('fetch',{request:nav})).ok);assert((await w.event('fetch',{request:new Request('https://example.com/Jeux/arc-defense/pwa.js')})).ok);assert.equal(await w.event('fetch',{request:{...nav,url:'https://example.com/Jeux/another-game/'}}),undefined);console.log('PASS offline navigation and scripts work while other games remain outside the worker scope');count++;
 const failed=worker();failed.offline();await assert.rejects(failed.event('install'));assert.equal(failed.data.size,0);console.log('PASS failed downloads never publish a partial offline release');count++;
 await w.open('unrelated-app');await w.open('arc-defense:/Jeux/arc-defense/:old');await w.event('activate');assert(w.data.has('unrelated-app'));assert(!w.data.has('arc-defense:/Jeux/arc-defense/:old'));console.log('PASS activation removes only this app’s old caches');count++;
 w=worker();const messages=[];w.clients.push({url:'https://example.com/Jeux/arc-defense/',postMessage:(m,ports)=>{messages.push(m.type);if(ports)ports[0].postMessage({safe:false})}});await w.event('message',{data:{type:'ARC_APPLY_UPDATE'}});assert.equal(w.skips(),0);assert(messages.includes('ARC_UPDATE_BLOCKED'));console.log('PASS a running defense in any open tab blocks update activation');count++;
 w=worker();for(let i=0;i<2;i++)w.clients.push({url:'https://example.com/Jeux/arc-defense/',postMessage:(m,ports)=>ports?.[0].postMessage({safe:true})});await w.event('message',{data:{type:'ARC_APPLY_UPDATE'}});assert.equal(w.skips(),1);console.log('PASS activation proceeds once every game tab permits it');count++;
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new Function(m[1]);new Function(fs.readFileSync(path.join(__dirname,'../pwa.js'),'utf8'));const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../manifest.webmanifest')));assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');for(const i of manifest.icons)assert(fs.existsSync(path.join(__dirname,'../',i.src)));assert(html.includes('window.arcAppPrepareUpdate'));assert(html.includes('if(window.arcAppUpdating)return;'));console.log('PASS install metadata, icon files, guarded game bridge and all scripts validate');count++;
 console.log(count+' PWA checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
