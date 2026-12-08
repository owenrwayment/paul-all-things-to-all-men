// Paphos: Acts 13:6–12. Places, clothing and individual staging are artistic reconstructions.
const PaphosCast={atlases:{}};
for(const [id,file] of [['sergius','sergius-paulus-v1.png'],['elymas','elymas-v1.png']])loadCastSheet('assets/'+file,3,(source,frames)=>{
 const sheet=document.createElement('canvas');sheet.width=sheet.height=96;const c=sheet.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 for(let dir=0;dir<4;dir++){const idle=frames[dir],profile=dir===1||dir===2,width=Math.max(profile?12:16,Math.min(profile?16:20,Math.round(30*idle.w/idle.h*1.08)));
  for(let pose=0;pose<3;pose++){const b=frames[pose*4+dir],w=Math.min(23,Math.round(width*(b.w/b.h)/(idle.w/idle.h)));c.save();c.translate(dir*24+(dir===1?24:0),pose*32);if(dir===1)c.scale(-1,1);c.drawImage(source,b.x,b.y,b.w,b.h,Math.floor((24-w)/2),1,w,30);c.restore();}
 }
 hardAlpha(c,96,96);PaphosCast.atlases[id]=sheet;
});
loadReturnPortraits('assets/sergius-paulus-portrait-v1.png',['SERGIUS PAULUS']);
loadReturnPortraits('assets/elymas-portrait-v1.png',['ELYMAS']);
const Paphos={
 stages:['paphos-road','paphos-arrival','paphos-invited','paphos-audience','paphos-opposition','paphos-rebuke','paphos-darkness','paphos-belief','paphos-farewell','paphos-ready'],caches:{},
 active:s=>!!s&&Paphos.stages.includes(s.stage),
 locked:()=>['paphos-road','paphos-opposition','paphos-rebuke','paphos-darkness','paphos-belief'].includes(state.stage),
 set(stage){state.paphosTime=0;MissionFive.set(stage);},
 people(){
  const t=state.paphosTime||0,roam=state.paphosRoam||0,paused=modalOpen()||index>=0||!ready;
  if(state.room==='paphos-district')return [{id:'attendant',name:'Residence attendant',returnCast:1,x:247,y:111,dir:1},{id:'barnabas',name:'Barnabas',returnCast:0,x:112+Math.sin(roam*.5)*23,y:147,dir:Math.cos(roam*.5)>0?2:1,moving:!paused&&Math.hypot(player.x-(112+Math.sin(roam*.5)*23),player.y-147)>35,distance:roam*14},{id:'mark',name:'John Mark',johnMark:true,x:64,y:120,dir:2}];
  let ex=235,ey=112,moving=false,dir=1;
  if(state.stage==='paphos-audience'){ex=226+Math.sin(roam*.6)*18;moving=!paused&&Math.hypot(player.x-ex,player.y-ey)>35;dir=Math.cos(roam*.6)>0?2:1;}
  if(state.stage==='paphos-opposition'){ex=235-Math.min(1,t/2)*45;ey=112+Math.min(1,t/2)*8;moving=!paused;}
  if(state.stage==='paphos-rebuke'){ex=190;ey=120;}
  if(state.stage==='paphos-darkness'){ex=190+Math.min(1,t/3)*40;ey=120+Math.min(1,t/3)*10;moving=!paused;dir=2;}
  if(['paphos-belief','paphos-farewell','paphos-ready'].includes(state.stage)){ex=230;ey=130;dir=2;}
  return [{id:'sergius',name:'Sergius Paulus',paphosCast:'sergius',x:160,y:102,dir:0},{id:'elymas',name:'Elymas',paphosCast:'elymas',x:ex,y:ey,dir,moving,distance:(state.stage==='paphos-audience'?roam*14:t*22)},{id:'barnabas',name:'Barnabas',returnCast:0,x:99,y:139,dir:2},{id:'mark',name:'John Mark',johnMark:true,x:69,y:153,dir:2},...(['paphos-belief','paphos-farewell','paphos-ready'].includes(state.stage)?[{id:'helper',name:'Attendant',returnCast:1,x:249,y:134,dir:1}]:[])];
 },
 begin(){startDialogue([['BARNABAS','Let us continue across Cyprus. Our road leads to Paphos.'],['NARRATION','They traveled through the island as far as Paphos.',Story.source(13,'6','Paraphrase of')]],()=>this.set('paphos-road'));},
 interact(){
  if(['paphos-road','paphos-opposition','paphos-darkness'].includes(state.stage))return;
  if(state.stage==='paphos-rebuke'){startDialogue([
   ['NARRATION','Elymas, also called Bar-Jesus, opposed them, trying to turn the proconsul away from the faith.',Story.source(13,'6-8','Paraphrase of')],
   ['ELYMAS','Governor, do not be persuaded by these travelers.'],
   ['NARRATION','Saul, who was also called Paul, filled with the Holy Spirit, looked intently at Elymas.',Story.source(13,'9','Paraphrase of')],
   ['PAUL','You are full of deceit, an enemy of what is right. Will you not stop twisting the straight ways of the Lord?',Story.source(13,'10','Paraphrase of')],
   ['PAUL','The hand of the Lord is upon you. For a time you will be blind, unable to see the sun.',Story.source(13,'11','Paraphrase of')]
  ],()=>this.set('paphos-darkness'));return;}
  if(state.stage==='paphos-belief'){startDialogue([
   ['NARRATION','Mist and darkness came over Elymas, and he looked for someone to lead him by the hand.',Story.source(13,'11','Paraphrase of')],
   ['ELYMAS','I cannot see. Someone take my hand.'],
   ['NARRATION','When the proconsul saw what had happened, he believed, astonished at the teaching of the Lord.',Story.source(13,'12','Paraphrase of')],
   ['SERGIUS PAULUS','Tell me more of the Lord you proclaim.']
  ],()=>this.set('paphos-farewell'));return;}
  if(state.room==='paphos-district'&&Tarsus.near(215,86)){
   if(state.stage==='paphos-arrival')startDialogue([['PAUL','The attendant beside the entrance is expecting us.']]);
   else {if(state.stage==='paphos-invited')this.set('paphos-audience');MissionFive.move('paphos-residence',160,156);}return;
  }
  if(state.room==='paphos-residence'&&Tarsus.near(160,167)){MissionFive.move('paphos-district',215,106);return;}
  const n=this.people().filter(n=>Tarsus.near(n.x,n.y)).sort((a,b)=>Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y))[0];if(!n)return;
  if(n.id==='attendant'){
   if(state.stage==='paphos-arrival')startDialogue([['WORKER','Barnabas and Saul? Sergius Paulus wishes to hear you. Please enter the residence.'],['NARRATION','The proconsul Sergius Paulus, an intelligent man, sent for Barnabas and Saul because he wanted to hear the word of God.',Story.source(13,'7','Paraphrase of')]],()=>this.set('paphos-invited'));
   else startDialogue([['WORKER','The entrance is just beside me.']]);
  }else if(n.id==='sergius'){
   if(state.stage==='paphos-audience')startDialogue([['SERGIUS PAULUS','Welcome. I have asked you here because I wish to hear the word of God.'],['PAUL','We have come to proclaim Jesus, whom God raised from the dead.']],()=>{player.x=160;player.y=128;player.dir=3;this.set('paphos-opposition');});
   else startDialogue([['SERGIUS PAULUS','I am still considering all that you have taught.']]);
  }else if(n.id==='elymas')startDialogue([['ELYMAS',state.stage==='paphos-audience'?'You have come a long way to speak before the governor.':'Please, help me find my way.']]);
  else if(n.id==='barnabas'){
   if(state.stage==='paphos-farewell')startDialogue([['BARNABAS','The governor has heard and believed. We will prepare for the next journey.'],['JOHN MARK','I will bring our belongings together.'],['NARRATION','Cyprus visit complete. The voyage toward Perga continues in the next segment.']],()=>this.set('paphos-ready'));
   else startDialogue([['BARNABAS',state.stage==='paphos-ready'?'Our next journey will take us toward Perga.':'The governor wishes to hear the word. Let us go to him.']]);
  }else if(n.id==='mark')startDialogue([['JOHN MARK','Our belongings are together. I am ready to help.']]);
  else startDialogue([['WORKER','I will help him find his way.']]);
 },
 blocked(x,y){return x<12||x>308||y<83||y>166||Chapter.rooms[state.room].obstacles.some(r=>x+5>r.x&&x-5<r.x+r.w&&y>r.y&&y-5<r.y+r.h)||this.people().some(n=>Math.hypot(x-n.x,y-n.y)<10);},
 tick(dt){const step=Math.min(dt,.1),before=state.paphosTime||0;
  if(['paphos-road','paphos-opposition','paphos-darkness'].includes(state.stage)){state.paphosTime=before+step;if(Math.floor(before)!==Math.floor(state.paphosTime))save();
   if(state.stage==='paphos-road'&&state.paphosTime>=5){switchJourney({...state,room:'paphos-district',stage:'paphos-arrival',paphosTime:0,x:36,y:145});}
   else if(state.stage==='paphos-opposition'&&state.paphosTime>=2)this.set('paphos-rebuke');
   else if(state.stage==='paphos-darkness'&&state.paphosTime>=3)this.set('paphos-belief');
  }else{const mover=this.people().find(n=>n.moving);if(mover)state.paphosRoam=(state.paphosRoam||0)+step;}
 },
 render(dt){const paused=modalOpen()||!$('#restart-confirm').hidden||$('#story-intro').open||index>=0||!ready;walking=false;
  if(!paused)this.tick(dt);
  if(state.stage==='paphos-road'){this.road();$('#hint').textContent='Across Cyprus · Salamis to Paphos';return;}
  if(!paused&&!this.locked()){const dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0),d=Math.hypot(dx,dy);if(d){const ox=player.x,oy=player.y;player.dir=facingDirection(dx,dy);if(!this.blocked(player.x+dx/d*49*dt,player.y))player.x+=dx/d*49*dt;if(!this.blocked(player.x,player.y+dy/d*49*dt))player.y+=dy/d*49*dt;const moved=Math.hypot(player.x-ox,player.y-oy);walking=moved>0;walkDistance+=moved;}}
  ctx.drawImage(this.background(state.room),0,0);const actors=this.people().map(n=>({y:n.y,draw:()=>drawResident(n,this.locked()?n.dir:Math.hypot(player.x-n.x,player.y-n.y)<35?facingDirection(player.x-n.x,player.y-n.y):n.dir)}));
  if(SaulAtlas)actors.push({y:player.y,draw:()=>actor(SaulAtlas,walking?[1,0,2,0][Math.floor(walkDistance/5)%4]:0,player.dir,player.x,player.y)});
  if(state.room==='paphos-residence')actors.push({y:97,draw:()=>this.desk(ctx)});actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
  if(state.stage==='paphos-darkness'){const n=this.people().find(n=>n.id==='elymas');ctx.fillStyle='#c6c5b873';ctx.fillRect(Math.round(n.x)-12,Math.round(n.y)-29,24,11);}
  const n=this.people().find(n=>Tarsus.near(n.x,n.y));$('#hint').textContent=paused?'':['paphos-rebuke','paphos-belief'].includes(state.stage)?'E · Continue the encounter':this.locked()?'':state.room==='paphos-district'&&Tarsus.near(215,86)?'E · Enter residence':state.room==='paphos-residence'&&Tarsus.near(160,167)?'E · Return to district':n?'E · Speak with '+n.name:'';
 },
 road(){const t=state.paphosTime||0,f=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(Math.round(x),y,w,h);};f(0,0,320,180,'#aababa');f(0,53,320,127,'#b8af86');for(let x=-60;x<400;x+=70){const px=x-(t*17)%70;f(px,52,64,18,'#8a9977');f(px+15,39,45,16,'#95a180');}f(0,111,320,48,'#cfb997');for(let x=-50;x<370;x+=32)f(x-(t*25)%32,132,12,2,'#b8a17f');for(const [x,type] of [[112,'barnabas'],[160,'paul'],[72,'mark']]){const pose=[1,0,2,0][Math.floor(t*8)%4];if(type==='paul'){if(SaulAtlas)actor(SaulAtlas,pose,2,x,136);}else drawResident({x,y:136,dir:2,moving:true,distance:t*39,...(type==='mark'?{johnMark:true}:{returnCast:0})},2);}ctx.fillStyle='#20353bd9';ctx.fillRect(62,17,196,24);ctx.fillStyle='#f0ddb6';ctx.font='11px Georgia';ctx.textAlign='center';ctx.fillText('Across Cyprus to Paphos',160,33);ctx.textAlign='start';},
 desk(g){const f=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h);};f(127,84,67,7,'#956b45');f(130,91,5,10,'#66472f');f(185,91,5,10,'#66472f');f(131,83,59,2,'#c5a16d');f(145,80,24,4,'#e8d6b0');f(143,79,3,6,'#8e6d44');f(169,79,3,6,'#8e6d44');},
 background(room){if(this.caches[room])return this.caches[room];const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d'),f=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h);};SceneryKit.paving(g,0,0,320,180,'courtyard');
  if(room==='paphos-district'){
   f(0,0,320,81,'#d4c3a2');f(0,0,320,12,'#a56b50');for(let x=0;x<320;x+=9)f(x,1,2,9,'#d19468');f(0,76,320,7,'#b19d78');for(let y=22;y<75;y+=12)f(0,y,320,1,'#c2af8c');
   for(const x of [24,91,274]){f(x,28,22,30,'#5c6b61');f(x-3,25,28,3,'#edd9ae');f(x+10,29,2,28,'#b8a57c');}
   // Door is centered beneath the pediment, with freestanding columns outside its opening.
   f(180,23,70,5,'#ead6af');f(187,18,56,5,'#d9c29a');f(196,13,38,5,'#ead6af');f(199,29,32,53,'#e6d0a4');f(204,33,22,49,'#65503b');for(let x=208;x<226;x+=5)f(x,35,1,46,'#95764e');
   for(const x of [182,242]){f(x,29,6,52,'#c0ae8a');f(x-3,28,12,4,'#f1dfb7');f(x-3,79,12,5,'#a99670');}f(194,84,43,3,'#efddb4');f(190,87,51,3,'#b5a17c');
   SceneryKit.basket(g,49,109);SceneryKit.jar(g,29,110,'#ae7952');f(272,107,30,5,'#ab8d60');f(275,112,4,9,'#745a3e');f(295,112,4,9,'#745a3e');f(0,133,320,2,'#baaa86');
  }else{
   f(0,0,320,78,'#cfbd9c');f(0,0,320,9,'#785a45');f(0,64,320,12,'#9c6757');f(0,76,320,6,'#b3a07d');
   for(const x of [30,270]){f(x,25,18,30,'#566e69');f(x-3,22,24,4,'#ead5ad');f(x+8,27,2,27,'#bfb38d');}
   f(116,15,88,43,'#e2cda6');f(121,20,78,33,'#a88765');f(126,25,68,23,'#c8b58b');for(let x=130;x<190;x+=12){f(x,30,5,5,'#8b8d6a');f(x+4,37,5,5,'#ac7354');}
   f(113,105,94,53,'#a89472');f(117,109,86,45,'#d7c7a0');for(let x=120;x<201;x+=8){f(x,111,3,3,'#72847d');f(x,149,3,3,'#72847d');}for(let y=115;y<148;y+=8){f(120,y,3,3,'#72847d');f(199,y,3,3,'#72847d');}
   for(const x of [14,295]){f(x,83,10,11,'#a56f4d');f(x-3,70,16,15,'#75865a');f(x+1,65,10,11,'#8e9c6e');}f(143,170,34,10,'#554a3b');f(139,168,42,3,'#b9a780');
  }return this.caches[room]=c;
 }
};
Chapter.rooms['paphos-district']={name:'Paphos · Residence district',npcs:[],links:{},portals:{},obstacles:[{x:20,y:98,w:38,h:16},{x:272,y:107,w:30,h:14}]};
Chapter.rooms['paphos-residence']={name:'Paphos · Governor’s residence',npcs:[],links:{},portals:{},obstacles:[{x:127,y:84,w:67,h:17},{x:11,y:81,w:16,h:14},{x:292,y:81,w:16,h:14}]};
const prePaphosActive=MissionFive.active,prePaphosRender=MissionFive.render,prePaphosInteract=MissionFive.interact,prePaphosPeople=MissionFive.people,prePaphosObjective=Chapter.objective,prePaphosCyprusInteract=Cyprus.interact;
MissionFive.active=s=>prePaphosActive(s)||Paphos.active(s)&&['salamis-quay','salamis-synagogue','paphos-district','paphos-residence'].includes(s.room);
MissionFive.render=function(dt){if(Paphos.active(state))Paphos.render(dt);else prePaphosRender.call(this,dt);};
MissionFive.interact=function(){if(Paphos.active(state))Paphos.interact();else prePaphosInteract.call(this);};
MissionFive.people=function(){return Paphos.active(state)&&state.stage!=='paphos-road'?Paphos.people():prePaphosPeople.call(this);};
Cyprus.interact=function(){if(state.stage==='salamis-ready'&&this.people().some(n=>n.id==='barnabas'&&Tarsus.near(n.x,n.y))){Paphos.begin();return true;}return prePaphosCyprusInteract.call(this);};
Chapter.objective=s=>Paphos.active(s)?({'paphos-road':'Traveling across Cyprus to Paphos.','paphos-arrival':'Speak with the attendant beside the governor’s residence.','paphos-invited':'Enter the governor’s residence.','paphos-audience':'Speak with Sergius Paulus at the writing table.','paphos-opposition':'Elymas approaches to oppose the message.','paphos-rebuke':'Continue the encounter with Elymas.','paphos-darkness':'Elymas seeks someone to guide him.','paphos-belief':'Hear the governor’s response.','paphos-farewell':'Speak with Barnabas before preparing to leave Cyprus.','paphos-ready':'Cyprus visit complete · The journey toward Perga is next.'})[s.stage]:s.stage==='salamis-ready'?'Speak with Barnabas to continue across Cyprus.':prePaphosObjective(s);
