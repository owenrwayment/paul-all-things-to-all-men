'use strict';
const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d'),atlas=document.createElement('canvas'),ac=atlas.getContext('2d');
atlas.width=96;atlas.height=128;
ctx.imageSmoothingEnabled=false;ac.imageSmoothingEnabled=true;ac.imageSmoothingQuality='high';
const $=s=>document.querySelector(s),C=Chapter,SAVE='paul-chapter1-exploration-v1';
let state=C.initial();try{state=C.restored(JSON.parse(localStorage.getItem(SAVE)));}catch{}
const player={x:state.x,y:state.y,dir:0};
const keys=new Set();let ready=false,mainReady=false,npcReady=false,index=-1,lines=[],onEnd=null,walking=false,clock=0,walkDistance=0,arrivalPending=false;
let follower=state.escort?{x:player.x,y:player.y+12,dir:0}:null,trail=[];
const npcAtlas=document.createElement('canvas');npcAtlas.width=96;npcAtlas.height=96;
const backgrounds={};
const inhabitants=Object.fromEntries(Object.entries(C.rooms).map(([id,r])=>[id,r.npcs.map(n=>({...n,dir:0,pause:1+Math.random()*3,target:null}))]));
function facingDirection(dx,dy){return Math.abs(dy)>=Math.abs(dx)?(dy<0?3:0):(dx<0?1:2);}
function residents(){if(JerusalemReturn.active(state))return JerusalemReturn.residents().concat(RomanCast.posts[state.room]||[]);if(state.room===Journey.house)return JudasHouse.residents();if(state.room===Journey.road)return typeof roadCompanions==='function'?roadCompanions():[];if(state.room==='council'&&!C.allDone(state))return [];let list=inhabitants[state.room].filter(n=>n.id!=='listener'||(!state.escort&&!state.listener));if(state.listener&&state.room==='gathering')list=[...list,{id:'welcomed',name:'Listener',x:132,y:92,row:0}];return typeof storyResidents==='function'?storyResidents(list):list;}
function terrainBlocked(x,y){if(MissionFive.active(state))return MissionFive.blocked(x,y);if(Tarsus.active(state))return Tarsus.blocked(x,y);if(state.room===Journey.arabia)return x<20||x>345||y<112||y>157;if(state.room===Journey.house||state.room===Journey.synagogue)return x<16||x>304||y<60||y>166||C.rooms[state.room].obstacles.some(r=>x+5>r.x&&x-5<r.x+r.w&&y>r.y&&y-5<r.y+r.h);if(state.room===Journey.city)return Damascus.blocked(x,y);if(state.room===Journey.road)return x<16||x>(state.stage==='road-rest'?580:470)||y<85||y>165||(x>392&&(y<122||y>147));if(storyActive()&&!JerusalemReturn.active(state)&&(x<13||x>307||y<55||y>169))return true;return [...C.boundaries(state.room),...C.rooms[state.room].obstacles].some(r=>x+5>r.x&&x-5<r.x+r.w&&y>r.y&&y-5<r.y+r.h);}
function blocked(x,y){return terrainBlocked(x,y)||residents().some(n=>Math.hypot(x-n.x,(y-n.y)*1.3)<10);}
function nearest(){return residents().filter(n=>!n.silent).map(n=>({...n,type:'npc',d:Math.hypot(player.x-n.x,player.y-n.y)})).filter(n=>n.d<29).sort((a,b)=>a.d-b.d)[0];}
function save(){if(MissionFive.active(state)&&typeof journeyMemory!=='undefined'){journeyMemory.missionFive={...state,x:player.x,y:player.y};storeJourney();}if(typeof JudasHouse!=='undefined'&&JudasHouse.motion)return;if(typeof location!=='undefined'&&location.search.includes('catalog=1'))return;state.x=player.x;state.y=player.y;try{localStorage.setItem(SAVE,JSON.stringify(state));$('#save-status').textContent='Checkpoint saved on this device';}catch{$('#save-status').textContent='Saving unavailable — keep this tab open';}}
function updateUI(){
 $('#objective').textContent=state.room==='council'&&!C.allDone(state)?'The chamber is quiet. Return through the doorway to the people in the city.':C.objective(state);$('#location').textContent=C.rooms[state.room].name;
 for(const [key,text] of [['merchant','Market · Hear the merchant’s questions'],['listener','Water courtyard · Welcome the listener'],['discussion','Discussion court · Bear witness']]){$('#quest-'+key).textContent=(state[key]?'✓ ':state.escort&&key==='listener'?'→ ':'○ ')+text;}
 $('#escort-status').textContent=state.escort?'The listener is following your route.':state.listener?'The listener is safely at the gathering courtyard.':'';
 $('#chapter-result').hidden=!state.finished;
 if(typeof storyUpdate==='function')storyUpdate();
 if(typeof journeyUI==='function')journeyUI();
 document.querySelectorAll('[data-room]').forEach(el=>el.classList.toggle('current',el.dataset.room===state.room));
}
function closeDialogue(){arrivalPending=false;index=-1;onEnd=null;$('#dialogue').hidden=true;$('#choices').hidden=true;keys.clear();canvas.focus();}
function startDialogue(script,callback){lines=script;index=0;onEnd=callback||null;keys.clear();$('#choices').hidden=true;showLine();}
function showLine(){$('#read-passage').hidden=!/^testimony-[1-5]$/.test(state.stage);showDialogueSource(lines[index][2]);drawPortrait(lines[index][0]);$('#dialogue').hidden=false;$('#speaker').textContent=lines[index][0];$('#line').textContent=lines[index][1];$('#counter').textContent=`${index+1} / ${lines.length}`;$('#next').hidden=false;$('#next').focus({preventScroll:true});requestAnimationFrame(()=>{if(index>=0)$('#dialogue').scrollIntoView({block:'nearest'});});}
function advance(){if(index<0||!$('#choices').hidden)return;index++;if(index>=lines.length){const callback=onEnd;closeDialogue();if(callback)callback();updateUI();save();}else showLine();}
function discussionChoice(){showDialogueSource(null);drawPortrait('QUESTIONER');index=0;$('#dialogue').hidden=false;$('#speaker').textContent='CONTINUE THE CONVERSATION';$('#counter').textContent='';$('#line').textContent='Hear more about the promises, or let the discussion end.';$('#next').hidden=true;$('#choices').hidden=false;$('#history').focus();}
function finishDiscussion(){state=C.complete(state,'discussion');updateUI();save();}
function interact(){
 if(!ready||!$('#restart-confirm').hidden||$('#story-intro').open||modalOpen())return;if(index>=0){advance();return;}
 if(MissionFive.active(state)){MissionFive.interact();return;}if(Tarsus.active(state)){Tarsus.interact();return;}if(storyInteract())return;
 const t=nearest();if(!t)return;
 if(t.type==='exit'){travel(t.id,t.to);return;}
 if(CouncilCast.dialogue[t.id]){startDialogue(CouncilCast.dialogue[t.id]);return;}
 if(t.id==='merchant')startDialogue(C.dialogues.merchant,()=>{state=C.complete(state,'merchant');});
 else if(t.id==='listener')startDialogue(C.dialogues.listener,()=>{state.escort=true;follower={x:t.x,y:t.y,dir:0};trail=[{x:player.x,y:player.y}];});
 else if(t.id==='opponent')startDialogue(C.dialogues.opponent,discussionChoice);
 else if(t.id==='bystander')startDialogue([['BYSTANDER','We have been discussing what Stephen teaches. Speak with the man in the rust-colored mantle.']]);
 else if(t.id==='neighbor')startDialogue([['NEIGHBOR','The market is up the narrow lane. The water courtyard lies to the east.']]);
 else if(t.id==='welcomed')startDialogue([['LISTENER','Thank you for showing me this place. I am glad I came to listen.']]);
 else if(t.id==='disciple'){
   if(C.allDone(state)&&!state.finished)startDialogue(C.dialogues.finish,()=>{state=Story.unlock(state);confrontationTime=0;approaching=false;opponents=[];});
   else if(state.finished)startDialogue([['FELLOW DISCIPLE','You are welcome to stay. Stay near the gathering place.']]);
   else if(state.escort&&escortArrived())startDialogue(C.dialogues.arrival,()=>{state=C.complete(state,'listener');follower=null;trail=[];});
   else if(state.escort)startDialogue([['FELLOW DISCIPLE','Wait for the listener to reach us.']]);
   else startDialogue(C.dialogues.intro);
 }
}
function travel(dir,to){const returning=JerusalemReturn.active(state);if(storyActive()&&!returning)return;const opposite={north:'south',south:'north',east:'west',west:'east'}[dir];state.room=to;if(returning)JerusalemReturn.enteredRoom(state);const e=C.exitFor(to,opposite);player.x=e.x;player.y=e.y;player.dir=to==='exterior'?0:{north:0,south:3,east:1,west:2}[opposite];if(follower){follower.x=player.x;follower.y=player.y;trail=[];}updateUI();save();canvas.focus();}
function reset(){finaleTime=0;finaleShown=null;confrontationTime=0;approaching=false;opponents=[];state=C.initial();player.x=state.x;player.y=state.y;player.dir=0;walkDistance=0;follower=null;trail=[];arrivalPending=false;closeDialogue();$('#restart-confirm').hidden=true;updateUI();save();showStoryIntro();}
$('#restart').onclick=()=>{$('#story-pause').close();$('#restart-confirm').hidden=false;keys.clear();$('#cancel-reset').focus();};$('#confirm-reset').onclick=reset;$('#cancel-reset').onclick=()=>{$('#restart-confirm').hidden=true;canvas.focus();};
$('#talk').onclick=interact;$('#next').onclick=e=>{e.stopPropagation();advance();};$('#dialogue').onclick=e=>{if(!e.target.closest('button,a'))advance();};
$('#history').onclick=e=>{e.stopPropagation();closeDialogue();startDialogue(C.dialogues.history,finishDiscussion);};$('#end-discussion').onclick=e=>{e.stopPropagation();closeDialogue();finishDiscussion();};
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if($('#story-intro').open||modalOpen()||e.target.closest('a'))return;if(k==='escape'){e.preventDefault();if(!$('#restart-confirm').hidden){$('#restart-confirm').hidden=true;canvas.focus();}else pauseStory();return;}if(e.target.closest('summary')||e.target.closest('#restart')||e.target.closest('#export')||e.target.closest('#choices')||e.target.closest('#restart-confirm')||e.target.closest('button:not(#next):not(#talk)'))return;if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','e','enter',' '].includes(k)){e.preventDefault();if(['e','enter',' '].includes(k)){if(!e.repeat)interact();}else keys.add(k);}});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>keys.clear());window.addEventListener('pagehide',save);
for(const b of document.querySelectorAll('[data-dir]')){const key={up:'w',down:'s',left:'a',right:'d'}[b.dataset.dir];b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(key);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(key);}
canvas.onclick=()=>{canvas.focus();if(nearest()||storyActive())interact();};
function wander(dt){
 if(storyActive()&&!JerusalemReturn.active(state))return;
 const crowd=residents();
 for(const n of crowd){
  if(!n.wander)continue;
  n.moving=false;if(Math.hypot(player.x-n.x,player.y-n.y)<38||follower&&Math.hypot(follower.x-n.x,follower.y-n.y)<28)continue;
  if(n.pause>0){n.pause-=dt;continue;}
  const b=n.wander;if(!n.target){
   for(let attempt=0;attempt<24;attempt++){
    const t={x:b.x+Math.random()*b.w,y:b.y+Math.random()*b.h},distance=Math.hypot(t.x-n.x,t.y-n.y);
    if(distance<24)continue;
    let clear=true;const steps=Math.ceil(distance/3);
    for(let i=1;i<=steps;i++)if(terrainBlocked(n.x+(t.x-n.x)*i/steps,n.y+(t.y-n.y)*i/steps)){clear=false;break;}
    if(clear&&!crowd.some(o=>o!==n&&Math.hypot(t.x-o.x,t.y-o.y)<20)){n.target=t;break;}
   }
   if(!n.target){n.pause=1;continue;}
  }
  const dx=n.target.x-n.x,dy=n.target.y-n.y,d=Math.hypot(dx,dy);
  if(d<1){n.target=null;n.pause=2+Math.random()*4;continue;}
  const step=Math.min(d,(n.pace||39)*dt),x=n.x+dx/d*step,y=n.y+dy/d*step;
  if(terrainBlocked(x,y)||crowd.some(o=>o!==n&&Math.hypot(x-o.x,y-o.y)<15)){n.target=null;n.pause=2;continue;}
  n.distance=(n.distance||0)+step;n.moving=true;n.x=x;n.y=y;n.dir=facingDirection(dx,dy);
 }
}
function crossing(){if(storyActive()&&!JerusalemReturn.active(state))return;
 if(state.room==='exterior'){
  const room=C.rooms.exterior;
  if(Math.abs(player.x-room.gate.x)<12 && Math.abs(player.y-room.gate.y)<3)travel('west',room.links.west);
  return;
 }
 for(const [dir,to] of Object.entries(C.rooms[state.room].links)){const e=C.exitFor(state.room,dir),aligned=Math.abs((dir==='east'||dir==='west'?player.y-e.y:player.x-e.x))<17;if(aligned&&({east:player.x>317,west:player.x<3,north:player.y<4,south:player.y>178}[dir])){travel(dir,to);return;}}}
