'use strict';
const Damascus={
 atlas:null,
 props(){
  return [...DamascusDecor.props(),...[[574,358],[636,465]].map(([x,y])=>({y,draw:c=>SceneryKit.tree(c,x,y,true)}))];
 },
 blocked(x,y){
  if(x<12||x>Journey.cityWidth-13||y<12||y>Journey.cityHeight-12)return true;
  if(DamascusDecor.items.some(p=>Math.abs(x-p.x)<DamascusDecor.halfWidth(p.kind)&&y>p.y-4&&y<p.y+5))return true;
  return C.rooms[Journey.city].obstacles.some(r=>x+5>r.x&&x-5<r.x+r.w&&y>r.y&&y-5<r.y+r.h);
 },
 background(){
  const canvas=document.createElement('canvas');canvas.width=Journey.cityWidth;canvas.height=Journey.cityHeight;
  drawDamascusDistrict(canvas.getContext('2d'));return canvas;
 },
 nearHouse(){return Math.hypot(player.x-Journey.houseDoor.x,player.y-Journey.houseDoor.y)<22;},
 hint(){
  if(state.stage==='city-paul'&&state.paulMission===5&&Math.hypot(player.x-680,player.y-115)<23)return 'E · Meet the disciples at the wall house';
  if(state.stage==='city-paul'&&PaulTeaching.nearDoor())return 'E · Enter the synagogue';
  if(this.nearHouse()&&state.stage==='city-paul')return 'E · Return to the house';
  if(this.nearHouse()&&state.stage==='city-house')return 'E · Enter the house of Judas';
  if(this.nearHouse()&&state.stage==='city-search')return 'E · Knock at the courtyard house';
  return '';
 },
 tick(){
  if(state.stage!=='city-call')return;
  startDialogue([
   Story.narration('Meanwhile, elsewhere in Damascus, the Lord called to a disciple named Ananias in a vision.',9,'10'),
   ['ANANIAS','Behold, I am here, Lord.',Story.source(9,'10','KJV excerpt ·')],
   Story.narration('The Lord directed him to the street called Straight. At the house of Judas he was to ask for Saul of Tarsus, who was praying.',9,'11')
  ],()=>{state.stage='city-search';});
 },
 interact(){
  if(state.stage==='city-paul'){if(state.paulMission===5&&Math.hypot(player.x-680,player.y-115)<23){switchJourney({...state,room:Journey.escape,stage:'escape-ready',x:132,y:68});return;}if(PaulTeaching.nearDoor()){PaulTeaching.enter();return;}if(this.nearHouse()){switchJourney({...state,room:Journey.house,stage:'house-paul',x:160,y:153});return;}const n=nearest();if(n)startDialogue([[n.name.toUpperCase(),state.paulMission===5?'The disciples are waiting at the wall house in the northeast. Follow the northern lane east to the blue window.':state.paulMission===4?'Return to the house of Judas. The disciples have news for you.':state.paulMission>=1?'The synagogue is north of Straight Street, just west of the wide garden passage. Look for the two columns and the scroll sign.':'Ananias is waiting at the house of Judas. Some of the disciples would like to meet you.',Story.source(9,'19-20','Dramatized dialogue based on')]]);return;}
  if(state.stage==='city-house'&&this.nearHouse()){switchJourney({...state,room:Journey.house,stage:'house-meeting',x:160,y:153});canvas.animate([{opacity:0},{opacity:1}],{duration:600});return;}
  if(state.stage==='city-search'&&this.nearHouse()){
   startDialogue([['ANANIAS','This is the house. I have come to ask for Saul of Tarsus.',Story.source(9,'11','Dramatized dialogue based on')]],
    ()=>{state.stage='city-house';});
   return;
  }
  const resident=nearest();
  const directions={
   'street-seller':'Looking for Judas? Ask the dyer in the northern lane. Take the next broad alley north, then follow the lane east.',
   'dyer':'Judas lives by the southern fountain courtyard. Return to Straight Street, go east to the wide garden passage, then turn south.',
   'water-carrier':'The house east of this fountain belongs to Judas. Look for the blue hanging, two arched windows, and a jar on each side of the door.'
  };
  if(resident)startDialogue([[resident.name.toUpperCase(),directions[resident.id]]]);
 }
};
loadCastSheet('assets/ananias-v1.png',3,(src,frames)=>{
 const atlas=document.createElement('canvas');atlas.width=96;atlas.height=96;
 const c=atlas.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 frames.forEach((b,i)=>{
  const w=Math.min(23,Math.round(31*b.w/b.h*(i%4===1||i%4===2?1.28:1.16)));
  c.drawImage(src,b.x,b.y,b.w,b.h,(i%4)*24+Math.floor((24-w)/2),Math.floor(i/4)*32,w,31);
 });
 hardAlpha(c,96,96);Damascus.atlas=atlas;
});
const JudasHouse={
 motion:null,saul:null,
 residents(){
  if(Journey.isPaul(state)){
   const ananias={id:'ananias-house',name:'Ananias',x:91,y:138,row:0,dir:1};
   return [ananias,...this.disciples()];
  }
  const p=this.saul||{x:state.stage==='house-rest'?58:state.stage==='house-baptized'?88:215,y:state.stage==='house-rest'?119:state.stage==='house-baptized'?96:103};
  return [{id:'saul-house',name:'Saul',row:0,...p}];
 },
 disciples(){
  const leaving=this.motion?.kind==='disciples-leave', entering=this.motion?.kind==='disciples-enter';
  if(state.paulMission>=5&&!leaving)return [];
  return [116,149].map((seatX,i)=>{
   const n={id:i?'house-listener':'house-disciple',name:i?'Listener':'Disciple',disciple:i,x:seatX,y:102,row:2};
   if(!entering&&!leaving)return n;
   const doorX=i?166:154;
   const innerLength=Math.hypot(doorX-seatX,52),length=innerLength+52;
   const progress=Math.max(0,Math.min(length,(this.motion.time-i*.45)*46));
   const distance=leaving?length-progress:progress;
   const t=Math.max(0,distance-52)/innerLength;
   n.x=doorX+(seatX-doorX)*t;
   n.y=distance<52?206-distance:154-52*t;
   n.moving=progress>0&&progress<length;
   n.distance=progress;
   n.dir=leaving?0:3;
   return n;
  }).filter(n=>n.y<201);
 },
 begin(kind,steps,done){this.motion={kind,steps,done,time:0};keys.clear();},
 tick(dt){
  const m=this.motion;if(!m)return;m.time+=dt;
  if(m.kind==='disciples-enter'||m.kind==='disciples-leave'){
   if(m.time>=3){this.motion=null;m.done();updateUI();save();}
   return;
  }
  if(!this.saul)this.saul={...this.residents()[0]};
  const step=m.steps[0];
  if(step){const p=step.who==='player'?player:this.saul,dx=step.x-p.x,dy=step.y-p.y,d=Math.hypot(dx,dy),amount=Math.min(d,36*dt);
   p.dir=facingDirection(dx,dy);p.moving=d>.1;p.distance=(p.distance||0)+amount;
   if(d>.1){p.x+=dx/d*amount;p.y+=dy/d*amount;if(p===player){walking=true;walkDistance+=amount;}}else m.steps.shift();
  }else if(m.kind==='healing'&&m.time<2.2){player.dir=2;this.saul.dir=0;}
  else{this.saul.moving=false;this.motion=null;m.done();updateUI();save();}
 },
 background(){
  const cv=document.createElement('canvas');cv.width=320;cv.height=180;
  const c=cv.getContext('2d'),f=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  f(0,0,320,180,'#554b3c');f(9,12,302,153,'#d5be94');
  for(let y=58;y<166;y+=10)for(let x=12;x<307;x+=16){f(x,y,14,8,(x+y)%3?'#c5ae86':'#d7c29b');f(x,y,14,1,'#e2cea9');}
  f(10,12,300,43,'#e7d5b1');f(10,53,300,5,'#ac916b');
  for(let x=22;x<310;x+=48){f(x,12,5,42,'#a7875f');f(x,12,2,42,'#c3a77d');}
  f(130,18,40,29,'#9b805b');f(134,20,32,25,'#6f9690');f(148,20,3,25,'#d6bd90');f(134,31,32,2,'#d6bd90');
  f(122,60,58,48,'#d6c7a15c');
  f(181,65,63,19,'#79573c');f(185,65,55,14,'#d5c4a0');f(222,66,17,10,'#f0dfb9');
  f(186,75,35,5,'#66807b');f(186,80,3,6,'#725039');f(237,80,3,6,'#725039');
  f(173,88,77,41,'#936747');f(176,91,71,35,'#ba9467');
  for(let x=180;x<245;x+=8){f(x,94,3,2,'#e0bf83');f(x,121,3,2,'#e0bf83');}
  f(31,66,44,20,'#a18559');f(34,68,38,15,'#557e7a');f(35,68,36,2,'#9cb9a3');
  f(34,126,45,20,'#8c633e');f(34,126,45,3,'#c29a63');f(38,145,3,6,'#65472f');f(72,145,3,6,'#65472f');
  f(43,132,11,5,'#e3c58a');f(45,131,7,2,'#efd6a0');SceneryKit.jar(c,65,140,'#b87e50');
  SceneryKit.jar(c,280,76,'#af7950');SceneryKit.basket(c,275,143);
  f(142,163,36,9,'#90704e');f(145,164,30,3,'#ead4ac');return cv;
 },
 nearSaul(){return Math.hypot(player.x-215,player.y-103)<29;},
 hint(target){
  if(state.stage==='house-rest')return 'E · Continue as Paul';
  if(state.stage==='house-paul')return player.y>147&&Math.abs(player.x-160)<24?'E · Step into Damascus':target?'E · Speak with '+target.name:'';
  if(state.stage==='house-baptized')return Math.hypot(player.x-91,player.y-138)<28?'E · Share a meal':'';
  return this.nearSaul()?'E · Speak with Saul':'';
 },
 interact(){
  if(this.motion)return;
  if(state.stage==='house-rest'){const p=this.residents()[0];switchJourney({...state,stage:'house-paul',x:p.x,y:p.y});this.begin('disciples-enter',[],()=>{});return;}
  if(state.stage==='house-paul'){if(player.y>147&&Math.abs(player.x-160)<24)switchJourney({...state,room:Journey.city,stage:'city-paul',cityVersion:2,x:706,y:425});else if(nearest())PaulTeaching.gathering();return;}
  if(state.stage==='house-meeting'&&this.nearSaul()){
   this.begin('healing',[{who:'player',x:196,y:103}],()=>startDialogue([
    ['ANANIAS','Brother Saul, Jesus, who appeared to you on the road, has sent me so that you may see again and be filled with the Holy Spirit.',Story.source(9,'17','Condensed paraphrase ·')],
    Story.narration('Ananias laid his hands on Saul. Immediately something like scales fell from his eyes, and he could see again.',9,'17-18'),
    ['SAUL','I can see you, brother.',Story.source(9,'18','Dramatized dialogue based on')]
   ],()=>{state.stage='house-healed';canvas.animate([{opacity:.3},{opacity:1}],{duration:700});}));
  }else if(state.stage==='house-healed'&&this.nearSaul()){
   this.begin('basin',[{who:'player',x:196,y:115},{who:'saul',x:88,y:103},{who:'player',x:110,y:115}],()=>startDialogue([Story.narration('Saul arose and was baptized.',9,'18')],()=>{state.stage='house-baptized';}));
  }else if(state.stage==='house-baptized'&&Math.hypot(player.x-91,player.y-138)<28){
   this.begin('meal',[{who:'saul',x:88,y:112},{who:'saul',x:58,y:112},{who:'saul',x:58,y:119},{who:'player',x:91,y:138}],()=>startDialogue([['ANANIAS','Come, brother. There is food here for you.',Story.source(9,'19','Dramatized dialogue based on')],Story.narration('Saul ate and regained his strength. He stayed with the disciples in Damascus for several days.',9,'19')],()=>{state.stage='house-rest';}));
  }
 }
};


