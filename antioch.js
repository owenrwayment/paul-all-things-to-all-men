// Antioch community opening. Local errands/conversations are dramatized.
const Antioch={
 time:0,cache:{},crowds:{},active:s=>!!s&&['antioch','antioch-house','antioch-court','relief-judea'].includes(s.room),
 start(){this.time=0;this.crowds={};switchJourney({...state,room:'antioch',stage:'antioch-arrival',x:34,y:136,heardWelcome:false,heardQuestion:false,antiochBarnabasWalk:null});},
 people(){
  const room=state.room;
  if(room==='relief-judea')return ReliefDelivery.people();
  if(!this.crowds[room])this.crowds[room]=room==='antioch-court'?
   [{id:'household',name:'Household representative',antiochCast:1,x:245,y:112,dir:1,route:[[224,96],[245,112]],pace:14,pause:3},
    {id:'water-carrier',name:'Courtyard resident',returnCast:1,x:78,y:102,dir:2,route:[[100,94],[78,94],[78,120],[55,122],[78,120]],pace:16,pause:2},
    {id:'stroller',name:'Passerby',antiochCast:0,x:220,y:155,dir:1,route:[[100,155],[222,155]],pace:19,pause:1},
    {id:'elder-court',name:'Courtyard elder',courtCast:0,x:110,y:90,dir:2,route:[[190,90],[110,90]],pace:13,pause:3},
    {id:'weaver-court',name:'Weaver',courtCast:1,x:280,y:128,dir:1,route:[[232,140],[280,128]],pace:16,pause:4}]:room==='antioch'?
   [{id:'barnabas',name:'Barnabas',returnCast:0,x:117,y:140,dir:1,route:[[147,149],[117,140]],pace:15,pause:3},
    {id:'vendor',name:'Market seller',antiochCast:0,x:72,y:112,dir:2,route:[[98,112],[72,112]],pace:13,pause:3},
    {id:'passer',name:'Passerby',antiochCast:1,x:275,y:142,dir:1,route:[[215,150],[170,145],[275,142]],pace:21,pause:1}]:
   [{id:'host',name:'Host',disciple:1,x:108,y:105,dir:2},
    {id:'newcomer',name:'New believer',antiochCast:0,x:222,y:118,dir:1,route:[[230,145],[211,135],[222,118]],pace:14,pause:3},
    {id:'neighbor',name:'Neighbor',antiochCast:1,x:76,y:137,dir:2,route:[[99,148],[76,137]],pace:14,pause:4},
    {id:'barnabas',name:'Barnabas',returnCast:0,x:164,y:102,dir:0,route:[[178,118],[155,132],[164,102]],pace:14,pause:4},
    {id:'agabus',name:'Agabus',disciple:0,x:250,y:96,dir:0},
    {id:'john-mark',name:'John Mark',johnMark:true,x:278,y:147,dir:1,route:[[252,149],[278,147]],pace:14,pause:3}];
  const walk=state.antiochBarnabasWalk;
  if(room==='antioch'&&walk){const n=this.crowds[room].find(n=>n.id==='barnabas');Object.assign(n,{x:walk.x,y:walk.y,dir:walk.dir,distance:walk.distance,moving:true});}
  return this.crowds[room].filter(n=>n.id!=='john-mark'||['relief-returned','chapter-four-complete'].includes(state.stage)).filter(n=>n.id!=='agabus'||this.reliefActive()).filter(n=>n.id!=='barnabas'||(room==='antioch')===(state.stage==='antioch-arrival'||!!walk));
 },
 walkBarnabas(dt){
  const w=state.antiochBarnabasWalk;if(!w)return;
  let budget=32*Math.min(dt,.1);
  const route=[[230,140],[230,70]];
  while(budget>0&&w.leg<route.length){const [x,y]=route[w.leg],dx=x-w.x,dy=y-w.y,d=Math.hypot(dx,dy),step=Math.min(d,budget);
   if(d){w.x+=dx/d*step;w.y+=dy/d*step;w.distance+=step;w.dir=facingDirection(dx,dy);}
   budget-=step;if(d<=step)w.leg++;
  }
  if(w.leg===route.length){state.antiochBarnabasWalk=null;save();}
 },
 drawPerson(n){
  if(n.id==='barnabas'&&state.room==='antioch'&&state.antiochBarnabasWalk){
   ctx.save();ctx.beginPath();ctx.rect(0,83,320,97);ctx.rect(220,29,21,54);ctx.clip();drawResident(n,n.dir);ctx.restore();
  }else drawResident(n,n.dir);
 },
 tick(dt){
  this.walkBarnabas(dt);
  const crowd=this.people();
  for(const n of crowd){
   if(n.id==='barnabas'&&state.antiochBarnabasWalk)continue;
   n.moving=false;
   const dx=player.x-n.x,dy=player.y-n.y;
   if(Math.hypot(dx,dy)<40){n.dir=facingDirection(dx,dy);continue;}
   if(!n.route)continue;
   if(n.pause>0){n.pause-=dt;continue;}
   const target=n.route[n.stop||0],tx=target[0]-n.x,ty=target[1]-n.y,d=Math.hypot(tx,ty);
   if(d<1){n.stop=((n.stop||0)+1)%n.route.length;n.pause=2.5;continue;}
   const step=Math.min(d,n.pace*Math.min(dt,.1)),x=n.x+tx/d*step,y=n.y+ty/d*step;
   const hit=C.rooms[state.room].obstacles.some(r=>x+5>r.x&&x-5<r.x+r.w&&y>r.y&&y-5<r.y+r.h);
   if(hit||Math.hypot(x-player.x,y-player.y)<16||crowd.some(o=>o!==n&&Math.hypot(x-o.x,y-o.y)<16)){n.wait=(n.wait||0)+dt;if(n.wait>2){n.stop=((n.stop||0)+1)%n.route.length;n.pause=1;n.wait=0;}continue;}
   n.wait=0;
   n.x=x;n.y=y;n.dir=facingDirection(tx,ty);n.distance=(n.distance||0)+step;n.moving=true;
  }
 },
 crossing(){
  const east=state.room==='antioch'&&player.x>310,west=state.room==='antioch-court'&&player.x<10;
  if(!east&&!west)return;
  state.room=east?'antioch-court':'antioch';player.x=east?18:302;player.y=136;
  updateUI();save();
 },
 enter(){state.room=state.room==='antioch'?'antioch-house':'antioch';player.x=state.room==='antioch'?230:160;player.y=state.room==='antioch'?105:157;updateUI();save();},
 interact(){
 if(ReliefDelivery.interact())return;
 if(state.stage==='antioch-year')return;
 if(state.room==='antioch'&&Tarsus.near(230,86)){if(state.stage==='antioch-arrival'){startDialogue([['PAUL','Barnabas is waiting by the avenue. I should speak with him first.']]);return;}this.enter();return;}
 if(state.room==='antioch-house'&&Tarsus.near(160,169)){this.enter();return;}
 const n=this.people().filter(n=>Tarsus.near(n.x,n.y)).sort((a,b)=>Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y))[0];if(!n)return;
 if(n.courtCast!==undefined){startDialogue([[n.courtCast===0?'COURTYARD ELDER':'WEAVER',n.courtCast===0?'People from many homes meet at this fountain. News travels quickly along the avenue.':'When the day’s work is done, there is time to sit together and hear how our neighbors fare.']]);return;}
 if(this.reliefActive()){this.reliefTalk(n);return;}
 if(state.room==='antioch-court'){startDialogue([[n.id==='household'?'HOUSEHOLD REPRESENTATIVE':'COURTYARD RESIDENT','The fountain is a welcome place to rest. The market and gathering house are along the avenue to the west.']]);return;}
 if(n.id==='barnabas'){
 if(state.stage==='antioch-arrival')startDialogue([['BARNABAS','Welcome to Antioch. Come and meet the believers in the house beneath the red awning. I will go inside and meet you there.'],['PAUL','Let us hear how we can serve them.']],()=>{state.antiochBarnabasWalk={x:n.x,y:n.y,dir:2,distance:0,leg:0};Tarsus.set('antioch-host');});
 else if(state.stage==='antioch-listen'&&state.heardWelcome&&state.heardQuestion){startDialogue([['BARNABAS','There is room here for both of us to teach and to serve.'],['PAUL','Then we will stay and work among them.']],()=>{this.time=0;Tarsus.set('antioch-year');});}
 else startDialogue([['BARNABAS',state.stage==='antioch-listen'?'Take time to listen to our neighbors. Each has something to share.':'The gathering house is beneath the red awning, across the avenue.']]);
 }else if(n.id==='host'){
 if(state.stage==='antioch-host')startDialogue([['HOST','Welcome, Paul. We are preparing a meal for the gathering. Could you collect the bread set aside by the market seller?'],['PAUL','Gladly.']],()=>Tarsus.set('antioch-bread'));
 else if(state.stage==='antioch-deliver')startDialogue([['HOST','Thank you. Set it here. Everyone will have a place at the table.'],['PAUL','I would like to meet the people who gather here.'],['HOST','Our neighbors would be glad to speak with you.']],()=>Tarsus.set('antioch-listen'));
 else startDialogue([['HOST',state.stage==='antioch-bread'?'The seller under the blue awning has the bread ready.':'You are welcome at our table, Paul.']]);
 }else if(n.id==='vendor')startDialogue([['MARKET SELLER',state.stage==='antioch-bread'?'Here is the bread for the gathering. Take it to the host, with my greetings.':'Bread, olives, and a place to exchange the news of the day.']],()=>{if(state.stage==='antioch-bread')Tarsus.set('antioch-deliver');});
 else if(n.id==='newcomer')startDialogue([['NEW BELIEVER','I grew up among the shrines of this city. Now I want to learn how to follow Jesus.'],['PAUL','We will learn together. Faith must shape how we treat the people around us.']],()=>{if(state.stage==='antioch-listen'){state.heardQuestion=true;updateUI();save();}});
 else if(n.id==='neighbor')startDialogue([['NEIGHBOR','We come from different homes and speak in different ways. Yet here we share one table.'],['PAUL','Then let us make room for those who are still outside it.']],()=>{if(state.stage==='antioch-listen'){state.heardWelcome=true;updateUI();save();}});
 else startDialogue([['TRAVELER','The avenue leads past the market. You will find the gathering house under the red awning.']]);
 },
 reliefActive(){return state.stage==='antioch-ready'||state.stage.startsWith('relief-');},
 reliefTalk(n){
  const say=(who,text)=>startDialogue([[who,text]]);
  if(n.id==='agabus'){
   if(state.stage==='antioch-ready')startDialogue([
    ['NARRATION','Prophets came from Jerusalem to Antioch. One of them was Agabus.',Story.source(11,'27','Paraphrase of')],
    ['AGABUS','The Spirit has shown that a severe famine is coming throughout the world.',Story.source(11,'28','Paraphrase of')],
    ['NARRATION','Acts records that this famine took place during the reign of Claudius.',Story.source(11,'28','Paraphrase of')],
    ['BARNABAS','Let us consider how we can help our brothers and sisters in Judea.'],
    ['NARRATION','The disciples decided that each would give according to their ability to help the believers in Judea.',Story.source(11,'29','Paraphrase of')],
    ['HOST','The market seller and a household in the fountain courtyard east of the avenue have offered contributions. Bring them here, and we will prepare the gift.']
   ],()=>{state.reliefMarket=false;state.reliefNeighbor=false;Tarsus.set('relief-collect');});
   else say('AGABUS','You have heard the warning. Encourage one another as you prepare to help.');
   return;
  }
  if(state.stage==='antioch-ready'){say(n.id==='barnabas'?'BARNABAS':n.id==='host'?'HOST':'PAUL','Agabus has arrived from Jerusalem. Let us hear him in the gathering house.');return;}
  const donor=n.id==='vendor'?'reliefMarket':n.id==='household'?'reliefNeighbor':null;
  if(donor){
   const who=n.id==='vendor'?'MARKET SELLER':'HOUSEHOLD REPRESENTATIVE';
   if(state.stage==='relief-collect'&&!state[donor])startDialogue([[who,n.id==='vendor'?'I have set aside part of my earnings. Take this purse for the believers in Judea.':'This is what our household can spare. Please add it to the gift.'],['PAUL','Thank you. We will carry your care with it.']],()=>{state[donor]=true;if(state.reliefMarket&&state.reliefNeighbor)Tarsus.set('relief-pack');else{updateUI();save();}});
   else say(who,'Our contribution is with you. May it bring help where it is needed.');
   return;
  }
  if(n.id==='host'){
   if(state.stage==='relief-pack')startDialogue([
    ['HOST','Both contributions are here. Let us count them together, wrap the purses, and secure them for the journey.'],
    ['NARRATION','Together they prepare the community’s gift for travel. The collection and packing details in this scene are dramatized.'],
    ['PAUL','Everything entrusted to us is ready.'],['HOST','Speak with Barnabas. You will carry our greetings as well as our help.']
   ],()=>Tarsus.set('relief-barnabas'));
   else say('HOST',state.stage==='relief-collect'?'Bring the contributions from the market seller and the household by the fountain east of the avenue. Each gives what they can.':'The gift is prepared. Barnabas is waiting here with you.');
   return;
  }
  if(n.id==='barnabas'){
   if(state.stage==='relief-barnabas')startDialogue([
    ['BARNABAS','We will carry this relief to the elders in Judea.'],['PAUL','Then the gift is ready for the journey.'],
    ['NARRATION','The disciples sent their relief to the elders through Barnabas and Saul.',Story.source(11,'30','Paraphrase of')],
    ['HOST','The gift is ready. Speak with Barnabas when you are ready to leave.']
   ],()=>Tarsus.set('relief-ready'));
   else if(state.stage==='relief-ready')ReliefDelivery.depart();
   else say('BARNABAS',state.stage==='relief-ready'?'Our gift is ready. The journey to Judea is the next part of our work.':'Let us prepare the community’s gift with the host before setting out.');
   return;
  }
  if(n.id==='neighbor'){say('NEIGHBOR','The household by the fountain has offered a gift. Follow the avenue east to the courtyard.');return;}
  if(state.room==='antioch-court'){say('COURTYARD RESIDENT','The household representative is beside the eastern bench. The avenue is to the west.');return;}
  say(n.id==='newcomer'?'NEW BELIEVER':'TRAVELER','We are learning to care for people beyond our own city.');
 },
 fountain(){
  const f=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  f(122,107,76,31,'#938d73');f(126,103,68,34,'#d6c7a0');f(130,107,60,24,'#4c7779');
  f(133,110,54,17,'#76a8a1');f(127,131,66,7,'#b2a681');f(127,131,66,2,'#ead8af');
  f(156,86,8,35,'#b4b59a');f(152,83,16,5,'#e2d3ad');f(158,89,2,27,'#e8d9b6');
  f(149,100,22,4,'#d7cba7');f(151,104,2,15,'#b2dbcc');f(168,104,2,15,'#b2dbcc');
  f(137,116,10,1,'#c9e3ce');f(174,123,9,1,'#c9e3ce');
 },
 drawRelief(){
  if(state.room!=='antioch-house'||!this.reliefActive()||state.stage==='antioch-ready'||state.reliefDelivered)return;
  // Contributions sit on the existing rear table: no new collision footprint.
  const packed=['relief-barnabas','relief-ready'].includes(state.stage);
  for(const [i,has] of [state.reliefMarket,state.reliefNeighbor].entries())if(has){
   const x=155+i*12;ctx.fillStyle=packed?'#9e8660':'#8e5739';ctx.fillRect(x,69,8,6);
   ctx.fillStyle=packed?'#e3c996':'#d6aa65';ctx.fillRect(x+3,68,2,8);ctx.fillRect(x+1,71,6,1);
  }
 },
 background(room){if(this.cache[room])return this.cache[room];const canvas=document.createElement('canvas');canvas.width=320;canvas.height=180;const c=canvas.getContext('2d'),f=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 SceneryKit.paving(c,0,0,320,180,'courtyard');
 const border=(x,y,w,h)=>{f(x,y,w,h,'#555f63');f(x+2,y+2,w-4,h-4,'#b9aa82');for(let px=x+4;px<x+w-4;px+=6){f(px,y+3,3,2,'#66878b');f(px,y+h-5,3,2,'#66878b');}};
 if(room==='antioch-court'){
 f(0,0,320,76,'#d4c3a1');f(0,0,320,10,'#b97852');
 for(let y=16;y<70;y+=12){f(0,y,320,1,'#bda586');for(let x=(y%24?8:24);x<320;x+=37)f(x,y,1,12,'#e4d1ac');}
 for(const x of [48,144,240]){f(x,22,32,46,'#ac8059');f(x+3,25,26,43,'#e7d2aa');f(x+7,30,18,38,'#52615a');f(x+10,27,12,5,'#52615a');}
 f(0,72,320,7,'#c0a67a');f(0,73,320,2,'#efdbb6');f(0,79,320,4,'#7e7f66');
 border(0,125,110,22);border(112,88,96,66);border(210,125,110,22);
 for(const x of [30,252]){f(x,101,38,5,'#b89c72');f(x+3,106,4,10,'#786347');f(x+31,106,4,10,'#786347');}
 // Pergola shade and timber beams over the eastern seating area.
 f(233,44,70,5,'#776346');for(let x=236;x<302;x+=9)f(x,41,4,12,'#9b8057');f(235,49,3,35,'#8c714f');f(299,49,3,35,'#8c714f');
 for(const [x,y] of [[17,91],[301,92]]){f(x-7,y-5,14,8,'#a66a49');f(x-9,y-19,18,15,'#687f4c');f(x-5,y-24,12,10,'#8e9d5b');}
 SceneryKit.jar(c,285,155,'#b77951');
 }else if(room==='antioch'){
 // Warm plaster, brick trim, broad arcade, and colored mosaic avenue.
 f(0,0,320,76,'#d4c3a1');f(0,0,320,10,'#bd7f54');for(let x=0;x<320;x+=10){f(x,1,8,3,'#e0aa76');f(x+4,6,8,2,'#955f46');}
 for(let x=9;x<320;x+=51){f(x,17,35,51,'#a87956');f(x+3,20,29,48,'#ead6ae');f(x+7,26,21,42,'#56615a');f(x+10,23,15,5,'#56615a');f(x+9,28,3,36,'#a8a78a');f(x+6,65,23,3,'#d6bd8c');}
 f(0,72,320,7,'#c0a67a');f(0,72,320,2,'#f0d9b0');f(0,79,320,4,'#7e7f66');
 for(const x of [-5,46,97,148,199,250,301]){f(x,30,13,5,'#f0d9b0');f(x+3,35,7,40,'#d4c8a3');f(x+3,36,2,38,'#f3e2bf');f(x+9,36,1,38,'#9f967d');f(x-1,75,15,6,'#e3cfa4');}
 border(0,125,320,22);for(let x=4;x<320;x+=10){f(x,132,5,6,'#749394');f(x+5,132,5,6,'#dbccb0');}
 // Replace the entire fifth arch bay (213..247), centered at x230.5.
 // The doorway repeats the arcade's stepped arch and reaches the pavement.
 f(213,17,35,66,'#a87956');f(216,20,29,63,'#ead6ae');
 f(220,26,21,57,'#303b34');f(223,23,15,5,'#303b34');
 f(220,29,4,52,'#795a3e');f(224,29,2,52,'#9b7c50');
 f(227,29,12,52,'#394238');
 f(216,81,29,4,'#e4c99b');f(214,85,33,3,'#c6ad83');f(217,88,27,2,'#e6d1a8');
 // Market canopy retained; house canopy raised above the doorway's headroom.
 for(const [x,w,y,color,light] of [[25,73,45,'#356975','#6c9893'],[209,43,14,'#944f44','#c48260']]){
  f(x,y,w,15,color);for(let px=x+2;px<x+w;px+=9)f(px,y+1,3,13,light);
  f(x,y+15,w,3,'#524e40');f(x+1,y+18,2,83-y-18,'#796044');f(x+w-3,y+18,2,83-y-18,'#796044');
 }
 f(30,85,63,9,'#9d774d');f(30,85,63,2,'#e1b77a');f(34,94,4,11,'#65513b');f(86,94,4,11,'#65513b');
 for(let x=37;x<90;x+=10){f(x,80,8,5,'#d9b87a');f(x+2,79,4,1,'#efcf92');f(x+3,82,1,2,'#ad8752');}
 SceneryKit.jar(c,143,94,'#b6714b');SceneryKit.jar(c,290,98,'#c38a57');SceneryKit.basket(c,23,112);
 f(262,88,17,8,'#965d43');f(265,78,12,13,'#667e4b');f(259,80,9,7,'#8b9d5e');f(270,73,9,12,'#7d9257');
 f(23,161,42,4,'#b5a07b');f(26,165,4,6,'#796b51');f(58,165,4,6,'#796b51');
 }else{
 f(0,0,320,76,'#e0cba6');f(0,61,320,15,'#ad6651');f(0,61,320,3,'#dc9d71');f(0,75,320,6,'#a58d67');
 for(const x of [36,250]){f(x,17,32,35,'#4e696a');f(x+2,19,28,3,'#f2ddb0');for(let sx=x+6;sx<x+30;sx+=7)f(sx,22,2,29,'#bdab80');}
 border(105,108,105,48);for(let y=114;y<151;y+=7)for(let x=111;x<205;x+=7)f(x,y,6,6,((x+y)%2)?'#a98c66':'#c5ae80');
 f(126,75,66,13,'#a27b4c');f(126,75,66,2,'#d2ad72');f(130,88,4,8,'#6a563b');f(184,88,4,8,'#6a563b');
 SceneryKit.jar(c,147,75,'#b77951');SceneryKit.basket(c,171,75);
 f(26,99,37,5,'#b19a72');f(29,104,4,8,'#78664a');f(55,104,4,8,'#78664a');f(259,119,32,5,'#b19a72');f(262,124,4,7,'#78664a');f(285,124,4,7,'#78664a');
 SceneryKit.jar(c,292,91,'#b77951');f(9,80,14,9,'#aa6d4a');f(9,67,15,14,'#73864f');f(14,61,9,12,'#9ba565');
 f(0,169,142,11,'#a48e6c');f(178,169,142,11,'#a48e6c');f(142,169,36,11,'#e4cfaa');
 }return this.cache[room]=canvas;
 },
 render(dt){
 if(ReliefDelivery.render(dt))return;
 const paused=modalOpen()||!$('#restart-confirm').hidden||$('#story-intro').open||index>=0||!ready;walking=false;
 if(state.stage==='antioch-year'){
 if(!paused)this.time+=dt;ctx.fillStyle='#101c22';ctx.fillRect(0,0,320,180);ctx.fillStyle='#f0dfbb';ctx.textAlign='center';ctx.font='12px Georgia';ctx.fillText('For a whole year',160,70);ctx.font='9px Georgia';ctx.fillText('Barnabas and Paul taught among the believers.',160,91);ctx.fillText('In Antioch, the disciples were first called Christians.',160,108);ctx.fillStyle='#b9aa87';ctx.fillText('Acts 11:26 · Paraphrase',160,133);ctx.textAlign='start';if(this.time>5){Tarsus.set('antioch-ready');journeyMemory.antiochCommunityComplete=true;storeJourney();}return;
 }
 if(!paused){const dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);if(dx||dy){player.dir=facingDirection(dx,dy);const len=Math.hypot(dx,dy),ox=player.x,oy=player.y;if(!Tarsus.blocked(player.x+dx/len*49*dt,player.y))player.x+=dx/len*49*dt;if(!Tarsus.blocked(player.x,player.y+dy/len*49*dt))player.y+=dy/len*49*dt;const d=Math.hypot(player.x-ox,player.y-oy);walking=d>0;walkDistance+=d;}}
 if(!paused){this.crossing();this.tick(dt);}
 ctx.drawImage(this.background(state.room),0,0);this.drawRelief();if(typeof SaulAtlas!=='undefined'&&SaulAtlas){const actors=this.people().map(n=>({y:n.y,draw:()=>this.drawPerson(n)}));actors.push({y:player.y,draw:()=>actor(SaulAtlas,walking?[1,0,2,0][Math.floor(walkDistance/5)%4]:0,player.dir,player.x,player.y)});if(state.room==='antioch-court')actors.push({y:137,draw:()=>this.fountain()});actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());}
 let hint='';if(!paused){if(state.room==='antioch'&&player.x>285&&player.y>122&&player.y<150)hint='Walk east · Fountain courtyard';else if(state.room==='antioch-court'&&player.x<35&&player.y>122&&player.y<150)hint='Walk west · Mosaic avenue';else if(state.room==='antioch'&&Tarsus.near(230,86))hint='E · Enter gathering house';else if(state.room==='antioch-house'&&Tarsus.near(160,169))hint='E · Return to avenue';else{const n=this.people().find(n=>Tarsus.near(n.x,n.y));if(n)hint='E · Speak with '+n.name;}}$('#hint').textContent=hint;
 }
};
Chapter.rooms.antioch={name:'Antioch · Mosaic avenue',npcs:[],links:{},portals:{},obstacles:[{x:30,y:85,w:63,h:20},{x:135,y:83,w:16,h:14},{x:282,y:85,w:16,h:14},{x:259,y:87,w:21,h:10},{x:16,y:104,w:14,h:10},{x:23,y:160,w:42,h:11}]};
Chapter.rooms['antioch-court']={name:'Antioch · Fountain courtyard',npcs:[],links:{west:'antioch'},portals:{},obstacles:[{x:122,y:103,w:76,h:35},{x:30,y:101,w:38,h:15},{x:252,y:101,w:38,h:15},{x:9,y:83,w:17,h:10},{x:292,y:83,w:17,h:10},{x:277,y:144,w:16,h:13}]};
Chapter.rooms['antioch-house']={name:'Antioch · Gathering house',npcs:[],links:{},portals:{},obstacles:[{x:126,y:75,w:66,h:21},{x:26,y:99,w:37,h:13},{x:259,y:119,w:32,h:12},{x:284,y:81,w:16,h:13},{x:9,y:80,w:16,h:10}]};
Object.assign(Tarsus.objectives,{'antioch-arrival':'Meet Barnabas on the avenue.','antioch-host':'Visit the gathering house under the red awning and speak with the host.','antioch-bread':'Collect bread from the market seller beneath the blue awning.','antioch-deliver':'Bring the bread to the host in the gathering house.','antioch-listen':'Speak with the new believer and the neighbor, then return to Barnabas inside.','antioch-year':'A year of teaching in Antioch.','antioch-ready':'Hear Agabus in the gathering house.','relief-collect':'Collect the gifts from the market seller and the household in the fountain courtyard east of the avenue, in either order.','relief-pack':'Bring both contributions to the host in the gathering house.','relief-barnabas':'The gift is packed. Speak with Barnabas.','relief-ready':'Speak with Barnabas to depart for Judea.'});
Tarsus.stages.push('antioch-arrival','antioch-host','antioch-bread','antioch-deliver','antioch-listen','antioch-year','antioch-ready','relief-collect','relief-pack','relief-barnabas','relief-ready');
const antiochObjective=Chapter.objective;
Chapter.objective=s=>s.stage==='relief-collect'?(s.reliefMarket?'Collect the household’s contribution in the fountain courtyard east of the avenue.':s.reliefNeighbor?'Collect the market seller’s contribution on the avenue.':Tarsus.objectives[s.stage]):s.stage==='antioch-listen'?(s.heardWelcome&&s.heardQuestion?'Speak with Barnabas inside the gathering house.':s.heardWelcome?'Speak with the new believer.':s.heardQuestion?'Speak with the neighbor.':Tarsus.objectives[s.stage]):antiochObjective(s);

