'use strict';
const journeyKey='paul-journey-v1';
let journeyMemory={};
try{journeyMemory=JSON.parse(localStorage.getItem(journeyKey))||{};}catch{}
function storeJourney(){
 if(typeof location!=='undefined'&&location.search.includes('catalog=1'))return;
 try{localStorage.setItem(journeyKey,JSON.stringify(journeyMemory));}catch{}
}
function journeyUI(){
 const road=Journey.chapterTwo(state.room),completed=state.stage==='chapter-complete';
 $('.game').classList.toggle('road-encounter',state.stage==='road-light'||state.stage==='road-arrival'||state.room===Journey.house);
 if(completed&&!journeyMemory.unlocked){journeyMemory.unlocked=true;storeJourney();}
 $('#journey-open').hidden=!(completed||road||journeyMemory.unlocked);
 $('header h1').textContent=road?'A Chosen Vessel':'A word to share';
 document.title=road?'Paul · A Chosen Vessel':'Paul · Chapter 1';
 $('.game').setAttribute('aria-label',road?'Chapter 2':'Chapter 1');
 $('.subtitle').textContent=road?(Journey.isPaul(state)?'Paul · Chapter 2':(state.room===Journey.city||state.room===Journey.house)?'Ananias · Chapter 2':'Saul · Chapter 2'):'Jerusalem · Chapter 1';
 $('details.journal').hidden=road;
 $('#world').setAttribute('aria-label',Journey.isPaul(state)?'Move Paul with arrow keys or WASD. Press E to speak or use a doorway.':(state.room===Journey.city||state.room===Journey.house)?'Move Ananias with arrow keys or WASD. Press E to ask for directions.':road?'Move Saul with arrow keys or WASD. Follow the road toward Damascus.':'Move Stephen with arrow keys or WASD. Approach a resident and press E or Enter.');
 if(road)$('#escort-status').textContent='';
 if(state.stage==='escape-complete'&&!journeyMemory.returnUnlocked){journeyMemory.returnUnlocked=true;storeJourney();}
 if(JerusalemReturn.active(state)){
   document.title=state.room==='caesarea'?'Paul · Bound for Tarsus':'Paul · Back in Jerusalem';
   $('header h1').textContent=state.room==='caesarea'?'Bound for Tarsus':'Back in Jerusalem';
   if(state.stage==='return-complete'){journeyMemory.returnComplete=true;storeJourney();}
   $('.subtitle').textContent='Paul · Chapter 3';
   $('.game').setAttribute('aria-label','Chapter 3');
   $('#world').setAttribute('aria-label','Move Paul with arrow keys or WASD and approach the disciple.');
   $('#journey-open').hidden=false;$('details.journal').hidden=true;$('#escort-status').textContent='';
 }
 if(Tarsus.active(state)){document.title='Paul · Called Together';$('header h1').textContent='Called Together';$('.subtitle').textContent='Paul · Chapter 4';$('.game').setAttribute('aria-label','Chapter 4');$('#world').setAttribute('aria-label','Move Paul with arrow keys or WASD. Press E to talk or interact.');$('#journey-open').hidden=false;$('details.journal').hidden=true;$('#escort-status').textContent='';}
 if(MissionFive.active(state)){document.title='Paul · A Door of Faith';$('header h1').textContent='A Door of Faith';$('.subtitle').textContent='Paul · Chapter 5';$('.game').setAttribute('aria-label','Chapter 5');$('#escort-status').textContent='';$('#journey-open').hidden=false;$('details.journal').hidden=true;}
 if(completed)$('#result-copy').textContent='Open the journey map to follow Saul toward Damascus.';
}
function openJourney(){
 if(!(MissionFive.active(state)||Tarsus.active(state)||JerusalemReturn.active(state)||journeyMemory.unlocked||state.stage==='chapter-complete'||Journey.chapterTwo(state.room)))return;
 if(index>=0||JudasHouse.motion||state.stage==='escape-lowering')return;
 keys.clear();save();
 if(Journey.chapterTwo(state.room)){journeyMemory.road={...state};storeJourney();}
 if(JerusalemReturn.active(state)){journeyMemory.returnVisit={...state};storeJourney();}
 if(Tarsus.active(state)){journeyMemory.tarsus={...state};storeJourney();}
 selectMapLocation(null);
 $('#journey-map').showModal();$('#region-map').focus();
}
function selectMapLocation(place){JourneyMap.select(place);}
JourneyMap.init();
function switchJourney(next,preserveMovement=false){
 const heldMovement=preserveMovement?[...keys]:[],heldDirection=player.dir;
 MissionFive.time=0;ReliefDelivery.time=0;Antioch.time=0;Tarsus.time=0;Tarsus.barnabasX=next.stage==='tarsus-arrival'?12:184;JerusalemReturn.elapsed=0;Caesarea.time=0;ChapterTwoEnd.lowerTime=0;JudasHouse.motion=null;JudasHouse.saul=null;$('#journey-map').close();closeDialogue();keys.clear();state=next;player.x=next.x;player.y=next.y;
 heldMovement.forEach(k=>keys.add(k));player.dir=preserveMovement?heldDirection:next.room===Journey.road?2:0;walkDistance=0;follower=null;trail=[];arrivalPending=false;
 confrontationTime=0;approaching=false;opponents=[];finaleTime=0;finaleShown=null;
 updateUI();save();canvas.focus();
}
$('#planned-choice').onclick=()=>{if(JourneyMap.chapter!==5||!(journeyMemory.chapterFourComplete||journeyMemory.missionFive||state.stage==='chapter-four-complete'||MissionFive.active(state)))return;if(Tarsus.active(state)){journeyMemory.tarsus={...state,x:player.x,y:player.y};storeJourney();}const previous=Chapter.restored(MissionFive.active(state)?state:journeyMemory.missionFive);if(MissionFive.active(previous))switchJourney(previous);else MissionFive.start();};
$('#journey-open').onclick=openJourney;
$('#map-close').onclick=()=>$('#journey-map').close();
$('#jerusalem-choice').onclick=()=>switchJourney(C.initial());
$('#return-choice').onclick=()=>{
 if(!journeyMemory.returnUnlocked)return;
 const previous=C.restored(journeyMemory.returnVisit);
 if(JerusalemReturn.active(previous)){JerusalemReturn.elapsed=0;switchJourney(previous);}
 else JerusalemReturn.start();
};
$('#tarsus-choice').onclick=()=>{if(!(journeyMemory.returnComplete||journeyMemory.tarsus||Tarsus.active(state)))return;const previous=C.restored(Tarsus.active(state)?state:journeyMemory.tarsus);if(Tarsus.active(previous))switchJourney(previous);else Tarsus.start();};
$('#road-choice').onclick=()=>{
 const previous=Journey.chapterTwo(state.room)?state:journeyMemory.road;
 const restored=previous&&C.restored(previous);
 switchJourney(Journey.chapterTwo(restored?.room)?restored:{...C.initial(),room:Journey.road,stage:'road-departure',x:40,y:132,merchant:true,listener:true,discussion:true,finished:true});
};
function roadCompanions(){
 const guided=['road-guided','road-arrival','road-rest'].includes(state.stage);
 return [{id:'road-guide',person:0,row:2,x:player.x+(guided?17:23),y:player.y+(guided?0:-12)},
  {id:'road-traveler',person:1,row:0,x:player.x-38,y:player.y+12}].map(n=>({...n,silent:true,dir:player.dir,moving:walking,distance:walkDistance}));
}
let roadCast=null;
loadCastSheet('assets/road-companions-v1.png',6,(src,frames)=>{
 const atlas=document.createElement('canvas');atlas.width=96;atlas.height=192;
 const c=atlas.getContext('2d');
 for(let person=0;person<2;person++){
  const poses=frames.slice(person*12,person*12+12);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  poses.forEach((frame,i)=>{
   const height=31,width=Math.min(23,Math.round(frame.w*height/frame.h*1.10));
   const x=(i%4)*24+Math.floor((24-width)/2),y=(person*3+Math.floor(i/4))*32;
   c.drawImage(src,frame.x,frame.y,frame.w,frame.h,x,y,width,height);
  });
 }
 hardAlpha(c,96,192);roadCast=atlas;
});
function drawRoadSaul(pose){
 if(state.stage!=='road-light'){actor(SaulAtlas,pose,player.dir,player.x,player.y);return;}
 const t=Math.min(1,Math.max(0,(clock-roadLightAt)/.85));
 ctx.save();ctx.translate(Math.round(player.x),Math.round(player.y));
 ctx.rotate(-1.45*t*t);ctx.scale(1,1-.18*t);
 ctx.drawImage(SaulAtlas,48,0,24,32,-12,-30,24,32);drawPaulBlindfold(0,0,2);ctx.restore();
}
let roadLightAt=null;
function roadTick(){
 if(state.stage==='road-departure'){
  startDialogue([Story.narration('Saul set out for Damascus with letters from the high priest. He meant to bring followers of the Way back to Jerusalem as prisoners.',9,'1-2')],()=>{state.stage='road-walk';});
 }
 if(state.stage==='road-walk'&&player.x>=108){state.stage='road-company';save();}
 if(state.stage==='road-company'){
  startDialogue([
   ['COMPANION','You have kept those letters close since we left Jerusalem. Who will receive them?',Story.source(9,'1-2','Dramatized dialogue based on')],
   ['SAUL','The synagogues in Damascus. If I find any who follow the Way, I am to bring them back to Jerusalem.',Story.source(9,'1-2','Dramatized dialogue based on')]
  ],()=>{state.stage='road-approach';});
 }
 if(state.stage==='road-approach'&&player.x>=342){state.stage='road-light';save();}
 if(state.stage==='road-light'){
  roadLightAt=clock;
  startDialogue([Story.narration('As Saul drew near Damascus, a light from heaven shone around him. He fell to the ground and heard a voice.',9,'3-4'),
   ['VOICE','Saul, Saul, why persecutest thou me?',Story.source(9,'4','KJV excerpt ·')],
   ['SAUL','Who art thou, Lord?',Story.source(9,'5','KJV excerpt ·')],
   ['VOICE','I am Jesus whom thou persecutest.',Story.source(9,'5','KJV excerpt ·')],
   Story.narration('Saul was told to rise and go into the city. When he opened his eyes, he could see nothing.',9,'6-8')
  ],()=>{state.stage='road-guided';player.dir=2;player.y=132;});
 }
 if(state.stage==='road-guided'&&player.x>=430){state.stage='road-arrival';save();}
 if(state.stage==='road-arrival'){
  startDialogue([['COMPANION','The gate is ahead, Saul. Stay close. I will lead you through.',Story.source(9,'8','Dramatized dialogue based on')],['SAUL','I cannot see. Take my hand.',Story.source(9,'8','Dramatized dialogue based on')],Story.narration('His companions brought him into Damascus. At the house of Judas, Saul waited without sight, neither eating nor drinking for three days.',9,'8-11')],
   ()=>{state.stage='road-rest';journeyMemory.road={...state,x:player.x,y:player.y};storeJourney();});
 }
 if(state.stage==='road-rest'&&player.x>=572){switchJourney({...state,room:Journey.city,stage:'city-call',cityVersion:2,x:40,y:255},true);canvas.animate([{opacity:0},{opacity:1}],{duration:900});}
 if(index>=0)updateUI();
}
function clearJourney(){journeyMemory={};storeJourney();}
const chapterOneRestart=$('#confirm-reset').onclick;
$('#confirm-reset').onclick=()=>{
 if(MissionFive.active(state)){$('#restart-confirm').hidden=true;delete journeyMemory.missionFive;storeJourney();MissionFive.start();return;}
 if(Tarsus.active(state)){$('#restart-confirm').hidden=true;delete journeyMemory.tarsus;delete journeyMemory.tarsusOpeningComplete;delete journeyMemory.antiochCommunityComplete;delete journeyMemory.chapterFourComplete;storeJourney();Tarsus.start();return;}
 if(JerusalemReturn.active(state)){$('#restart-confirm').hidden=true;JerusalemReturn.start();return;}
 if(!Journey.chapterTwo(state.room))return chapterOneRestart();
 $('#restart-confirm').hidden=true;
 switchJourney({...state,room:Journey.road,stage:'road-departure',paulMission:0,paulResponses:{},x:40,y:132});
};
journeyUI();


