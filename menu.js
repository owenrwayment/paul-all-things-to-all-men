'use strict';
let menuHasSave=false;
try{const saved=JSON.parse(localStorage.getItem(SAVE));menuHasSave=!!saved&&!!C.rooms[saved.room];}catch{}
function updateMenu(){
 $('#menu-continue').hidden=!menuHasSave;$('#menu-continue').disabled=!ready;$('#menu-new').disabled=!ready;
 $('#menu-status').textContent=ready?'Progress is saved on this device.':'Preparing your journey…';
}
function openMenu(){keys.clear();menuHasSave=menuHasSave||state.finished||state.merchant||state.listener||state.discussion;$('#menu-confirm').hidden=true;updateMenu();if(!$('#main-menu').open)$('#main-menu').showModal();(menuHasSave?$('#menu-continue'):$('#menu-new')).focus();}
function leaveMenu(){
 $('#main-menu').close();keys.clear();
 let seen=false;try{seen=localStorage.getItem('paul-story-intro-v1')==='seen';}catch{}
 if(!seen)showStoryIntro();else if(index>=0)$('#next').focus();else canvas.focus();
}
$('#menu-continue').onclick=()=>{if(ready)leaveMenu();};
$('#menu-new').onclick=()=>{if(!ready)return;if(menuHasSave){$('#menu-confirm').hidden=false;$('#menu-keep').focus();}else{$('#main-menu').close();reset();}};
$('#menu-reset').onclick=()=>{$('#main-menu').close();clearJourney();reset();menuHasSave=true;};
$('#menu-keep').onclick=()=>{$('#menu-confirm').hidden=true;$('#menu-new').focus();};
$('#main-menu').addEventListener('cancel',e=>{e.preventDefault();});
$('#return-menu').onclick=()=>{save();menuHasSave=true;openMenu();};
$('#pause-to-menu').onclick=()=>{$('#story-pause').close();save();menuHasSave=true;openMenu();};
openMenu();