// Reusable Antioch cast: source columns both face right; mirror the left column.
const AntiochCast={atlas:null};
loadCastSheet('assets/antioch-residents-v1.png',6,(source,frames)=>{
 const sheet=document.createElement('canvas');sheet.width=96;sheet.height=192;
 const c=sheet.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 for(let person=0;person<2;person++)for(let dir=0;dir<4;dir++){
  const idle=frames[person*12+dir],profile=dir===1||dir===2;
  const width=Math.max(profile?12:16,Math.min(profile?16:20,Math.round(30*idle.w/idle.h*1.08)));
  for(let pose=0;pose<3;pose++){
   const b=frames[person*12+pose*4+dir],w=Math.min(23,Math.round(width*(b.w/b.h)/(idle.w/idle.h)));
   c.save();c.translate(dir*24+(dir===1?24:0),(person*3+pose)*32);if(dir===1)c.scale(-1,1);
   c.drawImage(source,b.x,b.y,b.w,b.h,Math.floor((24-w)/2),1,w,30);c.restore();
  }
 }
 hardAlpha(c,96,192);AntiochCast.atlas=sheet;
});
loadReturnPortraits('assets/antioch-portraits-v1.png',['ANTIOCH MAN','ANTIOCH WOMAN']);

const CourtyardCast={atlas:null};
loadCastSheet('assets/antioch-courtyard-residents-v1.png',6,(source,frames)=>{
 const sheet=document.createElement('canvas');sheet.width=96;sheet.height=192;
 const c=sheet.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 for(let person=0;person<2;person++)for(let dir=0;dir<4;dir++){
  const idle=frames[person*12+dir],profile=dir===1||dir===2;
  const width=Math.max(profile?12:16,Math.min(profile?16:20,Math.round(30*idle.w/idle.h*1.08)));
  for(let pose=0;pose<3;pose++){
   const b=frames[person*12+pose*4+dir],w=Math.min(23,Math.round(width*(b.w/b.h)/(idle.w/idle.h)));
   c.save();c.translate(dir*24+(dir===1?24:0),(person*3+pose)*32);if(dir===1)c.scale(-1,1);
   c.drawImage(source,b.x,b.y,b.w,b.h,Math.floor((24-w)/2),1,w,30);c.restore();
  }
 }
 hardAlpha(c,96,192);CourtyardCast.atlas=sheet;
});
loadReturnPortraits('assets/antioch-courtyard-portraits-v1.png',['COURTYARD ELDER','WEAVER']);



