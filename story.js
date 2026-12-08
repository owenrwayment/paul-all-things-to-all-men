'use strict';
let confrontationTime=0,approaching=false,opponents=[],storyPaused=false;
const storyActive=()=>state.stage!=='exploration';
const testimonyActive=()=>/^testimony-[1-5]$/.test(state.stage);
const modalOpen=()=>$('#main-menu').open||$('#story-pause').open||$('#passage-panel').open||$('#journey-map').open;
function escortArrived(){return follower&&state.room==='gathering'&&Math.hypot(follower.x-108,follower.y-103)<55;}
function storyResidents(list){
 if(state.stage==='confrontation'&&state.room==='gathering')return [...list,...opponents];
 if(state.room!=='council'||!storyActive())return list;
 // Only the doorway is guarded; Stephen can move through the open chamber.
 const seats=[{x:144,y:169},{x:160,y:169},{x:176,y:169}];
 return [...list,...seats.map((p,i)=>({...p,id:'attendee'+i,name:'Council attendee',cast:2+i%2,dir:3}))];
}
function storyUpdate(){
 $('#chapter-result').hidden=state.stage!=='testimony-complete';
 $('#location').textContent=C.rooms[state.room].name;if(typeof finaleUI==='function')finaleUI();
}
function enterCouncil(){
 state=Story.enter(state);player.x=state.x;player.y=state.y;player.dir=3;opponents=[];
 canvas.animate([{opacity:0},{opacity:1}],{duration:600});updateUI();save();
}
function storyTick(dt){if(JerusalemReturn.active(state)){JerusalemReturn.tick(dt);return;}if(state.room===Journey.arabia){ChapterTwoEnd.tick();return;}if(state.room===Journey.city){Damascus.tick();return;}
 if(state.room===Journey.road){if(typeof roadTick==='function')roadTick();return;}
 if(state.stage!=='confrontation'||state.room!=='gathering')return;
 confrontationTime+=dt;
 if(!approaching&&(confrontationTime>3||player.x>215)){
  approaching=true;
  opponents=[{id:'accuser1',name:'Opponent',cast:2,x:318,y:103},{id:'accuser2',name:'Opponent',cast:3,x:318,y:116},{id:'accuser3',name:'Opponent',cast:2,x:318,y:129}];
 }
 if(!approaching)return;
 opponents.forEach((n,i)=>{const target=210+i*18,step=Math.min(Math.max(0,n.x-target),39*dt);n.x-=step;n.dir=1;n.moving=step>0;n.distance=(n.distance||0)+step;});
 if(opponents.every((n,i)=>n.x<=210+i*18))startDialogue(Story.confrontation,enterCouncil);
}
function storyInteract(){if(JerusalemReturn.active(state)){const resident=nearest();
 if(state.stage==='return-recognized')return true;
 if(resident?.id==='potter')startDialogue([['POTTER','Mind your sleeve. These cups still need a day to dry.']]);
 if(resident?.id==='linen-seller')startDialogue([['LINEN SELLER','Hold this linen up to the sun. See how close the threads are?']]);
 JerusalemReturn.interact(resident);return true;}if(state.room===Journey.arabia||state.room===Journey.escape){ChapterTwoEnd.interact();return true;}if(state.room===Journey.synagogue){PaulTeaching.interact();return true;}if(state.room===Journey.house){JudasHouse.interact();return true;}if(state.room===Journey.city){Damascus.interact();return true;}if(state.stage==="road-rest")return true;
 if(state.stage==='testimony-complete'){enterFinale();return true;}
 if(finaleActive())return true;
 if(state.stage==='confrontation')return true;
 if(state.room!=='council'||!storyActive())return false;
 if(state.stage==='council-entrance'){
  if(Math.hypot(player.x-160,player.y-120)<24)startDialogue(Story.opening,()=>{state=Story.begin(state);player.x=160;player.y=126;});
  return true;
 }
 if(testimonyActive()){
  const n=Number(state.stage.slice(-1))-1;
  startDialogue(Story.captions(n),()=>{state=Story.finishSection(state,n);});
  return true;
 }
 return state.stage==='testimony-complete';
}
function storyHint(target){
 if(index>=0||JudasHouse.motion)return '';
 const talk=target?'E · Speak with '+target.name:'';
 if(JerusalemReturn.active(state)){
  if(state.stage==='return-recognized')return '';
  if(['potter','linen-seller'].includes(target?.id))return talk;
  const debate=JerusalemReturn.debateCue(target);if(debate)return debate;
  if(state.stage==='return-meeting'&&target?.id==='apostle')return 'E · Speak with Peter';
  return state.stage==='return-invited'&&target?.id==='barnabas'?'E · Set out together':'';
 }
 if(state.room===Journey.house)return JudasHouse.hint(target);
 if(state.room===Journey.synagogue)return PaulTeaching.hint()||talk;
 if(state.room===Journey.city)return Damascus.hint()||talk;
 if(state.room===Journey.arabia)return state.stage==='arabia-walk'&&player.x>286?'Continue east':'';
 if(state.room===Journey.road)return state.stage==='road-rest'&&player.x>490?'Continue east':'';
 if(state.stage==='testimony-complete')return 'E · Continue to the finale';
 if(state.stage==='council-entrance')return Math.hypot(player.x-160,player.y-120)<24?'E · Address the council':'';
 if(testimonyActive())return 'E · Continue testimony';
 if(state.stage==='confrontation')return '';
 if(target?.type==='exit')return 'E · Go to '+target.name;
 return talk;
}
function positionPauseMenu(){const r=canvas.getBoundingClientRect?.();if(r){const menu=$('#story-pause');menu.style.setProperty('--pause-x',`${r.left+r.width/2}px`);menu.style.setProperty('--pause-y',`${Math.max(150,Math.min(window.innerHeight-150,r.top+r.height/2))}px`);}}
window.addEventListener('resize',positionPauseMenu);window.addEventListener('scroll',()=>{if($('#story-pause').open)positionPauseMenu();});
function pauseStory(){positionPauseMenu();keys.clear();storyPaused=true;$('#story-pause').showModal();$('#resume-story').focus();}
$('#resume-story').onclick=()=>$('#story-pause').close();
$('#story-pause').addEventListener('close',()=>{storyPaused=false;keys.clear();if(index>=0)$('#next').focus();else canvas.focus();});
$('#pause-story').onclick=pauseStory;
$('#read-passage').onclick=e=>{
 e.stopPropagation();if(!testimonyActive())return;
 const section=Story.sections[Number(state.stage.slice(-1))-1];
 $('#passage-title').textContent=`${section.title} · Acts 7:${section.range.join('–')} · KJV`;
 $('#passage-text').replaceChildren(...KJVActs7.filter(v=>v.verse>=section.range[0]&&v.verse<=section.range[1]).map(v=>{const p=document.createElement('p');p.textContent=`${v.verse}  ${v.text.trim()}`;return p;}));
 keys.clear();$('#passage-panel').showModal();$('#passage-text').scrollTop=0;$('#return-passage').focus();
};
$('#return-passage').onclick=()=>$('#passage-panel').close();
$('#passage-panel').addEventListener('close',()=>{keys.clear();$('#read-passage').focus();});
$('#replay-council').onclick=()=>{
 if(!['testimony-complete','chapter-complete'].includes(state.stage))return;
 closeDialogue();finaleShown=null;finaleTime=0;state.stage='council-entrance';state.room='council';player.x=160;player.y=157;player.dir=3;updateUI();save();canvas.focus();
};
updateUI();
