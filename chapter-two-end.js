'use strict';
const DiscipleCast={atlas:null,
 draw(c,person,x,y,dir=0,moving=false,distance=0){if(!this.atlas)return;const pose=moving?[1,0,2,0][Math.floor((distance||0)/5)%4]:0;c.drawImage(this.atlas,dir*24,(person*3+pose)*32,24,32,Math.round(x)-12,Math.round(y)-30,24,32);}
};
loadCastSheet('assets/damascus-disciples-v1.png',6,(src,frames)=>{
 const out=document.createElement('canvas');out.width=96;out.height=192;const c=out.getContext('2d');
 frames.forEach((b,i)=>{const person=Math.floor(i/12),dir=i%4,pose=Math.floor(i/4)%3;
  // Male left walking profiles have a mixed body direction in the source; mirror the complete right profile.
  const frame=person===0&&dir===1?frames[i+1]:b,w=Math.min(23,Math.round(31*frame.w/frame.h*1.08));
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(person===0&&dir===1){c.translate(dir*24+24,0);c.scale(-1,1);c.drawImage(src,frame.x,frame.y,frame.w,frame.h,Math.floor((24-w)/2),(person*3+pose)*32,w,31);}
  else c.drawImage(src,frame.x,frame.y,frame.w,frame.h,dir*24+Math.floor((24-w)/2),(person*3+pose)*32,w,31);
  c.restore();
 });hardAlpha(c,96,192);DiscipleCast.atlas=out;
});
const ChapterTwoEnd={
 lowerTime:0,
 gal(){return {book:'gal',chapter:1,verses:'17',label:'Adapted from Galatians 1:17 · Artistic setting'};},
 beginArabia(){
  startDialogue([['NARRATION','Paul later recalled that he went into Arabia and then returned to Damascus.',this.gal()]],()=>switchJourney({...state,room:Journey.arabia,stage:'arabia-intro',x:32,y:132}));
 },
 continueStory(){
  if(state.paulMission===3){this.beginArabia();return;}
  if(state.paulMission===4){startDialogue([
   Story.narration('After many days, a plot against Saul became known. The city gates were being watched day and night.',9,'23-24'),
   ['DISCIPLE','We cannot take you through the gates. Come to the wall house in the northeast, at the east end of the northern lane. Look for its blue upper window.',Story.source(9,'25','Dramatized dialogue based on')]
  ],()=>{
   state.paulMission=5;
   JudasHouse.begin('disciples-leave',[],()=>{});
  });return;}
  startDialogue([['ANANIAS','The wall house is in the northeast, at the east end of the northern lane. The disciples are waiting there.',Story.source(9,'25','Dramatized dialogue based on')]]);
 },
 tick(){
  if(state.stage==='arabia-intro')startDialogue([['NARRATION','Away from Damascus, Paul traveled into Arabia.',this.gal()]],()=>{state.stage='arabia-walk';});
  if(state.stage==='arabia-walk'&&player.x>=334){
   state.stage='arabia-return';save();
  }
  if(state.stage==='arabia-return')startDialogue([['NARRATION','In time, Paul returned to Damascus.',this.gal()],Story.narration('Back in Damascus, many days passed. Saul learned that his life was in danger.',9,'23-24')],()=>switchJourney({...state,room:Journey.house,stage:'house-paul',paulMission:4,x:160,y:153}));
 },
 interact(){
  if(state.stage==='escape-ready'&&Math.abs(player.x-160)<33){
   startDialogue([['DISCIPLE','The rope is secure. Climb into the basket; we will lower you beyond the wall.',Story.source(9,'25','Dramatized dialogue based on')],['WOMAN DISCIPLE','We have the ropes. Keep still as we lower you.',Story.source(9,'25','Dramatized dialogue based on')]],()=>{state.stage='escape-lowering';this.lowerTime=0;});
  }
  if(state.stage==='escape-complete')openJourney();
 },
 arabiaBackground(){
  const cv=document.createElement('canvas');cv.width=320;cv.height=180;const c=cv.getContext('2d'),f=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  f(0,0,320,180,'#c3a377');f(0,0,320,62,'#9fbbbd');f(252,18,13,13,'#f0dab0');
  for(let x=0;x<320;x+=4){const y=48+Math.round(14*Math.sin(x/27)+7*Math.cos(x/13));f(x,y,4,91-y,'#a7987b');const near=76+Math.round(12*Math.cos(x/41));f(x,near,4,118-near,'#b99367');}
  for(let x=0;x<320;x++){const y=127+Math.round(7*Math.sin(x/48));f(x,y,1,24,'#dfc59a');}
  for(let i=0;i<350;i++){const x=i*79%320,y=90+i*37%90;f(x,y,2,1,i%3?'#af9069':'#e4cda4');}
  for(const [x,y] of [[35,108],[124,98],[194,161],[267,103]]){f(x,y,24,7,'#997655');f(x+3,y-5,17,7,'#c2a179');f(x+5,y-5,11,2,'#e1bf91');}
  return cv;
 },
 renderEscape(dt){
  const active=ready&&!modalOpen()&&index<0&&$('#restart-confirm').hidden;
  if(active&&state.stage==='escape-ready'){
   const dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
   player.x=Math.max(125,Math.min(180,player.x+dx*49*dt));player.y=76;
  }
  if(active&&state.stage==='escape-lowering'){
   this.lowerTime=Math.min(4,this.lowerTime+dt);
   if(this.lowerTime>=4){state.stage='escape-landed';save();}
  }
  if(active&&state.stage==='escape-landed')startDialogue([Story.narration('By night, the disciples lowered Saul in a basket through the wall. He escaped Damascus.',9,'25')],()=>{state.stage='escape-complete';state.paulMission=6;});
  const f=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h);};
  f(0,0,320,180,'#192c3f');for(let i=0;i<26;i++)f(i*47%320,7+i*19%79,1,1,'#c2c5ae');
  f(271,17,10,10,'#d3d5b5');f(0,158,320,22,'#55604e');
  // Continuous city wall behind the projecting wall house.
  f(0,65,320,100,'#656f66');
  for(let y=68;y<164;y+=10)for(let x=-18+(y%20?9:0);x<320;x+=18){f(x,y,16,8,'#7b8577');f(x,y,16,1,'#929c89');}
  f(0,62,320,5,'#a0a98f');
  for(let x=0;x<320;x+=24){f(x,53,13,10,'#889580');f(x,53,13,2,'#acb298');}
  f(0,158,320,7,'#4d5d53');
  f(80,28,160,137,'#7a8073');
  for(let y=30;y<164;y+=10)for(let x=81;x<239;x+=18){f(x,y,Math.min(16,240-x),8,'#919887');f(x,y,Math.min(16,240-x),1,'#abb19b');}
  f(75,25,170,5,'#b0b59e');for(let x=81;x<240;x+=24)f(x,17,13,9,'#969f8d');
  f(136,40,48,41,'#263e47');f(140,44,40,34,'#465c5b');f(100,76,120,5,'#babba0');f(102,81,116,3,'#657366');
  DiscipleCast.draw(ctx,0,116,76,2);DiscipleCast.draw(ctx,1,204,76,1);
  const lowered=['escape-landed','escape-complete'].includes(state.stage)?1:this.lowerTime/4,by=84+lowered*69;
  f(146,66,1,by-72,'#c9b889');f(174,66,1,by-72,'#c9b889');
  if(state.stage==='escape-ready')actor(SaulAtlas,0,2,player.x,76);
  else if(state.stage==='escape-complete')actor(SaulAtlas,0,2,201,161);
  else {ctx.save();ctx.beginPath();ctx.rect(146,by-31,29,25);ctx.clip();ctx.drawImage(SaulAtlas,0,0,24,32,148,by-31,24,32);ctx.restore();}
  f(145,by-12,30,3,'#d0ae73');f(148,by-9,24,12,'#a58252');f(151,by+3,18,2,'#775b3d');
  for(let y=by-7;y<by+3;y+=4)f(148,y,24,1,'#d0ac70');for(let x=151;x<171;x+=5)f(x,by-9,1,12,'#7d633f');
  $('#hint').textContent=!active?'':state.stage==='escape-ready'&&Math.abs(player.x-160)<33?'E · Climb into the basket':state.stage==='escape-complete'?'E · Journey map':'';
 }
};