// Chapter 4 relief visit. Route, household staging and dialogue are dramatized.
const ReliefDelivery={
 time:0,
 people(){return [{id:'elder',name:'Judean elder',disciple:0,x:142,y:105,dir:0},{id:'barnabas',name:'Barnabas',returnCast:0,x:92,y:146,dir:2},{id:'mark',name:'John Mark',johnMark:true,x:260,y:112,dir:1}];},
 depart(){startDialogue([['BARNABAS','Let us carry the gift to the elders in Judea.'],['NARRATION','Barnabas and Saul set out with the relief sent by the disciples.',Story.source(11,'29-30','Paraphrase of')]],()=>{this.time=0;Tarsus.set('relief-outbound');});},
 move(room,stage,x,y){this.time=0;switchJourney({...state,room,stage,x,y});},
 interact(){
  if(['relief-outbound','relief-homeward'].includes(state.stage))return true;
  if(state.stage==='relief-returned'||state.stage==='chapter-four-complete'){
   if(state.room==='antioch-house'&&Tarsus.near(160,169)){Antioch.enter();return true;}
   if(state.room==='antioch'&&Tarsus.near(230,86)){Antioch.enter();return true;}
   const n=Antioch.people().find(n=>Tarsus.near(n.x,n.y));if(!n)return true;
   if(state.stage==='relief-returned'&&n.id==='host')startDialogue([
    ['HOST','Welcome home. How were our brothers and sisters?'],['PAUL','The elders received the gift. Your care reached them.'],
    ['BARNABAS','John Mark has come with us. There is still much to learn and to do together.'],
    ['NARRATION','Having completed their service, Barnabas and Saul returned, bringing John, also called Mark.',Story.source(12,'25','Paraphrase of')],
    ['NARRATION','Chapter 4 complete · Called Together. The next chapter begins with the community in Antioch.']
   ],()=>{journeyMemory.chapterFourComplete=true;Tarsus.set('chapter-four-complete');journeyMemory.tarsus={...state};storeJourney();});
   else if(n.id==='john-mark')startDialogue([['JOHN MARK','I am glad to be here with you. There is much for me to learn.']]);
   else startDialogue([['PAUL',state.stage==='relief-returned'?'Let us tell the host that the gift has been delivered.':'Our service in Judea is complete. For now, we are together again in Antioch.']]);
   return true;
  }
  if(state.room!=='relief-judea')return false;
  if(state.stage==='relief-deliver'&&Tarsus.near(216,108)){
   startDialogue([['PAUL','These are the contributions entrusted to us by the disciples in Antioch.'],['JUDEAN ELDER','We receive their gift with gratitude. It will help our brothers and sisters in need.'],['NARRATION','The relief was delivered to the elders through Barnabas and Saul.',Story.source(11,'30','Paraphrase of')]],()=>{state.reliefDelivered=true;Tarsus.set('relief-mark');});return true;
  }
  const n=this.people().filter(n=>Tarsus.near(n.x,n.y)).sort((a,b)=>Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y))[0];if(!n)return true;
  if(n.id==='elder')startDialogue([['JUDEAN ELDER',state.reliefDelivered?'Carry our thanks to those who remembered us.':'Welcome. Set the community’s gift on the table beside the lamp, and we will receive it together.']],()=>{if(state.stage==='relief-arrived')Tarsus.set('relief-deliver');});
  else if(n.id==='mark')startDialogue([['JOHN MARK',state.reliefDelivered?'I am John, also called Mark. I would like to return with you and help.':'Welcome. The elder is waiting to receive you.'],['PAUL',state.reliefDelivered?'Come with us to Antioch.':'Let us speak with him.']],()=>{if(state.stage==='relief-mark')Tarsus.set('relief-return');});
  else if(state.stage==='relief-return')startDialogue([['BARNABAS','Our service here is finished. Let us return to Antioch with John Mark.']],()=>{this.time=0;Tarsus.set('relief-homeward');});
  else startDialogue([['BARNABAS',state.reliefDelivered?'John Mark would like to speak with us before we return.':'Let us speak with the elder and deliver the gift.']]);
  return true;
 },
 render(dt){
  const paused=modalOpen()||!$('#restart-confirm').hidden||$('#story-intro').open||index>=0||!ready;
  if(['relief-outbound','relief-homeward'].includes(state.stage)){
   if(!paused)this.time+=dt;
   const returning=state.stage==='relief-homeward';ctx.fillStyle='#142329';ctx.fillRect(0,0,320,180);ctx.textAlign='center';ctx.fillStyle='#efdcb4';ctx.font='14px Georgia';ctx.fillText(returning?'Returning to Antioch':'The journey to Judea',160,69);ctx.font='9px Georgia';ctx.fillText(returning?'Their service completed, they traveled home.':'Carrying the community’s gift to the elders.',160,94);ctx.fillStyle='#b9b39e';ctx.fillText('Travel condensed · Route and staging dramatized',160,120);ctx.textAlign='start';$('#hint').textContent='';
   if(this.time>=4&&!paused)this.move(returning?'antioch-house':'relief-judea',returning?'relief-returned':'relief-arrived',returning?160:70,returning?151:136);
   return true;
  }
  if(state.room!=='relief-judea')return false;
  walking=false;
  if(!paused){const dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0),d=Math.hypot(dx,dy);if(d){const ox=player.x,oy=player.y;player.dir=facingDirection(dx,dy);if(!Tarsus.blocked(player.x+dx/d*49*dt,player.y))player.x+=dx/d*49*dt;if(!Tarsus.blocked(player.x,player.y+dy/d*49*dt))player.y+=dy/d*49*dt;const moved=Math.hypot(player.x-ox,player.y-oy);walkDistance+=moved;walking=moved>0;}}
  if(backgrounds.upperRoom)ctx.drawImage(backgrounds.upperRoom,0,0);
  if(state.reliefDelivered){ctx.fillStyle='#b58b58';ctx.fillRect(210,89,12,7);ctx.fillStyle='#e3c994';ctx.fillRect(215,88,2,9);}
  const actors=this.people().map(n=>({y:n.y,draw:()=>drawResident(n,Tarsus.near(n.x,n.y)?facingDirection(player.x-n.x,player.y-n.y):n.dir)}));if(SaulAtlas)actors.push({y:player.y,draw:()=>actor(SaulAtlas,walking?[1,0,2,0][Math.floor(walkDistance/5)%4]:0,player.dir,player.x,player.y)});actors.sort((a,b)=>a.y-b.y).forEach(n=>n.draw());
  const near=this.people().find(n=>Tarsus.near(n.x,n.y));$('#hint').textContent=paused?'':state.stage==='relief-deliver'&&Tarsus.near(216,108)?'E · Deliver the relief':near?'E · Speak with '+near.name:'';
  return true;
 }
};
Chapter.rooms['relief-judea']={name:'Jerusalem · Relief visit',npcs:[],links:{},portals:{},obstacles:Chapter.rooms.upperRoom.obstacles};
Tarsus.stages.push('relief-outbound','relief-arrived','relief-deliver','relief-mark','relief-return','relief-homeward','relief-returned','chapter-four-complete');
Object.assign(Tarsus.objectives,{'relief-outbound':'Carrying the relief to Judea.','relief-arrived':'Speak with the elder in the Jerusalem household.','relief-deliver':'Place the offering on the table beside the lamp.','relief-mark':'Speak with John Mark beside the eastern wall.','relief-return':'Speak with Barnabas to return to Antioch.','relief-homeward':'Returning to Antioch with John Mark.','relief-returned':'Tell the host in the gathering house that the gift was delivered.','chapter-four-complete':'Chapter 4 complete · Called Together. Chapter 5 is next.'});


