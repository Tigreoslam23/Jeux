// Runs the actual game loop without rendering. No browser or extra dependencies.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const start=source.indexOf("<script>(()=>{'use strict';")+8,end=source.indexOf("$('recommend').onclick=",start);
function game(search=''){
 const nodes=new Map(),saved=new Map();
 const gradient={addColorStop(){}},strokes=[];
 const g=new Proxy({stroke(){strokes.push(this.strokeStyle)},createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(t,k)=>t[k]||(()=>{})});
 function node(){return {value:'',textContent:'',disabled:false,hidden:false,style:{},dataset:{},children:[],classList:{add(){},remove(){},toggle(){},contains(){return false}},getContext:()=>g,appendChild(){},append(){},replaceChildren(){},setAttribute(){},querySelector(){return node()},querySelectorAll(){return []},addEventListener(){},focus(){},click(){}}}
 const get=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)};
 for(const [id,value] of Object.entries({level:'2',seed:'20261104',speed:'4',analysisType:'precision',analysisLevel:'2'}))get(id).value=value;
 const c=vm.createContext({console,strokes,Math,Set,Map,Uint16Array,URLSearchParams,location:{search},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},document:{getElementById:get,createElement:node,querySelector:()=>node(),body:node(),addEventListener(){}},performance:{now:()=>1},window:{__arcLabManual:true,arcAudio:{mode(){},pause(){},effect(){}},matchMedia:()=>({matches:false})},setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},arcWaveLocked:()=>false,syncDock:()=>{},towerPrices:{precision:80,rapid:90,pierce:125,elink:200,area:180,freeze:135,boom:175,grapple:155,maw:220}});



 const exports=`
 function validDrop(x,y,type){const cell=snapConstruction(x,y);return (type!=='pusher'||pusherBuildAvailable())&&!arcWaveLocked()&&technologyAvailable(type)&&!!cell&&energy>=towerPrices[type]&&(type!=='elink'||(eLinkPending?validELinkEnd(eLinkPending,cell):hasELinkEnd(cell)))}
 function dropTower(x,y,type){if(arcWaveLocked()||!technologyFeedback(type)||!validDrop(x,y,type))return false;let cell=snapConstruction(x,y);if(type==='elink')return placeELinkCell(cell);let {x:gx,y:gy}=cell;let t={x:gx,y:gy,angle:0,cool:0,lv:1,type};if(type==='boom')t.boomAngle=fixedBoomAngle(t);towers.push(t);energy-=towerPrices[type];selected={x:gx,y:gy};selectedRangeSince=performance.now();placing=false;placementHover=null;boomHover=null;modeButtons();update();draw();return true}
 const realDraw=draw,realTunnel=underTunnel;draw=()=>{};
 globalThis.sim={
 loadFree:id=>{freeMapNumber=id;playMode='free';build();},loadStage:id=>{campaignStageNumber=id;playMode='campaign';build();},
 title:()=>$('endTitle').textContent,deathEffects:()=>particles.filter(p=>p.effect==='vfx91death'),config:()=>freeMap(),liveText:()=>$('wave').textContent,launch:(wave=1)=>{waveNumber=wave;launchWave(true);waveIntroStart=revealSweepStart=0;last=1;},
 frame:()=>animate((last||1)+50),data:()=>({waveSpawned,waveTotal,waveNumber,lives,kills,energy,playing,paused,titanEncounter,scoutActive,scoutProgress,scoutIntroProgress,fissionSpawned,boostPads,jumpPairs,way,mode:playMode}),
 killAll:()=>monsters.forEach(m=>m.hp=0),setPaused:v=>paused=v,setSpeed:v=>$('speed').value=String(v),
 reveal:(age=1000)=>{revealSweepStart=1;last=age-49;animate(age+1)},exploration:discoveredPercent,
 revealByMonsters:()=>traceVisits.fill(TRACE_REQUIRED),shots:()=>shots,best:()=>freeBest(freeMapNumber),campaignSave:()=>JSON.stringify(campaignProgress),
 fx:paintLoopCircuitEffects,start:startFreeMap,rows:()=>nodes.get('endSummary')?.children,render:()=>{draw=realDraw;try{draw()}finally{draw=()=>{}}},
 scenic:buildExoticRoute,featurePads:scenicBoostPads,
 loadMeteor:id=>{meteorStage=id;playMode='meteor';build()}, meteorSpec,createMeteor,
 islands:()=>meteorIslands,meteorRecord,canPlayMeteorStage,
 loadOrbital:startOrbital,orbitalTrack:()=>orbitalTracks[0],orbitalTracks:()=>orbitalTracks,orbitalBest,orbitalGate:()=>orbitalOpenGates.size,
 canPlayOrbital,orbitalSpec,orbitalAsteroids,orbitalEnemy,
 loadAnomaly:startAnomaly,anomalyWave,anomalyEnemy,anomalyBest,stormRate,advanceAdaptiveBoss,
 anomalySpec,canPlayAnomaly,anomalyRoutes:()=>anomalyRoutes,anomalyFork:()=>anomalyFork,anomalyJunctions:()=>anomalyJunctions,anomalySwitchState,chooseAnomalyBranch,carrierChildren,
 storm:()=>anomalyStorm,setStorm:v=>anomalyStorm=v,setElapsed:v=>elapsed=v,
 event:()=>anomalyEvent, eventPlan:()=>anomalyEventPlan, setEventPlan:v=>anomalyEventPlan=v,
 secondStorm:()=>anomalySecondStorm, structures:combatStructures, planAnomalyEvents, applyVolcanicBurst,
 eventTitle:()=>waveBanner.querySelector('.wave-palette').textContent,
 synergyPartners,synergyRapidRate,synergyLabel,
 beacon:()=>orbitalBeacon,placeOrbitalBeacon,advanceOrbitalBeacon,clearOrbitalBeacon,toggleOrbitalBeaconFocus,damageOrbitalBeacon,beaconAimPoint,
 orbitalDestroyed:()=>orbitalRocksDestroyed,
lanes:()=>confluenceRoutes,rocksReleased:()=>asteroidSpawned,

 reset:()=>{campaignStageNumber=6;unlockCampaignTechnologies(8);build();playing=true;waveNumber=1;paused=false;waveSpawned=0;waveTotal=999;waveDelay=99999;autoWaveCountdown=-1;waveIntroStart=revealSweepStart=0;},
 setup:(ms,ts)=>{monsters=ms;towers=ts;},
 tower:(lv=1,extra={})=>({x:4,y:4,type:'maw',lv,cool:0,angle:0,...extra}),
 enemy:(id,progress=500,extra={})=>({id,progress,type:2,spin:0,hp:100,maxHp:100,moveSpeed:1,spinSpeed:1,reward:20,armor:6,plates:Array(6).fill(true),...extra}),
 route:points=>{way=[];let d=0;for(let i=0;i<points.length;i++){if(i===0){way.push({...points[i],dist:0});continue}const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/20),length=Math.hypot(b.x-a.x,b.y-a.y);for(let k=1;k<=n;k++)way.push({x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n,dist:d+length*k/n});d+=length}jumpPairs=[];underTunnel=()=>false;},
 setRawRoute:points=>{way=points;},portals:p=>jumpPairs=p,
 capture:beginMawCapture,prepare:prepareMaw,advance:advanceMaw,cancel:cancelMawForTower,can:canMawCapture,
 monsters:()=>monsters,towers:()=>towers,path:()=>way,point:monsterPosition,center:ctr,spec:towerSpec,
 protected:isMagnetProtected,hit:(m)=>applyGeometricHit({m,kind:'heart',x:0,y:0},100),magnet:canMagnetCapture,grapple:canGrapple,push:canPusherTarget,
 blocked:fn=>underTunnel=fn||realTunnel,
 step:()=>animate((last||1)+50),pause:v=>paused=v,speed:v=>$('speed').value=String(v),
 state:()=>({playing,paused,energy,kills,lives,escaped}),status:mawStatus,
 draw:()=>{draw=realDraw;try{draw()}finally{draw=()=>{}}},drawTower:paintMaw,drawTransfers:paintMawCaptives,
 energy:v=>energy=v,budget:()=>energy,available:()=>technologyAvailable('maw'),tech:()=>campaignProgress.unlocked,
 drop:dropTower,free:()=>{const cells=[];for(let y=GRID_MIN;y<=GRID_MAX_Y;y++)for(let x=GRID_MIN;x<=GRID_MAX_X;x++)if(freeConstructionCell(x,y))cells.push({x,y});return cells},
 upgrade:t=>{const p=campaignUpgradeCost(t);if(energy<p)return false;energy-=p;t.lv++;return true},
 elinks:advanceELinks,geometry:geometricHits,boomerang:launchBoomSalve,rebuild:build,
 escapes:resolveEscapes,millipedeParts,aimPointInRange,hitSegment:applyGeometricHit,shards:()=>particles.filter(p=>p.effect==='asteroidFragment'),advanceBoomerangs,canMawCapture,canGrapple,canMagnetCapture,canPusherTarget,
 routeLink:()=>routeLink.links[0],linkCycle:()=>routeLink,linkOpening:routeLinkOpening,pathPoint:posAt,clock:()=>terrainClock,
 setClock:t=>{terrainClock=t},directDamage:damageEnemy,
 suppressSpawns:()=>{waveDelay=99999},
 paintLink:()=>{strokes.length=0;paintRouteLink();return strokes.slice()},
 composition:waveComposition,waveSpecs:campaignWaveSpecs,freeEnemy:createFreeEnemy,stageEnemy:createStageOneEnemy,
 routeClearance:(c)=>Math.min(...way.map((p,i)=>segmentClosest(i&&p.dist-way[i-1].dist>=.05?way[i-1]:p,p,c,c).dist)),
 snap:snapConstruction,validEnd:validELinkEnd,occupied:(x,y)=>occupied.has(key(x,y))
 };
 })();`;
 vm.runInContext(source.slice(start,end)+exports,c,{timeout:10000});return c.sim;
}
let checks=0;function check(name,fn){fn();checks++;console.log('PASS '+name)}
check('ten authored circuits have valid dense samples, real discontinuities and construction space',()=>{
 const s=game();const lengths=[];
 for(let id=1;id<=10;id++){s.loadFree(id);const a=s.data(),cfg=s.config();assert.equal(a.mode,'free');assert.equal(a.energy,cfg.budget);assert(s.free().length>=12,'construction cells '+id+': '+s.free().length);assert(a.way.length>300);assert(a.way.every(p=>Number.isFinite(p.dist)&&p.x>=0&&p.x<=1120&&p.y>=0&&p.y<=675));
  for(let i=1;i<a.way.length;i++){const p=a.way[i],q=a.way[i-1],d=p.dist-q.dist;assert(d>=0);if(d>.05)assert(Math.hypot(p.x-q.x,p.y-q.y)<=10)}
  for(const j of a.jumpPairs){assert(a.way.some(p=>Math.abs(p.dist-j.at)<1e-6));if(j.kind==='edge'){assert(Math.abs(j.from.x-j.to.x)<1e-6);assert(j.from.y<=8&&j.to.y>=667)}}
  assert.equal(a.boostPads.length,cfg.boosts,'advertised boosts '+id);assert(a.boostPads.every(p=>p.d>100&&p.d<a.way.at(-1).dist-100));lengths.push(Math.round(a.way.at(-1).dist));
 }
 assert.equal(new Set(lengths).size,10);
});
check('all technologies are open in Free Play without writing campaign unlocks',()=>{const s=game(),before=s.campaignSave();for(let id=1;id<=10;id++){s.loadFree(id);assert(s.available());assert.equal(s.campaignSave(),before)}});
check('each stream launches its full advertised count and never queues Titan',()=>{const s=game();for(let id=1;id<=10;id++){s.loadFree(id);s.launch();const a=s.data();assert.equal(a.waveTotal,s.config().count);assert.equal(a.titanEncounter,'idle');assert(a.playing)}});
check('identical regular convoys retain one type and constant movement speed',()=>{const s=game();for(let id=1;id<=4;id++){s.loadFree(id);s.launch();for(let i=0;i<100;i++)s.frame();const ms=s.monsters();assert(ms.length>=10);assert.equal(new Set(ms.map(m=>m.type)).size,1);assert.equal(new Set(ms.map(m=>m.moveSpeed)).size,1)}});
check('spawn accumulation emits the correct number at 1x and 4x without discarding debt',()=>{const s=game();for(const speed of [1,4]){s.loadFree(5);s.launch();s.setSpeed(speed);for(let i=0;i<100;i++)s.frame();assert.equal(s.data().waveSpawned,Math.floor(5*speed/s.config().gap+1e-7));assert(s.liveText().includes(s.data().waveSpawned+' / '+s.config().count))}});
check('regular streams preserve physical spawn spacing at 1x and 4x',()=>{const s=game();for(const speed of [1,4]){s.loadFree(2);s.launch();s.setSpeed(speed);for(let i=0;i<70;i++)s.frame();const ms=s.monsters(),a=ms.at(-2),b=ms.at(-1);assert(Math.abs(a.progress-b.progress-57*s.config().speed*s.config().gap)<1e-6)}});
check('pause freezes stream release and all monster progress',()=>{const s=game();s.loadFree(1);s.launch();for(let i=0;i<50;i++)s.frame();const before=s.data().waveSpawned,progress=s.monsters().map(m=>m.progress);s.setPaused(true);for(let i=0;i<50;i++)s.frame();assert.equal(s.data().waveSpawned,before);assert.deepEqual(s.monsters().map(m=>m.progress),progress)});
check('the fast Scout preview leaves exploration for the slow Scout and the stream',()=>{
 const s=game();s.loadFree(1);s.setSpeed(1);s.launch();
 s.reveal(1500);
 assert.equal(s.data().scoutIntroProgress,s.path().at(-1).dist);
 assert.equal(s.exploration(),0);
 assert(s.data().boostPads.every(p=>!p.discovered));
 s.reveal(1700);assert.equal(s.data().scoutIntroProgress,0);
 for(let i=0;i<20;i++)s.frame();
 assert(Math.abs(s.data().scoutProgress-57*.35)<1e-6);
 assert(s.exploration()>0&&s.exploration()<10);
 assert(!s.monsters().some(m=>m.scout));
 const before=s.data().scoutProgress;
 s.setPaused(true);s.frame();assert.equal(s.data().scoutProgress,before);
 s.setPaused(false);s.revealByMonsters();s.frame();
 assert.equal(s.exploration(),100);
 assert(!s.data().scoutActive);
 assert.equal(s.deathEffects().filter(p=>p.color==='#78fff1').length,1);
 s.frame();assert.equal(s.deathEffects().filter(p=>p.color==='#78fff1').length,1);
 s.render();s.loadFree(2);assert.equal(s.exploration(),0);
});
check('all three projectile towers aim along the real line to a grappled target',()=>{
 for(const type of ['precision','rapid','pierce']){
  const s=game();s.loadFree(1);s.launch();s.setSpeed(1);
  s.route([{x:0,y:300},{x:5000,y:300}]);
  const tower=s.tower(1,{x:4,y:4,type});
  const grapple=s.tower(1,{x:4,y:3,type:'grapple'});
  const m=s.enemy(1,260,{grapple:{tower:grapple,progress:260,age:.5,travel:.1,hold:3,returnTime:.5}});
  s.setup([m],[tower]);s.frame();
  const hit=s.shots()[0],center=s.center(tower),target=s.point(m);
  assert(hit,type);
  const angle=Math.atan2(target.y-center.y,target.x-center.x);
  assert(Math.abs(Math.atan2(hit.vy,hit.vx)-angle)<1e-8,type);
  assert(Math.abs(target.y-300)>10);
 }
});
check('level 3 Magnetar binds and strips four armored monsters in the real wave loop',()=>{
 const s=game();s.loadFree(1);s.launch();s.setSpeed(1);
 s.route([{x:0,y:330},{x:5000,y:330}]);
 const tower=s.tower(3,{type:'area'});
 const targets=Array.from({length:5},(_,i)=>s.enemy(i+1,300+i*15));
 s.setup(targets.slice(),[tower]);
 s.frame();
 const captured=targets.filter(m=>m.magnetId);
 assert.equal(captured.length,4);
 for(let frame=0;frame<19;frame++)s.frame();
 assert(captured.every(m=>m.armor===0&&m.hp===100&&!m.magnetId));
 assert.equal(targets.filter(m=>m.armor===6).length,1);
 assert.equal(tower.cool,2);
});
check('the real loop completes every full stream once and saves only separate circuit records',()=>{const s=game(),campaign=s.campaignSave();for(let id=1;id<=10;id++){s.loadFree(id);s.launch();s.setSpeed(4);let frames=0;while(s.data().playing&&frames++<2500){s.killAll();s.frame()}assert(!s.data().playing,'finished '+id);const a=s.data();assert.equal(a.waveSpawned,s.config().count);assert.equal(a.kills,s.config().count+a.fissionSpawned);assert.equal(a.lives,20);assert.equal(a.titanEncounter,'idle');assert(s.best().won);assert.equal(s.campaignSave(),campaign)}});
check('campaign terrain introduces boost, edge warp and black holes progressively',()=>{const s=game();for(let n=1;n<=10;n++){s.loadStage(n);const a=s.data();assert.equal(a.mode,'campaign');assert.equal(a.boostPads.length,[0,0,1,2,2,3,3,4,4,5][n-1]);assert.equal(a.jumpPairs.some(j=>j.kind==='edge'),[5,8,10].includes(n));assert.equal(a.jumpPairs.some(j=>j.kind==='wormhole'),[7,9,10].includes(n));assert(s.free().length>=12)}});