const PaulTeaching={
 nearDoor(){return Math.hypot(player.x-400,player.y-234)<22;},
 enter(){
  if(!state.paulMission){startDialogue([['DISCIPLE','Ananias is gathering the disciples at the house of Judas. Meet us there first.',Story.source(9,'19','Dramatized dialogue based on')]]);return;}
  switchJourney({...state,room:Journey.synagogue,stage:'synagogue-paul',x:160,y:154});
 },
 gathering(){
  if(state.paulMission>=3){ChapterTwoEnd.continueStory();return;}
  if(state.paulMission>=1){startDialogue([['ANANIAS','The synagogue is on the north side of Straight Street, west of the garden passage. We will meet you there.',Story.source(9,'19-20','Dramatized dialogue based on')]]);return;}
  startDialogue([
   ['ANANIAS','Brothers and sisters, welcome Saul. The Lord sent me to him, and his sight has been restored.',Story.source(9,'17-19','Dramatized dialogue based on')],
   ['DISCIPLE','We had heard why you were coming. It will take time to understand this change. Come and stay among us.',Story.source(9,'19-21','Dramatized dialogue based on')],
   ['SAUL','I came here to bind those who followed Jesus. Now I want to tell what I have learned of him.',Story.source(9,'20-21','Dramatized dialogue based on')],
   ['ANANIAS','Come to the synagogue on the north side of Straight Street. Look for two columns and a scroll above the door.',Story.source(9,'20','Dramatized dialogue based on')]
  ],()=>{state.paulMission=1;state.paulResponses={};});
 },
 hint(){
  if(player.y>147&&Math.abs(player.x-160)<24)return 'E · Return to Straight Street';
  if(state.paulMission===1&&Math.hypot(player.x-160,player.y-98)<25)return 'E · Address the gathering';
  return '';
 },
 interact(){
  if(player.y>147&&Math.abs(player.x-160)<24){switchJourney({...state,room:Journey.city,stage:'city-paul',cityVersion:2,x:400,y:242});return;}
  if(state.paulMission===1&&Math.hypot(player.x-160,player.y-98)<25){player.dir=0;
   startDialogue([
    Story.narration('Saul began proclaiming Jesus in the synagogues, saying that he is the Son of God.',9,'20'),
    ['SAUL','Jesus is the Son of God.',Story.source(9,'20','Condensed paraphrase ·')],
    ['SYNAGOGUE LISTENER','Is this not the man who attacked those who called on this name? Did he not come here to take them away as prisoners?',Story.source(9,'21','Condensed paraphrase ·')],
    ['SAUL','I was wrong to persecute those who followed him. The Jesus I opposed met me on the road.',Story.source(9,'3-6,20','Dramatized dialogue based on')]
   ],()=>{state.paulMission=2;state.paulResponses={};});return;
  }
  const n=nearest();if(!n)return;
  if(state.paulMission===3&&n.id==='syn-disciple'){ChapterTwoEnd.beginArabia();return;}
  const disciple=n.id==='syn-disciple',key=disciple?'disciple':'listener';
  if(state.paulMission<2){startDialogue([[n.name.toUpperCase(),'We are ready to listen. Come to the reading table.',Story.source(9,'20','Dramatized dialogue based on')]]);return;}
  startDialogue([[n.name.toUpperCase(),disciple?'Your words surprised us. Stay with us, brother. We want to hear more.':'I remember why you came to Damascus. I am not persuaded by this sudden change.',Story.source(9,'21-22','Dramatized dialogue based on')]],()=>{
   state.paulResponses={...state.paulResponses,[key]:true};
   if(state.paulMission===2&&state.paulResponses.disciple&&state.paulResponses.listener){
    startDialogue([Story.narration('Saul grew stronger in his teaching, showing that Jesus is the Christ. His message stirred debate in Damascus.',9,'22')],()=>{state.paulMission=3;});
   }
  });
 },
 background(){
  const cv=document.createElement('canvas');cv.width=320;cv.height=180;const c=cv.getContext('2d');
  const f=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  f(0,0,320,180,'#5f5743');f(10,13,300,154,'#d7c39b');
  for(let y=56;y<166;y+=10)for(let x=14;x<306;x+=16){f(x,y,Math.min(14,306-x),8,'#d0bb92');f(x,y,Math.min(14,306-x),1,'#e9d8b3');}
  f(11,13,298,42,'#e8d8b6');f(11,52,298,5,'#bca37c');
  for(const x of [34,272]){f(x,17,14,35,'#ac926a');f(x+2,19,10,31,'#698c86');f(x+6,19,2,31,'#d0b68b');}
  f(128,17,64,33,'#94724e');f(132,20,56,27,'#665039');
  for(const y of [24,37]){f(132,y+8,56,2,'#bd996b');for(const x of [137,162]){f(x,y,18,6,'#dfcda3');f(x+2,y+1,14,1,'#f4e5c2');f(x,y-1,3,8,'#ae8758');f(x+15,y-1,3,8,'#ae8758');f(x+8,y,2,6,'#997951');}}
  f(127,60,66,24,'#b59b72');f(132,63,56,17,'#8d6744');f(132,63,56,3,'#d1ac73');
  f(145,64,30,8,'#eedfb9');f(143,63,3,10,'#ac8658');f(174,63,3,10,'#ac8658');
  for(const y of [91,135])for(const x of [28,247]){f(x,y,45,12,'#9d7950');f(x,y,45,3,'#d4b47e');f(x+3,y+10,4,5,'#755538');f(x+38,y+10,4,5,'#755538');}
  for(const x of [17,297]){f(x,48,6,113,'#c6b28a');f(x-3,48,12,4,'#ead8b0');f(x-3,158,12,4,'#e7d3a7');}
  SceneryKit.jar(c,218,61,'#b27b50');f(142,164,36,7,'#a58962');f(144,164,32,2,'#f1ddb4');
  return cv;
 }
};