const JohnMarkCast={atlas:null};
loadCastSheet('assets/john-mark-v1.png',3,(source,frames)=>{
 const sheet=document.createElement('canvas');sheet.width=96;sheet.height=96;
 const c=sheet.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 for(let person=0;person<1;person++)for(let dir=0;dir<4;dir++){
  const idle=frames[person*12+dir],profile=dir===1||dir===2;
  const width=Math.max(profile?12:16,Math.min(profile?16:20,Math.round(30*idle.w/idle.h*1.08)));
  for(let pose=0;pose<3;pose++){
   const b=frames[person*12+pose*4+dir],w=Math.min(23,Math.round(width*(b.w/b.h)/(idle.w/idle.h)));
   c.save();c.translate(dir*24+(dir===1?24:0),(person*3+pose)*32);if(dir===1)c.scale(-1,1);
   c.drawImage(source,b.x,b.y,b.w,b.h,Math.floor((24-w)/2),1,w,30);c.restore();
  }
 }
 hardAlpha(c,96,96);JohnMarkCast.atlas=sheet;
});
loadReturnPortraits('assets/john-mark-portrait-v1.png',['JOHN MARK']);


// Illustrated portrait refresh; world animations and identities are unchanged.
loadReturnPortraits('assets/paul-portrait-v2.png',['PAUL']);
loadReturnPortraits('assets/disciple-elder-portrait-v2.png',['DISCIPLE']);
loadReturnPortraits('assets/community-host-portrait-v2.png',['HOST']);