check('new circuit effects render without changing combat and obey the shared simulation clock',()=>{const s=game();for(let id=6;id<=10;id++){s.loadFree(id);s.launch();s.reveal();for(let i=0;i<20;i++)s.frame();const before=JSON.stringify(s.data());s.fx();s.render();assert.equal(JSON.stringify(s.data()),before);s.setPaused(true);const pausedState=JSON.stringify(s.data());for(let i=0;i<10;i++)s.frame();assert.equal(JSON.stringify(s.data()),pausedState)}});
check('all fifteen menu launches validate their identifiers',()=>{const s=game();for(let id=1;id<=15;id++)assert(s.start(id));for(const id of [0,16,6.5,NaN])assert.equal(s.start(id),false)});
check('every new circuit contains substantial continuous turning and distinct geometry',()=>{const s=game();for(let id=6;id<=10;id++){s.loadFree(id);const way=s.path();let turning=0;for(let i=2;i<way.length;i++){const a=way[i-2],b=way[i-1],c=way[i];if(c.dist-b.dist<.05||b.dist-a.dist<.05)continue;const u=Math.atan2(b.y-a.y,b.x-a.x),v=Math.atan2(c.y-b.y,c.x-b.x);turning+=Math.abs(Math.atan2(Math.sin(v-u),Math.cos(v-u)))}assert(turning>Math.PI*4,'loop turns '+id+': '+turning)}});
check('a former Trion trial link opens the regular game mode',()=>{
 const campaign=game('?trion-armor=arcs');campaign.rebuild();
 assert.equal(campaign.data().mode,'campaign');
 assert.equal(campaign.data().energy,340);
 const challenge=game('?trion-armor=arcs&mode=challenge');challenge.rebuild();
 assert.equal(challenge.data().mode,'challenge');
});
check('every campaign and Free Play circuit has a red shortcut toward the core within a continuous path section',()=>{
 const s=game();
 for(const load of [s.loadStage,s.loadFree]){
  for(let id=1;id<=10;id++){
   load(id);const link=s.routeLink(),data=s.data();
   assert(link,'missing Link on '+data.mode+' '+id);
   assert(link.entry<link.exit);
   assert(data.jumpPairs.every(p=>p.at<link.entry||p.at>link.exit));
   assert.deepEqual(link.a,s.pathPoint(link.entry));
   assert.deepEqual(link.b,s.pathPoint(link.exit));
   assert(link.length>Math.hypot(link.b.x-link.a.x,link.b.y-link.a.y));
  }
 }
 for(const search of ['?mode=challenge','?trion-armor=arcs']){
  const variant=game(search);variant.rebuild();assert(variant.routeLink(),search);
 }
});
check('five monsters take the red arc at 150% speed and ignore the whole tower arsenal',()=>{
 const s=game();s.loadFree(1);s.setSpeed(1);s.launch();s.suppressSpawns();
 const link=s.routeLink();
 const targets=Array.from({length:6},(_,i)=>s.enemy(i+1,link.entry-1));
 s.setup(targets,[]);
 s.frame();
 assert.equal(s.linkCycle().used,5);
 assert(Math.abs(s.linkCycle().firstOpenedAt-1/57)<1e-8);
 assert(targets.slice(0,5).every(m=>m.routeLinkTransit&&s.protected(m)));
 assert(!targets[5].routeLinkTransit&&targets[5].progress>link.entry);
 const m=targets[0],d=m.routeLinkTransit.distance;
 const towerTypes=['precision','rapid','pierce','area','freeze','boom','grapple','maw','pusher','elink'];
 const towers=towerTypes.map(type=>s.tower(5,{type,end:{x:7,y:4}}));
 s.setup([m],towers);
 s.frame();
 assert(Math.abs(m.routeLinkTransit.distance-d-57*1.5*.05)<1e-8);
 assert.equal(s.directDamage(m,100,'elink'),0);
 assert.equal(s.hit(m),false);
 assert.equal(s.geometry(link.a,link.b,m,s.point(m)).length,0);
 assert(!s.can(m)&&!s.grapple(m)&&!s.magnet(m)&&!s.push(m));
 assert.equal(m.hp,100);
 assert.equal(m.armor,6);
 assert(!m.frozen);
 assert.equal(s.shots().length,0);
 s.render();
 const before=m.routeLinkTransit.distance;
 s.setPaused(true);s.frame();
 assert.equal(m.routeLinkTransit.distance,before);
 s.setPaused(false);
});
check('Link closes after five seconds, lets travelers finish and resets its capacity after forty seconds',()=>{
 const s=game();s.loadFree(1);s.setSpeed(1);s.launch();s.suppressSpawns();
 const link=s.routeLink(),m=s.enemy(1,link.entry-1);
 s.setup([m],[]);s.frame();
 const first=s.linkCycle().firstOpenedAt;
 assert.equal(s.linkOpening(first+4.99),0);
 assert.equal(s.linkOpening(first+5),-1);
 assert.equal(s.linkOpening(first+44.99),-1);
 assert.equal(s.linkOpening(first+45),1);
 s.setClock(first+4.96);
 const late=s.enemy(2,link.entry-1);s.setup([late],[]);s.frame();
 assert(late.routeLinkTransit&&s.linkOpening(s.clock())===-1);
 const closed=s.enemy(3,link.entry-1);s.setup([late,closed],[]);s.frame();
 assert(!closed.routeLinkTransit&&closed.progress>link.entry);
 assert.equal(late.progress,link.entry);
 for(let i=0;i<100&&late.routeLinkTransit;i++)s.frame();
 assert(!late.routeLinkTransit&&!s.protected(late));
 assert(late.progress>=link.exit&&late.progress<=link.exit+57*.05);
 const landedProgress=late.progress;
 assert.equal(late.eLinkPreviousProgress,link.exit);
 s.frame();assert(late.progress>landedProgress);
 assert.equal(s.directDamage(late,1),1);
 late.progress=link.entry-1;
 s.setClock(first+45);
 const next=s.enemy(4,link.entry-1);s.setup([late,next],[]);s.frame();
 assert(late.progress>link.entry&&!late.routeLinkTransit);
 assert(next.routeLinkTransit);assert.equal(s.linkCycle().used,1);
 s.rebuild();assert.equal(s.linkCycle().firstOpenedAt,null);
});
check('Stage 02 connects the first two portrait lanes and only displays the red arc for three seconds',()=>{
 const s=game();s.loadStage(2);s.setSpeed(1);s.launch();s.suppressSpawns();
 const link=s.routeLink();
 assert.equal(link.a.y,100);
 assert.equal(link.b.y,245);
 assert(Math.abs(link.b.x-link.a.x)<9);
 assert(link.exit-link.entry>4*link.length);
 assert.equal(s.linkCycle().openDuration,3);
 assert.equal(s.paintLink().length,0);
 const group=Array.from({length:6},(_,i)=>s.enemy(i+1,link.entry-1));
 s.setup(group,[]);s.frame();
 assert.equal(group.filter(m=>m.routeLinkTransit).length,5);
 assert(s.paintLink().includes('#aa4657'));
 const first=s.linkCycle().firstOpenedAt;
 assert.equal(s.linkOpening(first+2.99),0);
 assert.equal(s.linkOpening(first+3.01),-1);
 assert.equal(s.linkOpening(first+42.99),-1);
 assert.equal(s.linkOpening(first+43.01),1);
 s.setClock(first+3.01);
 assert.equal(s.paintLink().length,0);
 assert(group.slice(0,5).every(m=>m.routeLinkTransit&&s.protected(m)));
 s.setClock(first+43.01);
 assert(s.paintLink().includes('#ff5268'));
 s.loadStage(1);assert.equal(s.linkCycle().openDuration,5);
});
check('Stage 09 and Free Play 04 separate every black-hole mouth by at least two halo radii',()=>{
 const s=game();
 for(const [load,id,expected] of [[s.loadStage,9,2],[s.loadFree,4,3]]){
  load(id);
  const wormholes=s.data().jumpPairs.filter(p=>p.kind==='wormhole');
  assert.equal(wormholes.length,expected);
  const mouths=wormholes.flatMap(({from,to})=>[from,to]);
  for(const [i,a] of mouths.entries()){
   for(const b of mouths.slice(i+1))assert(Math.hypot(a.x-b.x,a.y-b.y)>=130);
  }
  s.render();
 }
});
check('First Contact introduces one arc before alternating two shortcuts on stages 03–05',()=>{
 const s=game();
 for(const [id,count,duration] of [[1,1,5],[2,1,3],[3,2,4],[4,2,4],[5,2,3],[6,1,5]]){
  s.loadStage(id);const cycle=s.linkCycle();
  assert.equal(cycle.links.length,count,'stage '+id);
  assert.equal(cycle.openDuration,duration);
  for(const link of cycle.links){
   assert(link.entry<link.exit&&link.exit<s.path().at(-1).dist);
   assert(s.data().jumpPairs.every(p=>p.at<link.entry||p.at>link.exit));
   if(id>=2&&id<=5)assert(link.exit-link.entry>link.length);
   assert(s.data().boostPads.every(p=>Math.abs(p.d-link.entry)>30&&Math.abs(p.d-link.exit)>30));
  }
 }
 s.loadStage(5);
 const [before,after]=s.linkCycle().links,warp=s.data().jumpPairs[0];
 assert(before.exit<warp.at&&warp.at<after.entry);
});
check('the next opening moves to the other arc and leaves earlier travelers on their original route',()=>{
 const s=game();s.loadStage(4);s.setSpeed(1);s.launch();s.suppressSpawns();
 const cycle=s.linkCycle(),[first,second]=cycle.links;
 const traveler=s.enemy(1,first.entry-1);
 const premature=s.enemy(2,second.entry-1);
 s.setup([traveler,premature],[]);s.frame();
 assert.equal(traveler.routeLinkTransit.link,first);
 assert(!premature.routeLinkTransit&&premature.progress>second.entry);
 const t=cycle.firstOpenedAt,period=cycle.openDuration+40;
 s.setClock(t+period+.01);
 const group=Array.from({length:6},(_,i)=>s.enemy(i+3,second.entry-1));
 const originalAnchor=s.enemy(9,first.entry-1);
 s.setup([traveler,originalAnchor,...group],[]);s.frame();
 assert(!originalAnchor.routeLinkTransit&&originalAnchor.progress>first.entry);
 assert(group.slice(0,5).every(m=>m.routeLinkTransit?.link===second&&s.protected(m)));
 assert(!group[5].routeLinkTransit);
 assert.equal(traveler.routeLinkTransit.link,first);
 s.setup([traveler],[]);
 for(let i=0;i<120&&traveler.routeLinkTransit;i++)s.frame();
 assert(!traveler.routeLinkTransit);
 assert(traveler.progress>=first.exit&&traveler.progress<first.exit+5);
 const repeat=s.enemy(10,first.entry-1);
 s.setClock(t+period*2+.01);s.setup([repeat],[]);s.frame();
 assert.equal(repeat.routeLinkTransit.link,first);
});
check('all twenty boards allow safe construction along both portrait sides and at the top and bottom',()=>{
 const s=game();
 for(const load of [s.loadStage,s.loadFree]){
  for(let id=1;id<=10;id++){
   load(id);
   const cells=s.free();
   for(const edge of [c=>c.y===-1,c=>c.y===9,c=>c.x===-1,c=>c.x===16]){
    const row=cells.filter(edge);
    assert(row.length>=4,'too little border space on '+s.data().mode+' '+id);
    for(const cell of row){
     const center=s.center(cell);
     assert(s.routeClearance(center)>=57*.61-1e-7);
     assert.deepEqual(s.snap(center.x,center.y),cell);
    }
   }
   const candidates=cells.filter(c=>c.y===-1);
   const a=candidates.find(a=>candidates.some(b=>s.validEnd(a,b)));
   assert(a);
   const {x,y}=s.center(a);assert(s.drop(x,y,'precision'));
   assert(!s.free().some(c=>c.x===a.x&&c.y===a.y));
  }
 }
 s.loadFree(1);
 const side=s.free().filter(c=>c.y===9);
 const a=side.find(a=>side.some(b=>s.validEnd(a,b)));
 const b=side.find(b=>s.validEnd(a,b));
 for(const cell of [a,b]){
  const {x,y}=s.center(cell);
  assert(s.drop(x,y,'elink'));
 }
 assert.equal(s.towers().length,1);
 assert.equal(s.towers()[0].y,9);
 assert.equal(s.towers()[0].end.y,9);
});
check('each campaign stage has a double-strength surge and monsters hatch fully armored in every mode',()=>{
 const s=game(),surges=[[7,52],[9,56],[10,88],[11,92],[10,92],[10,88],[13,106],[10,94],[14,100],[10,94]];
 const full=m=>{assert.equal(m.armor,[4,3,6][m.type]);assert.equal(m.plates.length,m.armor);assert(m.plates.every(Boolean))};
 for(const [stage,[wave,count]] of surges.entries()){
  s.loadStage(stage+1);
  const waves=s.waveSpecs(),spec=waves[wave-1];
  assert(spec.surge&&waves.filter(w=>w.surge).length===1);
  assert.equal(s.composition(wave).total,count);
  for(let i=0;i<count;i++)full(s.stageEnemy(wave,i));
  full(s.stageEnemy(1,0));
 }
 for(let id=1;id<=10;id++){
  s.loadFree(id);
  for(let i=0;i<s.config().count;i+=19)full(s.freeEnemy(i));
 }
 const c=game('?mode=challenge');c.rebuild();c.launch(10);
 assert.equal(c.data().waveTotal,52);
 for(let i=0;i<40;i++)c.frame();
 assert(c.monsters().length>0);c.monsters().forEach(full);
});
check('wave 7 adds two distinct rotating asteroids without replacing any of the 52 enemies',()=>{
 const s=game();
 s.loadStage(1);s.setSpeed(1);s.launch(7);
 for(let i=0;i<70;i++)s.frame();
 const [slow,fast]=s.monsters().filter(m=>m.asteroid);
 assert(slow&&fast&&slow.progress>fast.progress&&slow.moveSpeed<fast.moveSpeed);
 assert(slow.spin>0&&fast.spin<0);
 assert.equal(s.data().waveTotal,52);
 for(const rock of [slow,fast]){
  assert.equal(s.canMawCapture(rock),false);assert.equal(s.canGrapple(rock),false);
  assert.equal(s.canMagnetCapture(rock),false);assert.equal(s.canPusherTarget(rock),false);
 }
 s.render();
 const before=s.data();
 slow.progress=s.path().at(-1).dist;s.frame();
 assert.equal(s.data().lives,before.lives);
 assert(!s.monsters().includes(slow));
 s.directDamage(fast,100);s.frame();
 assert.equal(s.shards().length,fast.asteroid.length);
 assert.equal(s.data().kills,before.kills);assert.equal(s.data().energy,before.energy);
 s.render();
 for(const wave of [6,8]){s.loadStage(1);s.launch(wave);for(let i=0;i<70;i++)s.frame();assert(!s.monsters().some(m=>m.asteroid))}
});
check('every campaign stage spawns its own rock formation without carrying it into the final wave',()=>{
 const s=game(),waves=[7,9,8,11,14,8,12,10,13,15];
 for(const [index,wave] of waves.entries()){
  const stage=index+1;
  s.loadStage(stage);s.setSpeed(4);s.launch(wave);
  const stages=s.waveSpecs(),spec=stages[wave-1],lastArrival=spec.asteroids.at(-1).at;
  assert.equal(stages.filter(w=>w.asteroids).length,1);
  assert.equal(s.data().waveTotal,spec.counts.reduce((sum,n)=>sum+n,0));
  for(let time=0;time<lastArrival+.2;time+=.2)s.frame();
  const rocks=s.monsters().filter(m=>m.asteroid);
  assert.equal(rocks.length,stage>=7?3:2,'stage '+stage);
  assert.equal(new Set(rocks.map(m=>m.moveSpeed)).size,rocks.length);
  assert(rocks.every(m=>m.asteroid.length>=7&&m.progress>0));
  s.loadStage(stage);s.launch(stages.length);
  for(let i=0;i<70;i++)s.frame();
  assert(!s.monsters().some(m=>m.asteroid),'stage '+stage+' final wave');
 }
 s.loadFree(1);s.launch();for(let i=0;i<70;i++)s.frame();
 assert(!s.monsters().some(m=>m.asteroid));
});
check('direct fire aims at rock regardless of target mode, while Boomerang and E-Link can hit both',()=>{
 const s=game();s.loadStage(1);s.setSpeed(1);s.launch(7);
 for(let i=0;i<12;i++)s.frame();
 const t={x:4,y:4,type:'precision',lv:1,angle:0,cool:0};
 const center=s.center(t),p=offset=>({x:center.x+offset,y:center.y});
 s.route([p(0),p(1000)]);s.suppressSpawns();s.blocked(()=>false);
 const rock=s.monsters().find(m=>m.asteroid);
 rock.progress=87;rock.moveSpeed=0;
 const enemy=s.stageEnemy(7,0);
 Object.assign(enemy,{progress:138,moveSpeed:0,hp:100,maxHp:100});
 for(const mode of ['first','strong','near']){
  t.targetMode=mode;t.cool=0;
  s.setup([enemy,rock],[t]);
  s.frame();
  assert.equal(t.asteroidTarget,rock.id);
  assert(rock.targetFlash>0||rock.hp<rock.maxHp);
 }
 assert(rock.hp<rock.maxHp);
 assert.equal(enemy.hp,100);
 const boom={...t,type:'boom',cool:0};
 assert(s.boomerang(boom,center,s.spec(boom)));
 const armor=enemy.armor,rockHp=rock.hp;
 s.advanceBoomerangs(.55);
 assert(rock.hp<rockHp);assert(enemy.armor<armor||enemy.hp<100);
 Object.assign(rock,{hp:10,eLinkPreviousProgress:undefined,eLinkPrevious:undefined});
 Object.assign(enemy,{hp:100,eLinkPreviousProgress:undefined,eLinkPrevious:undefined});
 s.setup([enemy,rock],[{...t,type:'elink',end:{x:7,y:4}}]);
 s.elinks(.2);
 assert(rock.hp<10);assert(enemy.hp<100);
});
check('Confluence entrances and open loops stay separate until the shared finish',()=>{
 const s=game();
 const side=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
 const opposite=(a,b)=>a>1e-7&&b< -1e-7||b>1e-7&&a< -1e-7;
 const crosses=([a,b],[c,d])=>opposite(side(a,b,c),side(a,b,d))&&opposite(side(c,d,a),side(c,d,b));
 for(let id=11;id<=15;id++){
  s.loadFree(id);const {lanes,boosts,rocks,gap}=s.config(),routes=s.lanes();
  assert.equal(routes.length,lanes);
  assert.equal(new Set(routes.map(route=>route.way[0].y)).size,lanes);
  assert.equal(s.data().boostPads.length,boosts);
  assert(s.free().length>=20&&rocks>=16&&gap>.42);
  assert.equal(s.exploration(),100);
  const finish=routes[0].way.at(-1),segments=[];
  for(const [index,route] of routes.entries()){
   assert.equal(route.way.at(-1).x,finish.x);assert.equal(route.way.at(-1).y,finish.y);
   const points=route.way.filter(p=>p.dist<=route.mergeDistance);
   const pairs=points.slice(1).flatMap((p,i)=>p.dist-points[i].dist>=.05?[[points[i],p]]:[]);
   assert(pairs.some(([a,b])=>a.x>b.x+.1),'each branch doubles back');
   assert(pairs.every((pair,i)=>pairs.slice(i+2).every(other=>!crosses(pair,other))),'branch crosses itself '+id+' / '+index);
   assert(pairs.every(pair=>segments.every(other=>!crosses(pair,other))),'branches cross '+id+' / '+index);
   segments.push(...pairs);
   const link=route.linkCycle.links[0];assert(link.exit>link.entry&&link.exit<route.mergeDistance&&link.length<link.exit-link.entry);
   assert(route.jumps.every(j=>j.at>link.exit));
  }
 }
});
check('all five multi-entry streams alternate branches, launch all rocks and record a completed run',()=>{
 const s=game();
 for(let id=11;id<=15;id++){
  s.loadFree(id);const cfg=s.config(),routes=s.lanes();s.setSpeed(4);s.launch();
  for(let i=0;i<40;i++)s.frame();
  const enemies=s.monsters().filter(m=>!m.asteroid);
  assert(enemies.length>routes.length);
  for(let i=0;i<enemies.length;i++)assert.equal(enemies[i].route,routes[i%routes.length]);
  s.setPaused(true);const before=enemies.map(m=>m.progress);
  for(let i=0;i<8;i++)s.frame();
  assert.deepEqual(enemies.map(m=>m.progress),before);
  s.setPaused(false);
  let frames=0;
  while(s.data().playing&&frames++<2600){s.killAll();s.frame()}
  assert(!s.data().playing&&s.best().won,'completed '+id);
  assert.equal(s.rocksReleased(),cfg.rocks);
  assert.equal(s.data().waveSpawned,cfg.count);assert.equal(s.data().lives,20);
 }
});
check('every entry has an independent active Link and escapes at its own finish distance',()=>{
 const s=game();s.loadFree(15);s.setSpeed(1);s.launch();s.suppressSpawns();
 const routes=s.lanes(),enemies=routes.map((route,index)=>{
  const enemy=s.freeEnemy(index);
  enemy.progress=route.linkCycle.links[0].entry-.5;
  return enemy;
 });
 s.setup(enemies,[]);s.frame();
 for(const [index,enemy] of enemies.entries()){
  assert.equal(enemy.routeLinkTransit.link,routes[index].linkCycle.links[0]);
  assert.equal(routes[index].linkCycle.used,1);
 }
 s.render();
 for(const enemy of enemies){delete enemy.routeLinkTransit;enemy.progress=enemy.route.way.at(-1).dist}
 assert.equal(s.escapes(),routes.length);
 assert.equal(s.state().lives,20-routes.length);
});
check('the Millipede arrives after 18 regular enemies and remains one boss after losing its head',()=>{
 const s=game();s.loadStage(6);s.setSpeed(4);s.launch(6);
 assert.equal(s.data().waveTotal,37);
 for(let i=0;i<150&&!s.monsters().some(m=>m.segments);i++)s.frame();
 const boss=s.monsters().find(m=>m.segments);
 assert(boss);assert.equal(s.data().waveSpawned,19);
 assert.equal(s.monsters().filter(m=>m.id<boss.id).length,18);
 assert.equal(boss.hp,132);
 assert.equal(s.canMawCapture(boss),false);assert.equal(s.canGrapple(boss),false);
 assert.equal(s.canMagnetCapture(boss),false);assert.equal(s.canPusherTarget(boss),false);
 for(let i=0;i<25;i++)s.frame();
 const full=s.millipedeParts(boss);
 assert.equal(full.length,6);
 assert(full.every((part,index)=>Math.abs(boss.progress-part.distance-31*index)<1e-7));
 const before=s.state(),oldProgress=boss.progress;
 assert(s.hitSegment({kind:'segment',m:boss,index:0},1000));s.frame();
 assert.equal(boss.segments[0].hp,0);
 assert.equal(boss.hp,100);
 assert(s.monsters().includes(boss)&&boss.progress>oldProgress);
 assert.equal(s.state().kills,before.kills);
 s.render();
 for(let i=1;i<boss.segments.length;i++)assert(s.hitSegment({kind:'segment',m:boss,index:i},1000));
 assert.equal(boss.hp,0);s.frame();
 assert(!s.monsters().includes(boss));
 assert.equal(s.state().kills,before.kills+1);assert.equal(s.state().energy,before.energy+120);
 assert.equal(s.deathEffects().filter(p=>p.color==='#ffab7d').length,6);
 const delays=s.deathEffects().filter(p=>p.color==='#ffab7d').map(p=>p.life-p.duration);
 assert(delays.every((delay,i)=>i===0||delay>delays[i-1]));
 s.render();
});
check('Millipede segments can be aimed at behind the head and lose four lives only once at the core',()=>{
 const s=game();s.loadStage(6);s.launch(6);s.suppressSpawns();
 const boss=s.stageEnemy(6,18);
 s.route([{x:80,y:100},{x:980,y:100}]);s.blocked(()=>false);
 boss.progress=280;
 const tail=s.millipedeParts(boss).at(-1);
 assert.equal(s.aimPointInRange(boss,tail,1).index,5);
 const [hit]=s.geometry({x:tail.x-40,y:tail.y},{x:tail.x+5,y:tail.y},boss,{x:360,y:100});
 assert.equal(hit.index,5);assert(s.hitSegment(hit,6));assert.equal(boss.segments[5].hp,10);
 boss.progress=s.path().at(-1).dist;s.setup([boss],[]);
 assert.equal(s.escapes(),1);assert.equal(s.state().lives,16);assert.equal(s.escapes(),0);
});
check('Boomerang hits at most two distinct Millipede segments per leg and one E-Link hits two at a time',()=>{
 const s=game();s.loadStage(6);s.launch(6);s.suppressSpawns();
 const tower={x:4,y:4,type:'boom',lv:5,cool:0,angle:0};
 const center=s.center(tower);
 s.route([center,{x:center.x+600,y:center.y}]);s.blocked(()=>false);
 const boss=s.stageEnemy(6,18);
 boss.progress=230;
 s.setup([boss],[tower]);
 const active=()=>boss.segments.filter(segment=>segment.hp<segment.maxHp).length;
 const spec=s.spec(tower);
 assert(s.boomerang(tower,center,spec));
 s.advanceBoomerangs(.12);s.advanceBoomerangs(.14);
 assert.equal(active(),2);
 s.advanceBoomerangs(.3);
 assert.equal(active(),4);
 for(const segment of boss.segments)segment.hp=segment.maxHp;
 boss.hp=boss.maxHp;
 s.setup([boss],[{...tower,type:'elink',end:{x:9,y:4}}]);
 s.elinks(.2);
 assert.equal(active(),2);
 assert(Math.abs(boss.hp-boss.segments.reduce((sum,segment)=>sum+segment.hp,0))<1e-9);
});
check('Meteor Storm sends only asteroids upward, deflects clear of every island and reserves pads for construction',()=>{
 const s=game(),totals=[50,100,170,255,350];
 for(const [stage,total] of totals.entries()){
  s.loadMeteor(stage+1);const cfg=s.meteorSpec(),islands=s.islands();
  assert.equal(islands.length,stage+7);
  assert.equal(cfg.limit,10*(stage+1));assert.equal(cfg.waves.length,stage+4);
  assert.equal(cfg.waves.reduce((a,b)=>a+b,0),total);
  assert(cfg.waves.every((n,i)=>i===0||n>cfg.waves[i-1]));
  assert.equal(s.free().length,islands.reduce((sum,i)=>sum+i.pads.length,0));
  for(const island of islands){
   const {outline}=island;
   assert(outline.length>=12);
   for(const pad of island.pads){
    assert(s.snap(pad.x,pad.y));
    // The entire visible build marker should sit on the rock.
    for(let sample=0;sample<16;sample++){
     const angle=sample*Math.PI/8,x=pad.x+18*Math.cos(angle),y=pad.y+18*Math.sin(angle);
     let inside=false;
     for(const [index,a] of outline.entries()){
      const b=outline[(index+1)%outline.length];
      if((a.y>y)!==(b.y>y)&&x<a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y))inside=!inside;
     }
     assert(inside,'build marker extends past the island silhouette');
    }
   }
  }
  assert(!s.snap(40,40));
  let left=Infinity,right=0;
  for(let wave=1;wave<=cfg.waves.length;wave++){
   s.loadMeteor(stage+1);s.launch(wave);
   for(let n=0;n<cfg.waves[wave-1];n++){
    const m=s.createMeteor(n),points=m.route.way,r=m.meteor.radius;
    assert(m.asteroid&&!m.boss);
    assert(points[0].x>1120&&points.at(-1).x<0);
    left=Math.min(left,points[0].y);right=Math.max(right,points[0].y);
    for(let i=1;i<points.length;i++){
     const p=points[i],prev=points[i-1];
     assert(p.x<=prev.x&&p.dist>prev.dist&&Number.isFinite(p.y));
     for(const t of [0,.25,.5,.75,1]){
      const x=prev.x+(p.x-prev.x)*t,y=prev.y+(p.y-prev.y)*t;
      assert(islands.every(block=>x<=block.left-r||x>=block.right+r||y<=block.low-r||y>=block.high+r),'meteor entered an island');
     }
    }
   }
  }
  assert(left<100&&right>575);
  s.setSpeed(4);for(let i=0;i<36;i++)s.frame();
  assert(s.monsters().length>0&&s.monsters().every(m=>m.meteor));
  s.render();
 }
});
check('Grapple tethers Meteor Storm asteroids on their own route and releases them',()=>{
 const s=game();
 for(let stage=1;stage<=5;stage++){
  s.loadMeteor(stage);s.setSpeed(stage%2?1:4);s.launch();s.suppressSpawns();
  const meteor=s.createMeteor(stage%2?0:6);
  const range=s.spec(s.tower(1,{type:'grapple'})).range*57;
  const pads=s.islands().flatMap(island=>island.pads);
  const point=meteor.route.way.find(p=>p.x>200&&p.x<900&&pads.some(pad=>Math.hypot(p.x-pad.x,p.y-pad.y)<range-5));
  assert(point,'no visible capture point in stage '+stage);
  const pad=pads.find(pad=>Math.hypot(point.x-pad.x,point.y-pad.y)<range-5);
  assert(s.drop(pad.x,pad.y,'grapple'));
  meteor.progress=point.dist;
  s.setup([meteor],s.towers());s.frame();
  assert.equal(meteor.grapple?.tower,s.towers()[0]);
  assert.equal(meteor.progress,point.dist);
  const location=s.point(meteor),age=meteor.grapple.age;
  assert(Math.hypot(location.x-point.x,location.y-point.y)<1e-8);
  s.pause(true);s.frame();assert.equal(meteor.grapple.age,age);s.pause(false);
  for(let frame=0;meteor.grapple&&frame<60;frame++)s.frame();
  assert.equal(meteor.grapple,null);
  assert.equal(meteor.progress,point.dist);
  s.frame();assert(meteor.progress>point.dist);
 }
});
check('Meteor Storm survives exactly its leak allowance and fails at the next asteroid',()=>{
 const s=game();
 for(let id=1;id<=5;id++){
  s.loadMeteor(id);s.launch();s.suppressSpawns();
  const limit=s.meteorSpec().limit;
  function atExit(index){const m=s.createMeteor(index);m.progress=m.route.way.at(-1).dist;return m}
  s.setup(Array.from({length:limit},(_,i)=>atExit(i)),[]);
  s.frame();assert.equal(s.state().escaped,limit);assert.equal(s.state().lives,1);assert(s.state().playing);
  s.setup([atExit(0),atExit(1)],[]);s.frame();
  assert.equal(s.state().escaped,limit+1);assert.equal(s.state().lives,0);assert.equal(s.title(),'LEAK LIMIT EXCEEDED');
  assert.equal(s.meteorRecord(id),null);
 }
});
check('a completed Meteor run counts destroyed asteroids, unlocks the next stage and keeps the record local',()=>{
 const s=game();s.loadMeteor(1);s.setSpeed(4);s.launch();
 assert(!s.canPlayMeteorStage(2));const originalCampaign=s.campaignSave();
 let total=0,clear=0;
 for(let wave=1;wave<=4;wave++){
  if(wave>1)s.launch(wave);
  for(let frame=0;s.state().playing&&frame<250;frame++){s.killAll();s.frame()}
  assert(!s.state().playing);
  total+=s.data().waveSpawned;
  clear=s.state().kills;
 }
 assert.equal(total,50);assert.equal(clear,50);
 assert.equal(s.title(),'SHOWER SURVIVED');assert(s.canPlayMeteorStage(2));
 assert.equal(s.meteorRecord(1).escaped,0);
 assert.equal(s.state().escaped,0);assert.equal(s.campaignSave(),originalCampaign);
});
check('Orbital Siege keeps damage through lap two and diverts only enemies toward the core',()=>{
 const s=game(),prior=s.campaignSave();
 assert(s.loadOrbital());assert.equal(s.data().mode,'orbital');
 assert.equal(s.budget(),760);assert.equal(s.exploration(),100);assert(s.free().length>=60);
 assert.equal(s.data().jumpPairs.length,0);assert.equal(s.data().boostPads.length,0);
 const {loop,lap,attack,debris}=s.orbitalTrack();
 assert.equal(debris.way.at(-1).dist,lap*2);
 assert(attack.way.at(-1).dist>lap*2);
 for(const p of loop){
  const second=s.pathPoint(lap+p.dist,attack.way);
  assert(Math.hypot(p.x-second.x,p.y-second.y)<1e-8);
  const mirror=loop.find(q=>Math.hypot(q.x-p.x,q.y-(675-p.y))<1e-8);
  assert(mirror);
 }
 s.setSpeed(4);s.launch();for(let i=0;i<10;i++)s.frame();
 const asteroid=s.monsters().find(m=>m.orbital),enemy=s.monsters().find(m=>!m.asteroid);
 assert(asteroid&&enemy);assert.equal(s.data().titanEncounter,'idle');
 s.suppressSpawns();s.setup([asteroid,enemy],[]);
 enemy.progress=asteroid.progress=lap-1;asteroid.hp*=.5;
 const damagedHp=asteroid.hp;
 s.frame();
 assert(s.monsters().includes(asteroid));assert.equal(asteroid.hp,damagedHp);assert(asteroid.progress>lap);assert(!s.orbitalGate());
 enemy.progress=asteroid.progress=lap*2-1;
 s.frame();
 assert(!s.monsters().includes(asteroid));assert(s.monsters().includes(enemy));
 assert(s.orbitalGate());assert.equal(s.state().lives,20);
 for(let i=0;i<60&&s.monsters().length;i++)s.frame();
 assert.equal(s.state().lives,19);assert.equal(s.state().escaped,1);
 assert.equal(s.campaignSave(),prior);
});
check('Orbital Siege delivers every wave and asteroid, rewards destroyed rocks and saves its own victory',()=>{
 const s=game();
 s.loadOrbital();s.setSpeed(4);
 let rocks=0,enemies=0;
 for(const [index,count] of [7,10,13,17].entries()){
  s.launch(index+1);
  let frame=0;
  while(s.data().playing&&frame++<350){s.killAll();s.frame()}
  assert(!s.data().playing);
  assert.equal(s.rocksReleased(),count);
  rocks+=count;enemies+=s.data().waveTotal;
  assert.equal(s.orbitalDestroyed(),rocks);assert.equal(s.state().kills,enemies);
  assert.equal(s.data().titanEncounter,'idle');
 }
 assert.equal(enemies,55);assert.equal(rocks,47);
 assert.equal(s.title(),'RING SECURED');
 const record=s.orbitalBest();
 assert.equal(record.lives,20);assert.equal(record.rocks,47);
 s.loadOrbital();assert.equal(s.orbitalDestroyed(),0);assert.equal(s.orbitalBest().rocks,47);
});
check('Orbital progression preserves The Ring and all four new stages deliver their own routes and records',()=>{
 const s=game(),prior=s.campaignSave();
 const waveCounts=[4,5,5,6,6],rockTotals=[47,103,147,232,301],laneCounts=[1,2,4,2,6];
 assert(!s.loadOrbital(2));assert(!s.loadOrbital(0));
 for(let stage=1;stage<=5;stage++){
  assert(s.loadOrbital(stage));
  const tracks=s.orbitalTracks();
  assert.equal(tracks.length,laneCounts[stage-1]);
  assert.equal(s.orbitalSpec().waves.length,waveCounts[stage-1]);
  assert(s.free().length>=45);
  for(const [lane,{loop,lap,attack,debris}] of tracks.entries()){
   assert.equal(attack.lane,lane);
   assert.equal(attack.exitAt,lap*2);
   assert.equal(debris.way.at(-1).dist,lap*2);
   assert.deepEqual([attack.way.at(-1).x,attack.way.at(-1).y],[560,337.5]);
   assert(loop.every(p=>p.x>80&&p.x<1040&&p.y>70&&p.y<605));
   assert(attack.way.every((p,i)=>Number.isFinite(p.dist)&&(!i||p.dist-attack.way[i-1].dist>.05)));
   for(const p of loop.filter((_,i)=>i%8===0)){
    const mirror=tracks.some(t=>t.loop.some(q=>Math.hypot(q.x-p.x,q.y-(675-p.y))<1e-8));
    assert(mirror,'orbital pattern must remain symmetric in portrait');
   }
  }
  for(const cell of s.free()){
   const c=s.center(cell);
   assert(tracks.every(({attack})=>attack.way.every(p=>Math.hypot(c.x-p.x,c.y-p.y)>=57*.61)));
  }
  s.setSpeed(4);
  let total=0;
  for(let w=1;w<=waveCounts[stage-1];w++){
   s.launch(w);
   const rocks=s.orbitalAsteroids(w);
   assert.equal(new Set(rocks.map(r=>r.route.lane)).size,tracks.length);
   assert(rocks.every((r,i)=>!i||r.at>rocks[i-1].at));
   if(stage===4){
    const relative=r=>r.speed/tracks[r.route.lane].lap;
    assert(Math.min(...rocks.filter(r=>r.route.lane===1).map(relative))>
     Math.max(...rocks.filter(r=>r.route.lane===0).map(relative)));
   }
   if(stage===5){
    assert.equal(rocks[0].route,rocks[1].route);
    assert.equal((rocks[3].route.lane-rocks[0].route.lane+6)%6,3);
    assert(rocks[1].at-rocks[0].at<rocks[3].at-rocks[2].at);
   }
   let frame=0;
   while(s.data().playing&&frame++<500){s.killAll();s.frame()}
   assert(!s.data().playing);
   assert.equal(s.rocksReleased(),rocks.length);
   total+=rocks.length;
  }
  assert.equal(total,rockTotals[stage-1]);
  assert.equal(s.orbitalBest(stage).rocks,total);
  assert.equal(s.orbitalBest(stage).lives,20);
 }
 assert(!s.canPlayOrbital(6));
 assert.equal(s.campaignSave(),prior);
});
check('Orbital gates open independently for surviving enemies on mirrored routes',()=>{
 const s=game();
 s.loadOrbital();s.launch(4);
 for(let i=0;s.data().playing&&i<500;i++){s.killAll();s.frame()}
 assert(s.loadOrbital(2));
 s.launch();s.suppressSpawns();
 const first=s.orbitalEnemy(1,0),second=s.orbitalEnemy(1,1);
 first.progress=first.route.exitAt-1;
 s.setup([first,second],[]);s.frame();
 assert.equal(s.orbitalGate(),1);
 second.progress=second.route.exitAt-1;s.frame();
 assert.equal(s.orbitalGate(),2);
 assert.equal(s.state().lives,20);
});
check('Orbital shield beacon picks an available cell, moves and releases the build slot',()=>{
 const s=game();assert(s.loadOrbital());
 s.placeOrbitalBeacon(()=>0);
 const first=s.beacon();assert(first);
 assert(s.occupied(first.x,first.y));
 assert(!s.drop(first.center.x,first.center.y,'rapid'));
 s.placeOrbitalBeacon(()=>0);
 const second=s.beacon();assert(second);assert.notEqual(first.key,second.key);
 assert(!s.occupied(first.x,first.y));
 s.clearOrbitalBeacon();assert(!s.occupied(second.x,second.y));
 assert(s.drop(second.center.x,second.center.y,'rapid'));
 s.launch();assert(s.beacon());assert.notEqual(s.beacon().key,second.key);
 s.setSpeed(4);
 for(let i=0;s.data().playing&&i<300;i++){s.killAll();s.frame()}
 assert.equal(s.beacon(),null);
 s.loadFree(1);s.launch();assert.equal(s.beacon(),null);
});
check('Orbital beacon shields only regular enemies for five game seconds and never refreshes while inside',()=>{
 const s=game();s.loadOrbital();s.launch();s.suppressSpawns();
 const {center}=s.beacon(),point=(x,y)=>[{x,y,dist:0},{x:x+5000,y,dist:5000}];
 function target(id,x,y,extra={}){
  return s.enemy(id,0,{route:{way:point(x,y),jumps:[],exitAt:1000,lane:0},...extra});
 }
 const regular=target(1,center.x,center.y,{family:'blue'});
 const major=target(2,center.x,center.y,{boss:true});
 const mini=target(3,center.x,center.y,{miniBoss:true});
 const segmented=target(4,center.x,center.y,{segments:[{hp:100}]});
 const rock=target(5,center.x,center.y,{asteroid:true});
 const outside=target(6,center.x+115,center.y);
 const swept=target(7,center.x+120,center.y,{eLinkPrevious:{x:center.x-120,y:center.y}});
 s.setup([regular,major,mini,segmented,rock,outside,swept],[]);
 s.setClock(2);s.advanceOrbitalBeacon();
 assert.equal(regular.beaconUntil,7);assert.equal(swept.beaconUntil,7);
 for(const m of [major,mini,segmented,rock,outside])assert.equal(m.beaconUntil,undefined);
 assert(Math.abs(s.directDamage(regular,10,'elink')-4.2)<1e-8);
 assert.equal(s.directDamage(regular,10,'area'),7);
 assert.equal(s.directDamage(major,10),10);
 regular.route.way=point(center.x+180,center.y);s.setClock(6.99);s.advanceOrbitalBeacon();
 assert.equal(s.directDamage(regular,10),7);
 s.setClock(7);s.advanceOrbitalBeacon();assert.equal(s.directDamage(regular,10),10);
 regular.route.way=point(center.x,center.y);s.advanceOrbitalBeacon();
 assert.equal(regular.beaconUntil,12);
 s.setClock(12);s.advanceOrbitalBeacon();assert.equal(regular.beaconUntil,12);
 s.setup([regular],[]);s.pause(true);s.frame();assert.equal(s.clock(),12);s.render();
});
check('Beacon focus switches between enemies and beacon, and destroying it prevents new auras',()=>{
 const s=game();s.loadOrbital();s.launch();s.suppressSpawns();
 const beacon=s.beacon(),{center}=beacon;
 assert.equal(beacon.hp,beacon.maxHp);
 assert.equal(s.beaconAimPoint(center,120,true),null);
 assert.equal(s.beaconAimPoint(center,120,false),center);
 s.toggleOrbitalBeaconFocus();assert.equal(s.beaconAimPoint(center,120,true),center);
 assert.equal(s.beaconAimPoint({x:center.x+121,y:center.y},120,true),null);
 s.toggleOrbitalBeaconFocus();assert.equal(s.beaconAimPoint(center,120,true),null);
 const target=id=>s.enemy(id,0,{route:{way:[{...center,dist:0},{x:center.x+1000,y:center.y,dist:1000}],jumps:[],exitAt:900,lane:0}});
 const first=target(1),late=target(2);s.setup([first],[]);
 s.setClock(1);s.advanceOrbitalBeacon();assert.equal(first.beaconUntil,6);
 const before=s.state();
 assert(s.damageOrbitalBeacon(beacon,beacon.maxHp));
 assert.equal(s.beacon(),null);assert(!s.occupied(beacon.x,beacon.y));
 assert(!s.damageOrbitalBeacon(beacon,1));
 s.setup([first,late],[]);s.advanceOrbitalBeacon();
 assert.equal(first.beaconUntil,6);assert.equal(late.beaconUntil,undefined);
 assert.equal(s.directDamage(first,10),7);s.setClock(6);assert.equal(s.directDamage(first,10),10);
 assert.equal(s.state().kills,before.kills);assert.equal(s.state().lives,before.lives);
});
check('Every direct-damage tower can destroy an idle beacon in its real combat loop',()=>{
 for(const type of ['precision','rapid','pierce','boom']){
  const s=game();s.loadOrbital();s.launch();s.suppressSpawns();s.setSpeed(4);
  const beacon=s.beacon(),cell=s.free().sort((a,b)=>{
   const p=s.center(a),q=s.center(b),c=beacon.center;
   return Math.hypot(p.x-c.x,p.y-c.y)-Math.hypot(q.x-c.x,q.y-c.y);
  })[0];
  const c=s.center(cell);assert(s.drop(c.x,c.y,type),type);
  for(let i=0;s.beacon()&&i<550;i++)s.frame();
  assert.equal(s.beacon(),null,type);
  assert.equal(s.state().kills,0);
 }
});
check('E-Link deals continuous damage to a beacon intersecting its beam',()=>{
 const s=game();s.loadOrbital();s.launch();s.suppressSpawns();
 const beacon=s.beacon();
 const pair=s.tower(1,{type:'elink',x:beacon.x-1,y:beacon.y,end:{x:beacon.x+1,y:beacon.y}});
 s.setup([], [pair]);const hp=beacon.hp;
 s.elinks(.5);
 assert(Math.abs(beacon.hp-(hp-s.spec(pair).damage*.5))<1e-8);
 pair.y+=3;pair.end.y+=3;const after=beacon.hp;s.elinks(.5);assert.equal(beacon.hp,after);
});
check('Cryo-link amplifies actual frozen targets once, from either pylon',()=>{
 const s=game();s.loadFree(1);s.launch();s.suppressSpawns();
 const link=s.tower(1,{type:'elink',x:4,y:4,end:{x:8,y:4}});
 const freezer=s.tower(1,{type:'freeze',x:8,y:6,freezeTargets:[1]});
 const second=s.tower(1,{type:'freeze',x:8,y:5,freezeTargets:[1]});
 const center=s.center(link);
 const m=s.enemy(1,0,{route:{way:[{...center,dist:0},{x:center.x+1000,y:center.y,dist:1000}],jumps:[]}});
 const other={...m,id:2};
 s.setup([m,other],[link,freezer,second]);
 const base=s.spec(link).damage;
 assert.equal(s.synergyPartners(link).length,2);
 s.elinks(1);assert(Math.abs(m.hp-(100-base*1.25))<1e-8);assert(Math.abs(other.hp-(100-base))<1e-8);
 s.setup([m],[link]);const previous=m.hp;s.elinks(1);
 assert(Math.abs(m.hp-(previous-base))<1e-8);assert.equal(s.synergyLabel(link),'');
});
check('Grapple partnership changes Rapid cadence only on a target held by the nearby partner',()=>{
 const s=game();s.loadFree(1);
 const rapid=s.tower(1,{type:'rapid',x:4,y:4});
 const grapple=s.tower(1,{type:'grapple',x:6,y:5});
 const remote=s.tower(1,{type:'grapple',x:10,y:4});
 const rate=s.spec(rapid).rate;
 s.setup([], [rapid,grapple,remote]);
 assert.equal(s.synergyLabel(rapid),'Lockdown');
 assert.equal(s.synergyRapidRate(rapid,{grapple:{tower:grapple}},rate),rate/1.2);
 assert.equal(s.synergyRapidRate(rapid,{grapple:{tower:remote}},rate),rate);
 assert.equal(s.synergyRapidRate(rapid,{},rate),rate);
 s.setup([], [rapid,remote]);
 assert.equal(s.synergyRapidRate(rapid,{grapple:{tower:grapple}},rate),rate);
});
check('Nearby Precision grants Ricochet one extra bounce in the actual firing loop',()=>{
 const s=game();s.loadFree(1);s.launch();s.suppressSpawns();s.setSpeed(1);
 const ricochet=s.tower(1,{type:'pierce',x:4,y:4});
 const precision=s.tower(1,{type:'precision',x:4,y:6,cool:100});
 const duplicate=s.tower(1,{type:'precision',x:5,y:5,cool:100});
 const c=s.center(ricochet);
 const m=s.enemy(1,0,{route:{way:[{x:c.x+120,y:c.y,dist:0},{x:c.x+1000,y:c.y,dist:880}],jumps:[]},moveSpeed:0});
 s.setup([m],[ricochet,precision,duplicate]);s.frame();
 assert.equal(s.shots()[0].penetrations,s.spec(ricochet).penetrations+1);
 assert.equal(s.synergyPartners(ricochet).length,2);
 s.render();
 s.setup([m],[ricochet]);assert.equal(s.synergyPartners(ricochet).length,0);
});
check('Anomaly opens from a fresh save, has a valid route and completes all ten waves independently',()=>{
 const s=game(),prior=s.campaignSave();
 assert(s.loadAnomaly());s.setEventPlan([]);assert.equal(s.data().mode,'anomaly');assert.equal(s.exploration(),100);
 assert.equal(s.data().jumpPairs.length,0);assert(s.free().length>80);
 assert(s.path().every((p,i)=>Number.isFinite(p.dist)&&p.x>=0&&p.x<=1120&&p.y>=0&&p.y<=675&&(!i||p.dist>s.path()[i-1].dist)));
 s.setSpeed(4);let arrivals=0;
 for(let w=1;w<=s.anomalySpec().waves.length;w++){
  s.launch(w);let frame=0,seenBoss=false;
  while(s.data().playing&&frame++<500){
   seenBoss||=s.monsters().some(m=>m.adaptive);
   s.killAll();s.frame();
  }
  assert(!s.data().playing);assert.equal(s.data().titanEncounter,'idle');assert.equal(seenBoss,w===s.anomalySpec().waves.length);
  arrivals+=s.data().waveSpawned;assert.equal(s.storm(),null);
 }
 assert.equal(arrivals,366);assert.equal(s.title(),'ANOMALY CONTAINED');
 assert.equal(s.anomalyBest().lives,20);assert.equal(s.campaignSave(),prior);
 s.loadOrbital();assert.equal(s.storm(),null);
});
check('Electromagnetic storm moves on game time, slows covered recharge and E-Link, and pauses',()=>{
 const s=game();s.loadAnomaly();s.launch();assert.equal(s.storm(),null);
 s.launch(2); // A running wave cannot be replaced.
 assert.equal(s.storm(),null);
 s.loadAnomaly();s.setEventPlan([]);s.launch(2);s.suppressSpawns();s.setSpeed(1);
 const old=s.storm();s.frame();assert.notEqual(s.storm().x,old.x);
 s.pause(true);const frozen=s.storm();s.frame();assert.equal(s.storm(),frozen);s.pause(false);
 const rapid=s.tower(1,{type:'rapid',x:4,y:4,cool:10});
 const link=s.tower(1,{type:'elink',x:4,y:4,end:{x:8,y:4}});
 const center=s.center(rapid),other=s.center(link.end);
 // Put the sweep over the tower in the real frame loop.
 s.setElapsed((center.x+156)/(1120+312)/2/.052-.05);
 s.setup([], [rapid]);s.frame();
 assert.equal(s.stormRate(rapid),.55);assert(Math.abs(rapid.cool-(10-.05*.55))<1e-8);
 s.setStorm({...center,radius:20});assert.equal(s.stormRate(rapid),.55);assert.equal(s.stormRate(link),.55);
 s.setStorm({...other,radius:20});assert.equal(s.stormRate(rapid),1);assert.equal(s.stormRate(link),.55);
 const m=s.enemy(1,0,{route:{way:[{...center,dist:0},{x:center.x+1000,y:center.y,dist:1000}],jumps:[]}});
 s.setup([m],[link]);const base=s.spec(link).damage;s.elinks(1);
 assert(Math.abs(m.hp-(100-.55*base))<1e-8);
 s.setStorm(null);s.elinks(1);assert(Math.abs(m.hp-(100-1.55*base))<1e-8);
 s.render();
});
check('Spectrum adapts to the dominant actual HP damage source every five seconds, without stacking',()=>{
 const s=game();s.loadAnomaly();
 const boss=s.anomalyEnemy(10,s.anomalyWave(10).sequence.length);
 assert(boss.adaptive&&boss.miniBoss);boss.hp=boss.maxHp=1000;
 assert.equal(s.directDamage(boss,30,'rapid'),30);assert.equal(s.directDamage(boss,10,'elink'),10);
 s.advanceAdaptiveBoss(boss,4.9);assert.equal(boss.adaptive.resistance,null);
 s.advanceAdaptiveBoss(boss,.1);assert.equal(boss.adaptive.resistance,'rapid');
 assert.equal(s.directDamage(boss,30,'rapid'),18);assert.equal(s.directDamage(boss,30,'elink'),30);
 s.advanceAdaptiveBoss(boss,5);assert.equal(boss.adaptive.resistance,'elink');
 assert.equal(s.directDamage(boss,10,'rapid'),10);assert.equal(s.directDamage(boss,10,'elink'),6);
 const before=boss.hp;
 assert(s.hitSegment({m:boss,kind:'heart',x:0,y:0},10,false,'boom'));
 assert.equal(boss.hp,before-24);
 assert.equal(boss.adaptive.damage.boom,24);
 s.advanceAdaptiveBoss(boss,5);assert.equal(boss.adaptive.resistance,'boom');
 s.advanceAdaptiveBoss(boss,5);assert.equal(boss.adaptive.resistance,null);
 const plain=s.enemy(1);assert.equal(s.directDamage(plain,10,'elink'),10);
 s.setup([boss],[]);s.render();
});
check('Random events cycle through a shuffled pool without consecutive repeats and activate on their own waves',()=>{
 const s=game();s.loadAnomaly();
 assert.equal(s.eventPlan().length,10);assert.equal(s.eventPlan()[0],null);
 assert.equal(new Set(s.eventPlan().slice(1,6)).size,5);
 assert.notDeepEqual(s.planAnomalyEvents(()=>0),s.planAnomalyEvents(()=>.999));
 for(const type of ['beacons','crystals','volcanic','reverse','double']){
  s.loadAnomaly();s.setEventPlan([null,type]);s.launch(2);
  assert.equal(s.event(),type);assert.equal(s.structures().length,type==='beacons'||type==='crystals'?2:0);
  assert.equal(!!s.secondStorm(),type==='double');
  s.render();s.loadFree(1);assert.equal(s.event(),null);assert.equal(s.structures().length,0);
 }
});
check('Shield network grants normal auras; crystals reward exactly once and release the cell',()=>{
 const s=game();s.loadAnomaly();s.setEventPlan([null,'beacons']);s.launch(2);
 const [a,b]=s.structures();
 assert.notEqual(a.key,b.key);assert(s.occupied(a.x,a.y)&&s.occupied(b.x,b.y));
 s.toggleOrbitalBeaconFocus(a);s.toggleOrbitalBeaconFocus(b);
 assert(!a.focused&&b.focused);
 const m=s.enemy(1,0,{route:{way:[{...a.center,dist:0},{x:a.center.x+1000,y:a.center.y,dist:1000}],jumps:[]}});
 s.setup([m],[]);s.advanceOrbitalBeacon();assert.equal(m.beaconUntil,s.clock()+5);
 s.damageOrbitalBeacon(a,a.hp);assert.equal(s.structures().length,1);assert(!s.occupied(a.x,a.y));
 s.loadAnomaly();s.setEventPlan([null,'crystals']);s.launch(2);
 const crystal=s.structures()[0],before=s.budget();
 s.damageOrbitalBeacon(crystal,crystal.hp);assert.equal(s.budget(),before+85);
 assert(!s.damageOrbitalBeacon(crystal,1));assert.equal(s.budget(),before+85);
 assert(!s.occupied(crystal.x,crystal.y));
});
check('Volcanic rocks spawn, disable nearby attacks for three seconds and do not leak core lives',()=>{
 const s=game();s.loadAnomaly();s.setEventPlan([null,'volcanic']);s.launch(2);s.setSpeed(4);
 for(let i=0;i<12;i++)s.frame();
 const rock=s.monsters().find(m=>m.volcanic);assert(rock);
 s.suppressSpawns();const center=s.point(rock);
 const near=s.free().map(cell=>({...cell,p:s.center(cell)})).sort((a,b)=>Math.hypot(a.p.x-center.x,a.p.y-center.y)-Math.hypot(b.p.x-center.x,b.p.y-center.y))[0];
 assert(Math.hypot(near.p.x-center.x,near.p.y-center.y)<1.7*57);
 const tower=s.tower(1,{...near,type:'rapid',cool:0});s.setup([rock],[tower]);rock.hp=0;s.frame();
 assert.equal(s.stormRate(tower),0);
 const expires=tower.heatUntil;assert(Math.abs(expires-(s.clock()+3))<1e-8);
 const cool=tower.cool;s.frame();assert.equal(tower.cool,cool);assert.equal(s.shots().length,0);
 s.setClock(expires);assert(s.stormRate(tower)>0);
 assert.equal(s.state().lives,20);
});
check('Reverse flow retreats regular enemies only, freezes at entry and resumes after five seconds',()=>{
 const s=game();s.loadAnomaly();s.setEventPlan([null,'reverse']);s.launch(2);s.suppressSpawns();s.setSpeed(1);
 const m=s.anomalyEnemy(2,0),boss=s.anomalyEnemy(10,s.anomalyWave(10).sequence.length);
 m.progress=200;boss.progress=200;s.setup([m,boss],[]);
 s.setElapsed(9);s.frame();assert(m.progress<200);assert(boss.progress>200);
 m.progress=1;s.frame();assert.equal(m.progress,0);
 s.setElapsed(13);s.frame();assert(m.progress>0);
});
check('Double storm covers mirrored fields without stacking their effect',()=>{
 const s=game();s.loadAnomaly();s.setEventPlan([null,'double']);s.launch(2);s.suppressSpawns();s.setSpeed(1);
 s.setElapsed((.25-.17)/.052-.05);s.frame();
 const a=s.storm(),b=s.secondStorm();assert(Math.abs(a.x+b.x-1120)<1e-8);assert(Math.abs(a.y+b.y-675)<1e-8);
 const tower=s.tower(1,{type:'rapid',x:(b.x-104)/57-.5,y:(b.y-74)/57-.5});
 assert.equal(s.stormRate(tower),.55);
 const paused=s.secondStorm();s.pause(true);s.frame();assert.equal(s.secondStorm(),paused);
});
check('All five Anomaly stages unlock progressively and complete their authored waves with separate records',()=>{
 const s=game();assert(!s.loadAnomaly(2));assert(!s.loadAnomaly(6));
 for(let stage=1;stage<=5;stage++){
  assert(s.loadAnomaly(stage));
  assert.equal(s.anomalySpec().waves.length,[10,11,12,14,15][stage-1]);
  for(const plan of [s.eventPlan(),s.planAnomalyEvents(()=>0),s.planAnomalyEvents(()=>.999)]){
   assert.equal(plan.length,s.anomalySpec().waves.length);assert.equal(plan[0],null);
   for(let i=1;i<plan.length;i+=5){const cycle=plan.slice(i,i+5);assert.equal(new Set(cycle).size,cycle.length)}
   for(let i=1;i<plan.length;i++){assert(plan[i]);assert.notEqual(plan[i],plan[i-1])}
  }
  assert.equal(s.anomalySpec().waves.filter(w=>w.boss).length,stage===1||stage===5?1:0);
  assert.equal(!!s.anomalySpec().waves.at(-1).boss,stage===1||stage===5);
  s.setEventPlan([]);s.setSpeed(4);
  assert(s.free().length>=65);
  const routes=s.anomalyRoutes();
  assert.equal(routes.length,stage===5?8:1);
  for(const {way} of routes){
   assert(way.every((p,i)=>p.x>=0&&p.x<=1120&&p.y>=0&&p.y<=675&&(!i||p.dist>way[i-1].dist)));
  }
  for(let w=1;w<=s.anomalySpec().waves.length;w++){
   s.launch(w);let frames=0;
   while(s.data().playing&&frames++<800){s.killAll();s.frame()}
   assert(!s.data().playing,'stage '+stage+' wave '+w);
   assert.equal(s.rocksReleased(),s.anomalyWave(w).rocks||0);
  }
  assert.equal(s.anomalyBest(stage).lives,20);assert.equal(s.title(),'ANOMALY CONTAINED');
  assert.equal(s.state().kills,[366, 525, 884, 911, 1364][stage-1]);
 }
 assert(!s.canPlayAnomaly(6));
});
check('Genesis regenerator heals and restores one armor arc every three seconds, but excludes bosses',()=>{
 const s=game();s.loadAnomaly(1);s.setEventPlan([]);s.launch(10);s.setSpeed(4);
 for(let i=0;s.data().playing&&i<500;i++){s.killAll();s.frame()}
 assert(s.loadAnomaly(2));s.setEventPlan([]);s.launch(1);
 const beacon=s.structures().find(x=>x.type==='regen');assert(beacon);
 const c=beacon.center,route={way:[{...c,dist:0},{x:c.x+1000,y:c.y,dist:1000}],jumps:[]};
 const m=s.enemy(1,0,{hp:50,plates:[false,false,true,true,true,true],armor:4,route});
 const boss=s.enemy(2,0,{hp:50,miniBoss:true,route});
 s.setup([m,boss],[]);s.advanceOrbitalBeacon(2);assert.equal(m.hp,60);assert.equal(m.armor,4);
 s.advanceOrbitalBeacon(1);assert.equal(m.hp,65);assert.equal(m.armor,5);assert.equal(boss.hp,50);
 assert.equal(m.beaconUntil,undefined);
 s.damageOrbitalBeacon(beacon,beacon.hp);s.advanceOrbitalBeacon(4);assert.equal(m.hp,65);
});
check('Hive carriers release their armored cargo once, including remaining units on destruction',()=>{
 const s=game();s.loadAnomaly(1);
 const carrier=s.enemy(1,0,{carrier:{capacity:3,released:0}});
 const total=s.path().at(-1).dist;
 carrier.progress=total*.26;let children=s.carrierChildren(carrier);
 assert.equal(children.length,1);assert.equal(children[0].offspring,true);
 assert(children[0].plates.every(Boolean));assert.equal(s.carrierChildren(carrier).length,0);
 carrier.hp=0;children=s.carrierChildren(carrier,true);assert.equal(children.length,2);
 assert.equal(s.carrierChildren(carrier,true).length,0);
});
check('Singularity contains eight valid equal-length combinations and three independent crossing decisions',()=>{
 const s=game();
 for(let stage=1;stage<5;stage++){assert(s.loadAnomaly(stage));s.setEventPlan([]);s.launch(s.anomalySpec().waves.length);s.setSpeed(4);for(let i=0;s.data().playing&&i<800;i++){s.killAll();s.frame()}}
 assert(s.loadAnomaly(5));s.setEventPlan([]);s.launch(1);s.suppressSpawns();s.setSpeed(1);
 const routes=s.anomalyRoutes(),gates=s.anomalyJunctions();
 assert.equal(routes.length,8);assert.equal(gates.length,3);
 assert.deepEqual(Array.from(gates,j=>j.period),[6,8,10]);
 assert.equal(new Set(routes.map(r=>r.way.map(p=>Math.round(p.y)).join(','))).size,8);
 const length=routes[0].way.at(-1).dist;
 for(const route of routes){
  assert(Math.abs(route.way.at(-1).dist-length)<1e-7);
  assert.deepEqual([route.way.at(-1).x,route.way.at(-1).y],[1112,337.5]);
  for(const gate of gates){
   const fork=s.pathPoint(gate.fork,route.way);assert(Math.hypot(fork.x-gate.point.x,fork.y-gate.point.y)<1e-7);
   const option=(route.mask>>gate.index)&1,mid=s.pathPoint((gate.fork+gate.merge)/2,route.way);
   assert(option?mid.y<337.5:mid.y>337.5);
  }
 }
 // All routes are physically reserved, with plentiful construction still available.
 assert(s.free().length>=65);
 for(const gate of gates)for(const branch of gate.branches)for(const cell of s.free()){
  const c=s.center(cell);assert(branch.every(p=>Math.hypot(p.x-c.x,p.y-c.y)>=57*.61-1e-7));
 }
 // Same gate, different arrival clocks. Actual game loop chooses on crossing.
 const first=s.anomalyEnemy(1,0),second=s.anomalyEnemy(1,1),fork=gates[0].fork;
 first.progress=fork-1;second.progress=fork-100;s.setup([first,second],[]);
 s.setElapsed(1);s.frame();assert.equal(first.route,routes[0]);assert.equal(first.anomalyVisited,1);
 second.progress=fork-1;s.setElapsed(7);s.frame();assert.equal(second.route,routes[1]);assert.equal(second.anomalyVisited,1);
 const before=s.point(second);s.setElapsed(1);s.frame();assert.equal(second.route,routes[1]);assert(Math.hypot(s.point(second).x-before.x,s.point(second).y-before.y)<20);
 // Select a different branch at gate 2; preserve the established first choice.
 second.progress=gates[1].fork-1;s.setElapsed(6);s.frame();assert.equal(second.anomalyVisited,3);assert.equal(second.route,routes[3]);
 // Gate 3 has separate timing. Backtracking does not rewrite a committed choice.
 second.progress=gates[2].fork-1;s.setElapsed(5);s.frame();assert.equal(second.anomalyVisited,7);assert.equal(second.route,routes[7]);
 second.progress=gates[1].fork-1;s.setElapsed(0);s.frame();assert.equal(second.route,routes[7]);
 // A boosted / fast movement crossing multiple switches commits each one.
 const fast=s.anomalyEnemy(1,2);fast.progress=gates[2].fork+1;s.setElapsed(7);s.chooseAnomalyBranch(fast,0,1);assert.equal(fast.anomalyVisited,7);assert(fast.route);
 // At the exact switching boundary choose the state at the crossing, not frame end.
 const boundary=s.anomalyEnemy(1,3);boundary.progress=gates[0].fork+9;s.setElapsed(6.1);s.chooseAnomalyBranch(boundary,gates[0].fork-1,.2);assert.equal(boundary.anomalyBranch,0);
 // Carrier offspring preserve already visited switches and continue on the inherited path.
 const carrier=s.anomalyEnemy(2,0);carrier.carrier={capacity:3,released:0};carrier.route=routes[7];carrier.anomalyBranch=7;carrier.anomalyVisited=7;carrier.progress=length*.9;
 const children=s.carrierChildren(carrier,true);assert.equal(children.length,3);assert(children.every(m=>m.route===routes[7]&&m.anomalyVisited===7));
 s.render();
 // Volcanic asteroids follow the very same crossing rule in the actual frame loop.
 const rock=s.enemy(100,fork-1,{asteroid:true,volcanic:true,moveSpeed:1.5});
 s.setup([rock],[]);s.setElapsed(7);s.frame();assert.equal(rock.route,routes[1]);assert.equal(rock.anomalyVisited,1);
 rock.progress=gates[1].fork-1;s.setElapsed(6);s.frame();assert.equal(rock.route,routes[3]);assert.equal(rock.anomalyVisited,3);
 const time=s.anomalySwitchState(gates[1]).remaining;s.setPaused(true);for(let i=0;i<20;i++)s.frame();assert.equal(s.anomalySwitchState(gates[1]).remaining,time);s.setPaused(false);
 // Reset and non-Anomaly stages do not retain old gate state.
 s.loadAnomaly(1);assert.equal(s.anomalyJunctions().length,0);assert.equal(s.anomalyRoutes().length,1);
});
console.log(checks+' Free Play checks passed');



