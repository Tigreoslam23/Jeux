const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const code=source.slice(source.indexOf('function titleVisible()'),source.indexOf('function mountCampaignControls()'));
const close=source.slice(source.indexOf('function closeCampaignMap()'),source.indexOf('function titleVisible()'));
function fixture(){
 const nodes=new Map(),events={},frames=[],audio=[],calls=[];let answer=true;
 const document={activeElement:null,createElement:tag=>node(tag),getElementById:id=>nodes.get(id),addEventListener:(k,fn)=>events[k]=fn};
 function node(tag,id){const n={tagName:tag.toUpperCase(),id,hidden:false,inert:false,open:false,children:[],textContent:'',attrs:{},setAttribute(k,v){this.attrs[k]=v},append(child){this.children.push(child);if(child.id)nodes.set(child.id,child)},prepend(child){this.append(child)},getClientRects(){return this.hidden?[]:[{}]},focus(){document.activeElement=this},click(){this.onclick?.()},querySelector(){return null}};Object.defineProperty(n,'innerHTML',{set(html){for(const match of html.matchAll(/<button id="([^"]+)"[^>]*>/g)){const el=node('button',match[1]);el.hidden=match[0].includes(' hidden');nodes.set(el.id,el);n.children.push(el)}}});return n}
 document.body=node('body');for(const id of ['campaignMap','arc917Settings','pause','arcAppOpen'])nodes.set(id,node('div',id));nodes.get('campaignMap').hidden=true;
 const window={arcAudio:{pause:v=>audio.push(v)},arcAppState:()=>({busy:true}),confirm:()=>answer};
 const prelude=`const $=id=>document.getElementById(id);let paused=false,playing=false,autoWaveCountdown=-1,firstWaveStarted=false,campaignMenuWasPaused=false,titlePauseBefore=false,titleReturnFocus=null,titleAudioPaused=false;const isStageCampaign=()=>true;
 function visibleCampaignButtons(screen){return screen.children.filter(x=>!x.hidden)}
 function openCampaignMap(){campaignMenuWasPaused=paused;if(playing)paused=true;$('campaignMap').hidden=false;$('arcTitleScreen').inert=true;calls.push('campaign')}
 function openFreeMaps(){calls.push('free')}
 function startClassicChallenge(){calls.push('challenge');dismissTitleScreen(false);paused=false}
 `;
 const tail=`return {mountTitleScreen,showTitleScreen,dismissTitleScreen,closeCampaignMap,titleVisible,state:()=>({paused,playing}),setState:(p,q,count=-1)=>{playing=p;paused=q;autoWaveCountdown=count;firstWaveStarted=p}};`;
 const api=new Function('document','window','requestAnimationFrame','URLSearchParams','location','calls',prelude+close+code+tail)(document,window,f=>frames.push(f),URLSearchParams,{search:''},calls);
 const options=node('div');api.mountTitleScreen(options);
 const flush=()=>{while(frames.length)frames.shift()()};
 return {api,nodes,document,audio,calls,events,flush,confirm:v=>answer=v};
}
const f=fixture(),n=id=>f.nodes.get(id);f.flush();
assert(f.api.titleVisible());assert(n('arcTitleResume').hidden);assert.equal(f.document.activeElement.id,'arcTitleCampaign');assert(f.api.state().paused);
n('arcTitleCampaign').click();assert(!n('campaignMap').hidden);assert(n('arcTitleScreen').inert);
f.api.closeCampaignMap();f.flush();assert(f.api.titleVisible());assert(!n('arcTitleScreen').inert);
n('arcTitleFree').click();assert.deepEqual(f.calls,['campaign','campaign','free']);f.api.closeCampaignMap();f.flush();
f.confirm(false);n('arcTitleChallenge').click();assert(f.api.titleVisible());
f.confirm(true);n('arcTitleChallenge').click();assert(!f.api.titleVisible());assert.equal(f.calls.at(-1),'challenge');
f.api.setState(true,false);n('arcTitleOpen').click();f.flush();assert(!n('arcTitleResume').hidden);assert(f.api.state().paused);assert.equal(f.audio.at(-1),true);
n('arcTitleResume').click();assert(!f.api.state().paused);assert.equal(f.audio.at(-1),false);
f.api.setState(true,true);f.api.showTitleScreen(false);f.api.dismissTitleScreen();assert(f.api.state().paused);assert.equal(f.audio.at(-1),true);
f.api.setState(false,false,2);f.api.showTitleScreen(false);assert(f.api.state().paused);assert.equal(f.audio.at(-1),true);f.api.dismissTitleScreen();assert(!f.api.state().paused);
assert(source.includes('function build(){dismissTitleScreen(false);'));assert(source.includes('mountTitleScreen(options);'));
console.log('PASS title screen: startup, campaign and Free Ride navigation, confirmation, resume, existing pause and countdown');