function follow(dt){if(follower)follower.moving=false;if(!follower||index>=0)return;const last=trail[trail.length-1];if(!last||Math.hypot(player.x-last.x,player.y-last.y)>=2)trail.push({x:player.x,y:player.y});if(trail.length<10)return;let budget=58*dt;while(trail.length>9&&budget>0){const t=trail[0],dx=t.x-follower.x,dy=t.y-follower.y,d=Math.hypot(dx,dy);follower.moving=true;follower.distance=(follower.distance||0)+Math.min(d,budget);follower.dir=facingDirection(dx,dy);if(d<=budget){follower.x=t.x;follower.y=t.y;trail.shift();budget-=d;}else{follower.x+=dx/d*budget;follower.y+=dy/d*budget;budget=0;}}}
function actor(source,row,dir,x,y){ctx.fillStyle='#6b654b55';ctx.fillRect(Math.round(x)-8,Math.round(y)-2,16,3);ctx.drawImage(source,dir*24,row*32,24,32,Math.round(x)-12,Math.round(y)-30,24,32);if(typeof SaulAtlas!=='undefined'&&source===SaulAtlas)drawPaulBlindfold(x,y,dir);}
function render(dt){if(MissionFive.active(state)){MissionFive.render(dt);return;}if(Tarsus.active(state)){Tarsus.render(dt);return;}if(JerusalemReturn.timeCard()){JerusalemReturn.renderTimeCard(dt);return;}if(state.room==='caesarea'&&['return-sailing','return-complete'].includes(state.stage)){Caesarea.render(dt);return;}if(state.room===Journey.escape){if(typeof SaulAtlas!=='undefined'&&SaulAtlas)ChapterTwoEnd.renderEscape(dt);return;}if(state.room===Journey.road&&typeof drawRoadSaul!=='function')return;if(typeof Finale!=='undefined'&&Finale.active(state)){if(typeof renderFinale==='function')renderFinale(dt);return;}clock+=dt;walking=false;if(ready&&state.room===Journey.house&&!modalOpen()&&index<0)JudasHouse.tick(dt);if(ready&&index<0&&$('#restart-confirm').hidden&&!$('#story-intro').open&&!modalOpen()){let dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);if(['road-guided','road-rest'].includes(state.stage)){dx=Math.max(0,dx);dy=0;}if(JudasHouse.motion||state.stage==="return-recognized"||state.stage==="return-messenger-out"){dx=0;dy=0;}if(dx||dy){const oldX=player.x,oldY=player.y;player.dir=facingDirection(dx,dy);const len=Math.hypot(dx,dy),speed=49*dt;let nx=player.x+dx/len*speed,ny=player.y+dy/len*speed;if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny;const moved=Math.hypot(player.x-oldX,player.y-oldY);walking=moved>.001;walkDistance+=moved;}crossing();follow(dt);wander(dt);storyTick(dt);
 const t=nearest();$('#hint').textContent=storyHint(t);
 if(state.escort&&state.room==='gathering'&&follower&&Math.hypot(player.x-108,player.y-103)<38&&Math.hypot(follower.x-108,follower.y-103)<55&&!arrivalPending){arrivalPending=true;startDialogue(C.dialogues.arrival,()=>{state=C.complete(state,'listener');follower=null;trail=[];arrivalPending=false;});}
}else $('#hint').textContent='';
const onRoad=state.room===Journey.road;const inCity=state.room===Journey.city;const camera=(onRoad||inCity)?Math.max(0,Math.min(inCity?Journey.cityWidth-320:200,Math.round(player.x-120))):0;const cameraY=inCity?Math.max(0,Math.min(Journey.cityHeight-180,Math.round(player.y-100))):0;if(!backgrounds[state.room])return;ctx.drawImage(backgrounds[state.room],-camera,-cameraY);if(!ready||((state.room===Journey.city||state.room===Journey.house)&&!Damascus.atlas))return;ctx.save();ctx.translate(-camera,-cameraY);
if(state.room==='caesarea')Caesarea.ship(ctx);
if(state.room==='bethesda')SceneryKit.poolRipples(ctx,clock);
const pose=walking?[1,0,2,0][Math.floor(walkDistance/5)%4]:0,actors=[{y:player.y,draw:()=>onRoad?drawRoadSaul(pose):actor((Journey.isPaul(state)||JerusalemReturn.active(state))?SaulAtlas:(state.room===Journey.city||state.room===Journey.house)?Damascus.atlas:atlas,pose,player.dir,player.x,player.y)}];
for(const n of residents()){const d=Math.hypot(player.x-n.x,player.y-n.y),dir=!onRoad&&d<40?facingDirection(player.x-n.x,player.y-n.y):(n.dir||0);actors.push({y:n.y,draw:()=>drawResident(n,dir)});}
if(follower)actors.push({y:follower.y,draw:()=>drawResident({...follower,row:0},follower.dir)});for(const prop of SceneryKit.props(state.room))actors.push({y:prop.y,draw:()=>prop.draw(ctx)});actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
const t=nearest();if(t&&t.type==='npc'&&index<0){rect(t.x-3,t.y-38,6,4,'#fff0bd');rect(t.x-1,t.y-34,2,2,'#fff0bd');}
if(state.room===Journey.house&&JudasHouse.motion?.kind==='healing'&&JudasHouse.motion.time>.6){rect(player.x+6,player.y-17,11,4,'#d5c4a0');rect(player.x+15,player.y-17,3,3,'#ad794b');}SceneryKit.overhead(ctx,state.room);ctx.restore();
 if(state.paulMission===5 && [Journey.house,Journey.city,Journey.synagogue].includes(state.room)){
   ctx.save();
   const intensity=JudasHouse.motion?.kind==='disciples-leave'?Math.min(1,JudasHouse.motion.time/1.2):1;
   ctx.globalAlpha=intensity;
   ctx.globalCompositeOperation='multiply';rect(0,0,320,180,'#7888b7');
   ctx.globalCompositeOperation='source-over';rect(0,0,320,180,'#20396042');
   ctx.restore();
 }
 if(state.stage==='road-light'){ctx.save();ctx.globalAlpha=Math.min(.55,.10+Math.max(0,clock-(roadLightAt??clock))*.28);rect(0,0,320,180,'#fff2c4');ctx.restore();}
}
function finishLoading(){if(!mainReady||!npcReady||!CouncilCast.idle||!CouncilCast.motion||typeof SaulAtlas==='undefined'||!SaulAtlas||!ExtraCast.town||!ExtraCast.seated)return;ready=true;$('#loading').hidden=true;$('#loading').style.display='none';if(blocked(player.x,player.y)){player.x=160;player.y=133;}updateUI();if(typeof updateMenu==='function')updateMenu();}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function hash(x,y){return ((x*73856093^y*19349663)>>>0)%100;}
function pot(x,y,color='#ab6036',s=1){rect(x-4*s,y-7*s,8*s,7*s,color);rect(x-3*s,y,6*s,2*s,'#70452e');rect(x-2*s,y-10*s,4*s,3*s,color);rect(x-3*s,y-11*s,6*s,2*s,'#5d4130');rect(x-3*s,y-6*s,2*s,4*s,'#dba465');}
function plant(x,y){pot(x,y,'#98764b',1.3);for(let i=0;i<15;i++){let dx=hash(i,3)%23-11,dy=hash(i,8)%18;rect(x+dx,y-16-dy,5,4,['#4f6241','#6d7c49','#889454'][i%3]);}rect(x-1,y-27,2,13,'#64593a');}
function crate(x,y,w=19,h=17){rect(x,y,w,h,'#68472d');rect(x+2,y+2,w-4,h-4,'#aa7c43');for(let i=4;i<w-2;i+=5)rect(x+i,y+2,1,h-4,'#755431');rect(x+1,y+3,w-2,2,'#c79755');rect(x+1,y+h-5,w-2,2,'#c79755');}
const background=document.createElement('canvas');background.width=320;background.height=180;
function drawBackground(){rect(0,0,320,180,'#ccb78b');for(let y=0;y<180;y+=16)for(let x=0;x<320;x+=16){rect(x+1+(y%32?0:1),y+1,14,14,['#decba2','#d7c299','#e1cea8','#d4be94'][hash(x,y)%4]);rect(x+3,y+2,9,1,'#e9d8b2');if(hash(x,y)>75)rect(x+11,y+10,2,2,'#bea77c');}
rect(0,43,320,9,'#aa956e');rect(0,0,320,43,'#d5ba85');for(let y=0;y<43;y+=10)for(let x=(y%20?-8:0);x<320;x+=24){rect(x+1,y+1,22,8,['#edd8a7','#dfc493','#e7cfa0'][hash(x,y)%3]);rect(x+2,y+1,19,1,'#f4e4bf');}
rect(171,15,24,30,'#574533');rect(174,18,18,27,'#795334');for(let x=177;x<192;x+=5)rect(x,18,1,27,'#493d30');rect(188,30,2,2,'#d2a354');rect(166,44,33,4,'#e6d2a7');rect(163,48,39,3,'#b9a17a');
for(const x of [18,113,233,289]){rect(x,12,13,19,'#aa8d60');rect(x+2,14,9,14,'#30474a');rect(x+6,14,1,14,'#b89c6c');rect(x,29,14,3,'#f0dcae');}
rect(8,51,5,122,'#b59b6c');rect(307,50,5,124,'#b59b6c');
rect(25,54,77,33,'#b29a71');rect(22,49,77,30,'#765232');rect(24,50,73,5,'#cf9a53');rect(25,57,69,21,'#a47740');for(let x=30;x<93;x+=10)rect(x,57,1,20,'#755232');
pot(34,56,'#ba783d');pot(48,56,'#577d7b');pot(63,56,'#b67944');pot(79,56,'#c58a4b');pot(89,57,'#496f71');
rect(18,35,85,4,'#5c492f');for(let i=0;i<6;i++){rect(19+i*14,19,14,18,i%2?'#b26943':'#bf7850');rect(19+i*14,36,14,6,i%2?'#9d573b':'#b66c46');}rect(17,18,3,55,'#674d31');rect(102,18,3,55,'#674d31');rect(20,19,82,2,'#d49b64');
crate(253,60,23,23);crate(279,65,24,19);pot(289,60,'#507b79',1.3);plant(28,151);plant(287,151);pot(47,151,'#b16a3b',1.3);crate(266,144,17,20);pot(251,37,'#ac693b');
rect(134,168,63,6,'#a78f66');rect(134,168,63,1,'#ead7ad');decorateMarket();background.getContext('2d').drawImage(canvas,0,0);}
const img=new Image();img.onload=()=>{try{const source=document.createElement('canvas');source.width=img.width;source.height=img.height;const sc=source.getContext('2d',{willReadFrequently:true});sc.drawImage(img,0,0);// Authored frame boundaries: the source has deliberately spaced rows.
const xs=[0,350,620,890,1254].map(v=>Math.round(v*img.width/1254));
const ys=[0,350,657,955,1254].map(v=>Math.round(v*img.height/1254));
const mainFrames=[];
for(let row=0;row<4;row++)for(let col=0;col<4;col++){
 const sx=xs[col],sy=ys[row],w=xs[col+1]-sx,h=ys[row+1]-sy;
 let minX=w,minY=h,maxX=0,maxY=0;
 const pixels=sc.getImageData(sx,sy,w,h).data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>160){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
 if(minX>maxX)throw Error('Empty sprite cell');
 mainFrames.push({row,col,x:sx+minX,y:sy+minY,w:maxX-minX+1,h:maxY-minY+1});
}
// One scale per identity, including every direction and stride. Wider stride
// silhouettes must not make Stephen's head and torso shrink between frames.
for(const frames of [mainFrames.slice(0,12),mainFrames.slice(12)]){
 const scale=Math.min(22/Math.max(...frames.map(b=>b.w)),30/Math.max(...frames.map(b=>b.h)));
 for(const b of frames){const dw=Math.round(b.w*scale),dh=Math.round(b.h*scale);ac.drawImage(source,b.x,b.y,b.w,b.h,b.col*24+Math.floor((24-dw)/2),b.row*32+31-dh,dw,dh);}
}
for(let dir=0;dir<4;dir++)for(let pose=1;pose<=2;pose++){
 ac.clearRect(dir*24,pose*32,24,13);ac.drawImage(atlas,dir*24,0,24,13,dir*24,pose*32,24,13);
}
// Retain the approved front torso while the alternate stride changes the legs.
// This prevents a source-art mantle continuity error from flashing during play.
const torso=document.createElement('canvas');torso.width=24;torso.height=23;
torso.getContext('2d').drawImage(atlas,0,0,24,23,0,0,24,23);
ac.clearRect(0,64,24,23);ac.drawImage(torso,0,64);
// A compact shared palette and hard alpha keep both figures readable at native scale.
const palette=['#211f24','#493128','#6b4931','#92603b','#c78b52','#e2aa69','#f0c789','#f4dfaf','#cdbb94','#9b987c','#e8e1c5','#796d5c','#24616b','#368392','#143e4c','#aca997','#777b78','#4e514e'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const data=ac.getImageData(0,0,96,128);
for(let i=0;i<data.data.length;i+=4){const a=data.data[i+3];if(a<160){data.data[i+3]=0;continue;}let best=palette[0],distance=Infinity;for(const color of palette){let d=0;for(let c=0;c<3;c++)d+=(data.data[i+c]-color[c])**2;if(d<distance){best=color;distance=d;}}data.data[i]=best[0];data.data[i+1]=best[1];data.data[i+2]=best[2];data.data[i+3]=255;}ac.putImageData(data,0,0);
mainReady=true;finishLoading();}catch(err){$('#loading').textContent='Could not prepare character sprites. Open through the local preview server.';console.error(err);}};
img.onerror=()=>{$('#loading').textContent='Character artwork could not load. Keep the assets folder beside this page.';};img.src='assets/characters-walk-v2.png';
function roomBase(){
SceneryKit.paving(ctx,0,0,320,180);
rect(0,0,320,46,'#b69b6c');for(let y=0;y<43;y+=10)for(let x=y%20?-8:0;x<320;x+=24){rect(x+1,y+1,22,8,['#edd8a7','#dfc493','#e7cfa0'][hash(x,y)%3]);rect(x+2,y+1,19,1,'#f4e4bf');}
rect(0,45,8,135,'#ac956a');rect(312,45,8,135,'#ac956a');rect(8,174,304,6,'#baa177');
}
function arch(x){rect(x-16,14,32,31,'#b39768');rect(x-12,18,24,27,'#5e5743');rect(x-8,13,16,5,'#5e5743');rect(x-17,13,5,32,'#ecd7a5');rect(x+12,13,5,32,'#ecd7a5');rect(x-12,8,24,5,'#ecd7a5');rect(x-8,5,16,3,'#e4cc99');}
function bench(x,y,w){rect(x,y,w,6,'#b48b50');rect(x+2,y+6,3,7,'#765432');rect(x+w-5,y+6,3,7,'#765432');rect(x,y,w,1,'#e6be78');}
const districtRooms=['artisans','houseCourt','upperRoom','portico','bethesda'];
function windowGrille(x,y,w){
 rect(x-2,y-2,w+4,20,'#b79d72');rect(x,y,w,16,'#435958');
 for(let i=3;i<w;i+=5)rect(x+i,y,1,16,'#ac8c5d');
 rect(x-3,y+16,w+6,3,'#eddbb3');
}
function wovenMat(x,y,w,h){
 rect(x,y,w,h,'#9d6249');rect(x+3,y+3,w-6,h-6,'#bd9265');
 for(let dy=5;dy<h-4;dy+=7){
  rect(x+3,y+dy,w-6,1,'#866448');
  for(let dx=6;dx<w-5;dx+=9)rect(x+dx,y+dy+1,3,2,'#dfbe90');
 }
 for(let dx=2;dx<w;dx+=4)rect(x+dx,y+h,1,2,'#ccb58a');
}
function drawDistrict(id){
 const kit=SceneryKit;
 if(id==='artisans'){
  windowGrille(41,14,21);kit.wallNiche(ctx,98,12);
  // A bench at the potter's waist with cups only a few pixels high.
  bench(34,63,65);rect(37,58,59,5,'#aa8057');
  for(const x of [42,51,62,73]){
   rect(x,55,6,2,'#704d36');rect(x+1,57,4,3,'#c18c61');rect(x+1,55,3,1,'#edc398');
  }
  pot(88,58);crate(20,74,19,14);
  // A short market awning shades the drying rack.
  for(const x of [28,98]){rect(x,32,3,33,'#765438');rect(x+1,32,1,30,'#b18a55');}
  for(let i=0;i<6;i++){
   const x=29+i*12;
   rect(x,31,12,12,i%2?'#ac6f49':'#bf8457');
   rect(x,43,11,3,i%2?'#985d40':'#a66b48');
   rect(x+2,33,1,9,'#d59b68');
  }
  wovenMat(28,130,38,18);kit.basket(ctx,35,138);pot(54,144,'#9d6847');
  plant(283,150);
  for(let i=0;i<21;i++){
   const x=290+hash(i,4)%14,y=5+hash(i,12)%33;
   rect(x,y,4,3,['#526544','#75824e','#94a066'][i%3]);
  }
  rect(85,82,11,9,'#836344');rect(79,78,23,5,'#ad8661');rect(82,77,17,2,'#d9b789');
  pot(90,78,'#af7852',0.7);
  for(const x of [210,244])rect(x,43,3,44,'#765438');
  rect(208,44,41,3,'#b28c59');rect(209,80,40,3,'#8c6845');
  for(let x=215;x<244;x+=3)rect(x,47,1,28,'#d9c498');
  rect(215,62,28,16,'#517d79');rect(215,65,28,2,'#b99765');
  for(let x=217;x<241;x+=5)rect(x,71,3,2,'#cfb180');
  rect(207,57,44,2,'#a78055');bench(263,72,34);
  for(let i=0;i<3;i++){rect(268+i,69-i*3,20,3,['#a76650','#d1bb8b','#688a81'][i]);}
  kit.basket(ctx,281,98);windowGrille(259,12,19);
 }else if(id==='houseCourt'){
  kit.bed(ctx,28,74,55,20);
  for(const x of [21,53,85])rect(x,12,3,35,'#94734c');
  for(const y of [14,23,32])rect(20,y,70,2,'#ac895d');
  for(let i=0;i<55;i++){
   const x=19+(i*23)%71,y=11+Math.round(4*Math.sin(x/9))+(i*7)%13;
   rect(x,y,4,3,['#5d7046','#79844e','#99a16a'][i%3]);
  }
  kit.wallNiche(ctx,221,14);windowGrille(180,16,19);bench(76,140,44);
  kit.jar(ctx,83,140);kit.basket(ctx,110,148);
  kit.sideSteps(ctx,263,94,49,34);plant(276,68);
 }else if(id==='upperRoom'){
  rect(8,2,304,42,'#d5c09b');rect(8,41,304,4,'#af936e');
  for(let x=20;x<312;x+=54){rect(x,3,5,39,'#947754');rect(x+1,3,1,38,'#b1976f');}
  rect(8,3,304,5,'#856a4d');windowGrille(85,15,24);windowGrille(196,15,24);
  wovenMat(82,84,79,47);crate(26,89,28,18);pot(40,88,'#587d79');
  bench(191,96,55);kit.lamp(ctx,201,96);kit.basket(ctx,229,94);
  kit.bed(ctx,229,137,55,23);rect(232,140,12,11,'#e7d6ae');wovenMat(249,138,31,17);
  kit.sideSteps(ctx,8,113,39,34);
 }else if(id==='bethesda'){
  // The water takes up most of the court, with stone walks around and between it.
  rect(8,5,304,39,'#b8a17c');
  for(const x of [25,79,133,187,241,295])kit.wallNiche(ctx,x-9,15);
  for(const [y,h] of [[64,39],[118,36]]){
   rect(39,y-4,242,h+8,'#8b8b70');rect(41,y-3,238,h+5,'#d0c09b');
   rect(43,y,234,h,'#346a72');rect(43,y,234,3,'#244e59');
   rect(43,y+3,3,h-3,'#3e7b80');rect(46,y+h-3,231,3,'#64978e');
   for(let x=48;x<274;x+=18){
    rect(x,y-3,15,1,'#eee0b9');rect(x,y+h+1,15,1,'#a7987a');
   }
   for(let row=7;row<h-5;row+=9)for(let x=51;x<266;x+=29)
    rect(x+(row%3)*3,y+row,11,1,'#51898a');
  }
  // Shallow submerged treads, behind the blocked water boundary.
  for(let i=0;i<4;i++){rect(47+i*4,70+i*2,18-i*3,3,'#68978e');}
  bench(282,74,20);kit.jar(ctx,297,73);bench(12,145,22);
  rect(9,39,302,3,'#e5d1a8');rect(9,42,302,2,'#987f5f');
 }else{
  // Darker dressed stone distinguishes the landing above the broad stair.
  rect(8,45,304,36,'#7e8478');
  for(let y=46;y<81;y+=8)for(let x=9+(y%16===6?0:8);x<311;x+=17){
   rect(x,y,15,6,'#a1a898');rect(x,y,15,1,'#c7cbb6');
  }
  rect(8,78,304,3,'#d7cba8');
  rect(8,5,304,39,'#a99779');
  for(let y=10;y<44;y+=8)for(let x=12+(y%16===10?0:9);x<299;x+=22)
   rect(x,y,20,6,'#c2ad88');
  rect(13,7,294,6,'#eddcba');rect(13,13,294,10,'#c5ae86');
  for(let x=17;x<303;x+=9)rect(x,16,3,4,'#a28d70');
  rect(13,23,294,4,'#e4d2ac');
  // Paired bronze leaves, with recessed panels and raised palm reliefs.
  rect(132,5,56,42,'#5c5845');rect(129,4,4,43,'#e4cf9f');rect(188,4,4,43,'#e4cf9f');
  for(const x of [135,161]){
   rect(x,7,24,38,'#725735');rect(x+1,8,21,36,'#a47d43');
   rect(x+1,8,2,36,'#d0ad65');rect(x+21,9,2,35,'#4b4935');
   for(const y of [11,27]){
    rect(x+4,y,15,13,'#5f613e');rect(x+5,y+1,13,10,'#8e7545');
    rect(x+10,y+3,2,8,'#d1aa62');
    for(let k=0;k<3;k++){
     rect(x+7-k,y+2+k*2,4+k,1,'#c09a59');
     rect(x+12,y+2+k*2,4+k,1,'#d0ab68');
    }
    rect(x+5,y+11,13,1,'#c7a265');
   }
   for(const y of [9,23,42])rect(x+2,y,19,1,'#dfb974');
  }
  rect(158,7,3,39,'#403f31');
  rect(153,24,3,4,'#e0b86a');rect(164,24,3,4,'#e0b86a');
  kit.steps(ctx,0,81,320,5);
  for(const x of [33,283])kit.lamp(ctx,x,127);
 }
}
function drawRooms(){
drawBackground();backgrounds.market=background;
const roadCanvas=document.createElement('canvas');roadCanvas.width=520;roadCanvas.height=180;
SceneryKit.damascusRoad(roadCanvas.getContext('2d'));SceneryKit.arrivalGate(roadCanvas.getContext('2d'));backgrounds[Journey.road]=roadCanvas;backgrounds[Journey.city]=Damascus.background();backgrounds[Journey.house]=JudasHouse.background();backgrounds[Journey.synagogue]=PaulTeaching.background();backgrounds[Journey.arabia]=ChapterTwoEnd.arabiaBackground();
for(const id of ['gathering','water','discussion','lane','council','exterior',...districtRooms]){if(id==='exterior'){const bg=document.createElement('canvas');bg.width=320;bg.height=180;SceneryKit.exteriorBackdrop(bg.getContext('2d'));backgrounds[id]=bg;continue;}roomBase();if(!C.rooms[id].links.north&&!districtRooms.includes(id)){arch(160);rect(149,19,22,26,'#795b3c');for(let x=151;x<170;x+=5)rect(x,20,1,25,'#503e2c');rect(166,31,2,2,'#d4b276');}
 if(districtRooms.includes(id)){drawDistrict(id);}
 else if(id==='gathering'){
  rect(33,58,34,19,'#b56e46');rect(36,61,28,13,'#cf9860');for(let x=38;x<64;x+=6)rect(x,62,2,11,'#eed2a0');
  bench(242,68,37);bench(248,141,31);pot(263,139,'#ae6d43');
  rect(87,118,65,26,'#a8734f');rect(90,120,59,22,'#c09166');for(let x=93;x<148;x+=8)rect(x,120,2,22,'#d8bc85');
  for(let y=122;y<141;y+=5)rect(91,y,57,1,'#9a7759');
  rect(26,4,65,5,'#a68c58');for(let x=30;x<90;x+=12){rect(x,9,3,30,'#bea16b');rect(x+2,10,3,29,'#dac08b');}plant(275,35);
 }else if(id==='water'){
  rect(45,59,47,31,'#9f9b7b');rect(48,61,41,24,'#e0cfaa');rect(53,65,31,15,'#326a73');rect(56,67,25,3,'#7ca7a3');rect(60,75,14,1,'#acc8b8');rect(45,87,47,5,'#b7a581');
  pot(47,54,'#a96f40');pot(86,54,'#a96f40');pot(272,153,'#59827c');
  rect(35,10,54,22,'#9c8871');rect(37,12,50,18,'#517976');for(let x=40;x<86;x+=6)rect(x,12,1,18,'#71918a');
  for(let y=100;y<152;y+=10){rect(52,y,24,2,'#d2bc91');rect(54,y+2,20,1,'#eaddb7');}
 }else if(id==='council'){
  // Layout preview: broad central aisle, benches, raised council seats.
  rect(8,46,304,128,'#8b8778');
  for(let y=48;y<174;y+=14)for(let x=10;x<310;x+=20){rect(x,y,18,12,['#aaa18a','#b6ab91','#a49b86'][hash(x,y)%3]);rect(x+1,y,16,1,'#c7bda1');}
  rect(61,48,198,28,'#786f5c');rect(61,48,198,3,'#ead7af');rect(66,53,188,16,'#c7b795');rect(61,72,198,4,'#dbc9a3');
  for(const x of [78,110,142,174,206,238]){rect(x,50,17,15,'#594838');rect(x+2,51,13,10,'#8c6c47');rect(x+1,63,15,3,'#b49060');}
  SceneryKit.councilBackdrop(ctx);
  rect(137,83,46,75,'#b8aa8c');for(let y=86;y<157;y+=14)rect(139,y,42,1,'#dacbad');
  rect(143,101,34,23,'#cec1a2');rect(146,104,28,17,'#d9cbaa');
 }else if(id==='lane'){
  SceneryKit.laneBackdrop(ctx);
 }else{
  rect(36,57,50,22,'#a48a63');for(let y=55;y<80;y+=7){rect(36,y,50,5,'#e5d0a5');rect(36,y+5,50,2,'#b09b77');}
  bench(251,63,37);rect(112,9,6,36,'#f0dfb4');rect(202,9,6,36,'#f0dfb4');rect(109,7,12,3,'#baa073');rect(199,7,12,3,'#baa073');plant(282,35);
  rect(102,121,24,10,'#b79c70');rect(104,119,20,3,'#ead6ac');
 }
 const bg=document.createElement('canvas');bg.width=320;bg.height=180;bg.getContext('2d').drawImage(canvas,0,0);backgrounds[id]=bg;
}
for(const [id,bg] of Object.entries(backgrounds)){
 const b=bg.getContext('2d');
 if(id==='exterior'||id==='caesarea'||Journey.chapterTwo(id))continue; // Natural rock/soil edges.
 SceneryKit.decorate(b,id);
 // Closed edges have solid limestone parapets; openings continue as worn paving.
 for(const r of C.boundaries(id)){if(r.y===0&&r.h===45)continue;b.fillStyle='#8e7c58';b.fillRect(r.x,r.y,r.w,r.h);b.fillStyle='#ead5a7';b.fillRect(r.x,r.y,r.w,3);for(let x=r.x+12;x<r.x+r.w;x+=16){b.fillStyle='#b09a70';b.fillRect(x,r.y,1,r.h);}}
 for(const dir of Object.keys(C.rooms[id].links)){
  SceneryKit.exit(b,id,dir,C.rooms[id].portals[dir]);
 }
 if(id==='portico')SceneryKit.steps(b,0,81,320,5);
 if(id==='houseCourt')SceneryKit.sideSteps(b,263,94,57,34);
 if(id==='upperRoom')SceneryKit.sideSteps(b,0,113,47,34);
}
}
backgrounds.caesarea=Caesarea.background();
const npcImage=new Image();npcImage.onload=()=>{try{
const source=document.createElement('canvas');source.width=npcImage.width;source.height=npcImage.height;const sc=source.getContext('2d',{willReadFrequently:true});sc.drawImage(npcImage,0,0);const w=source.width,h=source.height,pixels=sc.getImageData(0,0,w,h).data;
function split(size,n,axis){const edges=[0];for(let k=1;k<n;k++){const target=Math.round(size*k/n);let best=target,score=Infinity;for(let v=Math.max(0,target-Math.floor(size*.08));v<Math.min(size,target+size*.08);v++){let count=0;for(let u=0;u<(axis==='x'?h:w);u++){const i=axis==='x'?(u*w+v)*4:(v*w+u)*4;if(pixels[i+3]>160)count++;}const value=count*10000+Math.abs(v-target);if(value<score){score=value;best=v;}}edges.push(best);}edges.push(size);return edges;}
const xs=split(w,4,'x'),ys=split(h,3,'y'),nc=npcAtlas.getContext('2d');nc.imageSmoothingEnabled=true;nc.imageSmoothingQuality='high';
for(let row=0;row<3;row++)for(let col=0;col<4;col++){let minX=w,minY=h,maxX=0,maxY=0;for(let y=ys[row];y<ys[row+1];y++)for(let x=xs[col];x<xs[col+1];x++)if(pixels[(y*w+x)*4+3]>160){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}if(minX>maxX)throw Error('Empty resident cell');const sw=maxX-minX+1,sh=maxY-minY+1,s=Math.min(22/sw,30/sh),dw=Math.round(sw*s),dh=Math.round(sh*s);nc.drawImage(source,minX,minY,sw,sh,col*24+Math.floor((24-dw)/2),row*32+31-dh,dw,dh);}
const out=nc.getImageData(0,0,96,96);for(let i=3;i<out.data.length;i+=4)out.data[i]=out.data[i]<150?0:255;nc.putImageData(out,0,0);npcReady=true;finishLoading();
}catch(e){$('#loading').textContent='Could not prepare the residents. Reload to retry.';console.error(e);}};npcImage.onerror=()=>{$('#loading').textContent='Resident artwork could not load. Reload to retry.';};npcImage.src='assets/chapter1-residents.png';
drawRooms();updateUI();let last=performance.now();function frame(t){const dt=Math.min((t-last)/1000,.05);last=t;render(dt);requestAnimationFrame(frame);}requestAnimationFrame(frame);
const portrait=document.createElement('canvas');portrait.width=256;portrait.height=256;portrait.id='portrait';portrait.setAttribute('role','img');$('#dialogue').prepend(portrait);
let characterCells=null;
const chapterPortraits=[];
loadCastSheet('assets/chapter2-portraits-v1.png',1,(src,frames)=>{
 frames.forEach(b=>{const out=document.createElement('canvas');out.width=out.height=64;
  const c=out.getContext('2d');castFrame(c,src,b,0,0,64,64,Math.min(62/b.w,62/b.h));hardAlpha(c,64,64);chapterPortraits.push(out);});
 if(index>=0&&lines[index])drawPortrait(lines[index][0]);
});
const disciplePortraits=[];
loadCastSheet('assets/damascus-disciple-portraits-v1.png',1,(src,frames)=>{
 frames.forEach(b=>{const out=document.createElement('canvas');out.width=out.height=64;const c=out.getContext('2d');castFrame(c,src,b,0,0,64,64,Math.min(62/b.w,62/b.h));hardAlpha(c,64,64);disciplePortraits.push(out);});
 if(index>=0&&lines[index])drawPortrait(lines[index][0]);
},2);
function drawPortrait(name){
 const slots={STEPHEN:0,MERCHANT:1,'STREET SELLER':1,'DYER':3,'DISCIPLE':3,'SYNAGOGUE LISTENER':4,'WATER CARRIER':2,LISTENER:2,'FELLOW DISCIPLE':3,BYSTANDER:3,NEIGHBOR:3,QUESTIONER:4},slot=slots[name],castSpeaker=CouncilCast.portraits[name]!==undefined;
 const chapterSlot={SAUL:0,PAUL:0,ANANIAS:1,COMPANION:2,'YOUNG COMPANION':3}[name],chapterFace=(Antioch.active(state)?JerusalemReturn.portraits[({'MARKET SELLER':'ANTIOCH MAN','NEW BELIEVER':'ANTIOCH MAN',NEIGHBOR:'ANTIOCH WOMAN','HOUSEHOLD REPRESENTATIVE':'ANTIOCH WOMAN','COURTYARD RESIDENT':'POTTER',TRAVELER:'ANTIOCH WOMAN'})[name]]:null)||JerusalemReturn.portraits[({'SYNAGOGUE ELDER':'DISCIPLE',SAUL:'PAUL',AGABUS:'DISCIPLE','JUDEAN ELDER':'DISCIPLE',APOSTLE:'DISCIPLE','WOMAN DISCIPLE':'HOST',SHIPMASTER:'COURTYARD ELDER',WORKER:'POTTER',TRAVELER:'LINEN SELLER','MARKET SELLER':'POTTER','NEW BELIEVER':'POTTER'})[name]||(Antioch.active(state)&&name==='NEIGHBOR'?'LINEN SELLER':name)]||disciplePortraits[({'JUDEAN ELDER':0,AGABUS:0,DISCIPLE:0,APOSTLE:0,'WOMAN DISCIPLE':1,HOST:1})[name]]||chapterPortraits[chapterSlot];
 const known=slot!==undefined||castSpeaker||Boolean(chapterFace);
 portrait.hidden=!known;$('#dialogue').classList.toggle('has-portrait',known);portrait.setAttribute('aria-label',name+' portrait');
 const c=portrait.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,256,256);c.scale(4,4);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(chapterFace){c.drawImage(chapterFace,0,0,64,64);return;}
 if(CouncilCast.portrait(c,name))return;if(characterCells&&slot!==undefined)c.drawImage(characterCells[slot],0,0,64,64);
}
let motionAtlas=null;
function drawResident(n,dir){
 if(n.paphosCast){const sheet=PaphosCast.atlases[n.paphosCast];if(sheet)actor(sheet,n.moving?[1,0,2,0][Math.floor((n.distance||0)/5)%4]:0,n.moving?n.dir:dir,n.x,n.y);return;}
 if(n.johnMark){const pose=n.moving?[1,0,2,0][Math.floor((n.distance||0)/5)%4]:0;if(JohnMarkCast.atlas)actor(JohnMarkCast.atlas,pose,n.moving?n.dir:dir,n.x,n.y);return;}
 if(n.courtCast!==undefined){
  const pose=n.moving?[1,0,2,0][Math.floor((n.distance||0)/5)%4]:0;
  if(CourtyardCast.atlas)actor(CourtyardCast.atlas,n.courtCast*3+pose,n.moving?n.dir:dir,n.x,n.y);
  return;
 }
 if(n.antiochCast!==undefined){
  const pose=n.moving?[1,0,2,0][Math.floor((n.distance||0)/5)%4]:0;
  if(AntiochCast.atlas)actor(AntiochCast.atlas,n.antiochCast*3+pose,n.moving?n.dir:dir,n.x,n.y);
  return;
 }
 if(n.apostle!==undefined){
  const pose=n.moving?[1,0,2,0][Math.floor((n.distance||0)/5)%4]:0;
  if(ApostleCast.atlas)actor(ApostleCast.atlas,n.apostle*3+pose,n.moving?n.dir:dir,n.x,n.y);
  return;
 }
 if(n.roman!==undefined){
   const pose=n.moving?[1,0,2,0][Math.floor((n.distance||0)/5)%4]:0;
   if(RomanCast.atlas)actor(RomanCast.atlas,n.roman*3+pose,dir,n.x,n.y);
   return;
 }
 if(n.returnCast!==undefined){
   const pose=n.moving?[1,0,2,0][Math.floor(n.distance/5)%4]:0;
   if(JerusalemReturn.atlas)actor(JerusalemReturn.atlas,n.returnCast*3+pose,n.moving?n.dir:dir,n.x,n.y);
   return;
 }
if(n.disciple!==undefined&&DiscipleCast.atlas){ctx.save();
 if(state.room===Journey.house&&JudasHouse.motion?.kind.startsWith('disciples-')){
   ctx.beginPath();ctx.rect(0,0,320,171);ctx.clip();
 }
 DiscipleCast.draw(ctx,n.disciple,n.x,n.y,n.moving?n.dir:dir,n.moving,n.distance);ctx.restore();return;}if(n.id==='ananias-house'){actor(Damascus.atlas,n.moving?[1,0,2,0][Math.floor(n.distance/5)%4]:0,dir,n.x,n.y);return;}if(n.id==='saul-house'){if(typeof SaulAtlas!=='undefined'&&SaulAtlas)actor(SaulAtlas,n.moving?[1,0,2,0][Math.floor(n.distance/5)%4]:0,n.dir??dir,n.x,n.y);return;}if(state.room===Journey.road&&roadCast){const stride=n.moving?[1,0,2,0][Math.floor(n.distance/5)%4]:0;actor(roadCast,n.person*3+stride,dir,n.x,n.y);return;}
 if(n.town!==undefined){ExtraCast.drawTown(ctx,n,dir);return;}
 if(n.cast!==undefined){CouncilCast.draw(ctx,n,dir);return;}
 if(motionAtlas&&!n.main&&(n.row===0||n.row===2)){
  const pose=n.moving&&index<0?[1,0,2,0][Math.floor((n.distance||0)/5)%4]:0;
  actor(motionAtlas,(n.row===0?0:3)+pose,dir,n.x,n.y);return;
 }
 actor(n.main?atlas:npcAtlas,n.row,dir,n.x,n.y);
}
const detailImage=new Image();detailImage.onload=()=>{const src=document.createElement('canvas');src.width=detailImage.width;src.height=detailImage.height;const c=src.getContext('2d',{willReadFrequently:true});c.drawImage(detailImage,0,0);characterCells=[];for(let row=0;row<5;row++)for(let col=0;col<4;col++){const xs=[0,410,710,1000,1378].map(v=>Math.round(v*src.width/1378)),ys=[0,270,475,712,935,1122].map(v=>Math.round(v*src.height/1122)),x=xs[col],y=ys[row],w=xs[col+1]-x,h=ys[row+1]-y,data=c.getImageData(x,y,w,h).data;let l=w,t=h,r=-1,b=-1;for(let py=0;py<h;py++)for(let px=0;px<w;px++)if(data[(py*w+px)*4+3]>160){l=Math.min(l,px);r=Math.max(r,px);t=Math.min(t,py);b=Math.max(b,py);}const out=document.createElement('canvas');out.width=row<2?64:24;out.height=row<2?64:32;const oc=out.getContext('2d');oc.imageSmoothingEnabled=false;if(r>=l){const scale=Math.min((out.width-2)/(r-l+1),(out.height-2)/(b-t+1)),dw=Math.round((r-l+1)*scale),dh=Math.round((b-t+1)*scale);oc.drawImage(src,x+l,y+t,r-l+1,b-t+1,Math.floor((out.width-dw)/2),out.height-dh-1,dw,dh);}characterCells.push(out);}if(index>=0&&lines[index])drawPortrait(lines[index][0]);};detailImage.src='assets/dialogue-walk-v1.png';
const motionImage=new Image();motionImage.onload=()=>{
 const src=document.createElement('canvas');src.width=motionImage.width;src.height=motionImage.height;const c=src.getContext('2d',{willReadFrequently:true});c.drawImage(motionImage,0,0);const w=src.width,h=src.height,data=c.getImageData(0,0,w,h).data;
 function gutters(size,count,vertical){const edges=[0];for(let k=1;k<count;k++){let best=Math.round(size*k/count),score=Infinity;for(let v=Math.floor(size*(k/count-.04));v<Math.ceil(size*(k/count+.04));v++){let occupied=0;for(let u=0;u<(vertical?h:w);u++){const i=vertical?(u*w+v)*4:(v*w+u)*4;if(data[i+3]>160)occupied++;}const rank=occupied*10000+Math.abs(v-size*k/count);if(rank<score){score=rank;best=v;}}edges.push(best);}edges.push(size);return edges;}
 const xs=gutters(w,4,true),ys=gutters(h,6,false),bounds=[];
 for(let row=0;row<6;row++)for(let col=0;col<4;col++){let l=w,t=h,r=-1,b=-1;for(let y=ys[row];y<ys[row+1];y++)for(let x=xs[col];x<xs[col+1];x++)if(data[(y*w+x)*4+3]>160){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}if(r<l)throw Error('Missing animation frame');bounds.push({l,t,r,b});}
 const out=document.createElement('canvas');out.width=96;out.height=192;const oc=out.getContext('2d');oc.imageSmoothingEnabled=true;oc.imageSmoothingQuality='high';
 for(let person=0;person<2;person++){const frames=bounds.slice(person*12,person*12+12),scale=Math.min(22/Math.max(...frames.map(b=>b.r-b.l+1)),30/Math.max(...frames.map(b=>b.b-b.t+1)));
 for(let i=0;i<12;i++){const b=frames[i],dw=Math.round((b.r-b.l+1)*scale),dh=Math.round((b.b-b.t+1)*scale),row=person*3+Math.floor(i/4),col=i%4;oc.drawImage(src,b.l,b.t,b.r-b.l+1,b.b-b.t+1,col*24+Math.floor((24-dw)/2),row*32+31-dh,dw,dh);}}
 // Keep the exact idle head pixels throughout the gait to prevent facial flicker.
 for(let person=0;person<2;person++)for(let dir=0;dir<4;dir++)for(let pose=1;pose<=2;pose++){const sy=person*96,dy=sy+pose*32;oc.clearRect(dir*24,dy,24,13);oc.drawImage(out,dir*24,sy,24,13,dir*24,dy,24,13);}
 const pixels=oc.getImageData(0,0,96,192);for(let i=3;i<pixels.data.length;i+=4)pixels.data[i]=pixels.data[i]<160?0:255;oc.putImageData(pixels,0,0);motionAtlas=out;
};motionImage.src='assets/resident-motion-v2.png';
function showDialogueSource(source){
 const line=$('#dialogue-source'),link=$('#scripture-link');line.hidden=!source;
 if(!source){link.textContent='';link.removeAttribute('href');return;}
 link.textContent=source.label;link.href=`https://www.churchofjesuschrist.org/study/scriptures/nt/${source.book||'acts'}/${source.chapter}?lang=eng&id=p${source.verses}#p${source.verses}`;
}
function showStoryIntro(){keys.clear();if(!$('#story-intro').open)$('#story-intro').showModal();$('#begin-story').focus();}
$('#begin-story').onclick=()=>$('#story-intro').close();
$('#story-intro').addEventListener('close',()=>{try{localStorage.setItem('paul-story-intro-v1','seen');}catch{}keys.clear();canvas.focus();});
// The launch menu opens the introduction when the player starts or continues.
$('#about-story').onclick=showStoryIntro;
