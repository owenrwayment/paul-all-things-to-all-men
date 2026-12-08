// Chapter 4 opening. Workshop errands are dramatized; Barnabas's invitation follows Acts 11:25–26.
const Tarsus={
 stages:['tarsus-years','tarsus-work','tarsus-cloth','tarsus-deliver','tarsus-arrival','tarsus-invite','tarsus-leave','tarsus-end'],time:0,barnabasX:12,cache:{},
 active(s){return !!s&&['tarsus','tarsus-workshop','antioch','antioch-house','antioch-court','relief-judea'].includes(s.room)&&this.stages.includes(s.stage);},
 start(){this.time=0;this.barnabasX=12;switchJourney({...C.initial(),room:'tarsus',stage:'tarsus-years',x:65,y:126,merchant:true,listener:true,discussion:true,finished:true});},
 set(stage){state.stage=stage;updateUI();save();},
 objectives:{'tarsus-years':'Tarsus · Years later.','tarsus-work':'Enter the workshop beneath the blue awning and speak with the worker.','tarsus-cloth':'Collect the folded cloth from the rear workbench.','tarsus-deliver':'Bring the cloth to the traveler beside the street fountain.','tarsus-arrival':'Barnabas is approaching along the street.','tarsus-invite':'Speak with Barnabas.','tarsus-leave':'Follow Barnabas east to travel to Antioch.','tarsus-end':'Tarsus opening complete · The Antioch continuation is still to come. You can revisit chapters on the map.'},
 people(){if(Antioch.active(state))return Antioch.people();if(state.room==='tarsus-workshop')return [{id:'worker',name:'Worker',returnCast:1,x:98,y:108,dir:2}];return [{id:'traveler',name:'Traveler',returnCast:2,x:231,y:126,dir:1},...(['tarsus-arrival','tarsus-invite','tarsus-leave','tarsus-end'].includes(state.stage)?[{id:'barnabas',name:'Barnabas',returnCast:0,x:state.stage==='tarsus-leave'?(state.barnabasDeparture??184):this.barnabasX,y:143,dir:2,moving:state.stage==='tarsus-arrival'||state.stage==='tarsus-leave',distance:state.stage==='tarsus-leave'?(state.barnabasDeparture??184):this.barnabasX}]:[])];},
 blocked(x,y){const gate=y>=125&&y<=147;if(x<(state.room==='antioch-court'&&gate?4:12)||x>(state.stage==='tarsus-leave'?335:state.room==='antioch'&&gate?316:308)||y<83||y>166)return true;return C.rooms[state.room].obstacles.some(r=>x+5>r.x&&x-5<r.x+r.w&&y>r.y&&y-5<r.y+r.h)||this.people().some(n=>n.x<320&&Math.hypot(x-n.x,y-n.y)<10);},
 near(x,y){return Math.hypot(player.x-x,player.y-y)<26;},
 door(){state.room=state.room==='tarsus'?'tarsus-workshop':'tarsus';player.x=state.room==='tarsus'?103:160;player.y=state.room==='tarsus'?105:155;updateUI();save();},
 interact(){
 if(Antioch.active(state)){Antioch.interact();return;}
 if(state.stage==='tarsus-leave')return;
 if(['tarsus-years','tarsus-arrival','tarsus-end'].includes(state.stage))return;
 if(state.room==='tarsus'&&this.near(103,86)||state.room==='tarsus-workshop'&&this.near(160,169)){this.door();return;}
 if(state.room==='tarsus-workshop'&&state.stage==='tarsus-cloth'&&this.near(219,91)){startDialogue([['PAUL','These pieces are ready. I will take them to the traveler.']],()=>this.set('tarsus-deliver'));return;}
 const n=this.people().find(n=>this.near(n.x,n.y));if(!n)return;
 if(n.id==='worker')startDialogue([['WORKER',state.stage==='tarsus-work'?'The traveler by the fountain needs his cloth before he sets out. The folded pieces are on the rear bench.':'The folded cloth is on the rear bench. The traveler is outside, by the fountain.']],()=>{if(state.stage==='tarsus-work')this.set('tarsus-cloth');});
 if(n.id==='traveler')startDialogue([['TRAVELER',state.stage==='tarsus-deliver'?'Thank you, Paul. This will serve us well on the road.':'I am waiting for the cloth from the workshop.']],()=>{if(state.stage==='tarsus-deliver'){this.barnabasX=12;this.set('tarsus-arrival');}});
 if(n.id==='barnabas')startDialogue([['BARNABAS','Paul! I have been looking for you. Many in Antioch have turned to the Lord.'],['PAUL','Tell me about them.'],['BARNABAS','There is much to teach, and much we can do together. Come with me to Antioch.',Story.source(11,'25-26','Dramatized dialogue based on')],['PAUL','Then let us go.']],()=>{state.barnabasDeparture=184;this.set('tarsus-leave');});
 },
 background(room){if(this.cache[room])return this.cache[room];const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d'),f=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
 f(0,0,320,180,'#696f6b');
 // Uneven slate paving, kept at the game's native pixel scale.
 for(let y=70;y<180;y+=9)for(let x=-15+(y%2)*11;x<320;x+=23){let n=Math.abs(x*17+y*13)%5;f(x,y,21,8,['#8b9186','#969b8e','#7f877f','#a0a393','#858e88'][n]);f(x+2,y,17,1,'#b3b4a1');f(x+20,y+3,1,5,'#59665f');f(x,y,2,2,'#696f6b');f(x+19,y+6,2,2,'#696f6b');if(n===2){f(x+7,y+3,1,2,'#6d7770');f(x+8,y+5,3,1,'#6d7770');}if(n===4)f(x+13,y+4,3,1,'#b6baa7');}
 if(room==='tarsus'){
 f(0,0,320,73,'#a7ae9b');f(0,4,320,6,'#d9d3b4');
 for(let b=0;b<3;b++){let x=b*111;f(x+3,14,101,56,'#c0bfa5');for(let y=18;y<67;y+=10){f(x+4,y,98,1,'#9b9e89');for(let k=x+8+(y%20);k<x+100;k+=24)f(k,y,1,10,'#d9d4b8');}f(x,0,108,16,'#965b44');for(let tx=x;tx<x+108;tx+=8){f(tx,1,2,13,'#c08058');f(tx,14,7,2,'#693f35');}for(let wx=x+18;wx<x+95;wx+=45){f(wx,29,15,23,'#4a554e');f(wx+2,30,11,3,'#e1d5b4');f(wx+7,32,1,20,'#bd9a70');}}
 f(0,72,320,8,'#b6baa7');f(0,80,320,3,'#515e59');f(0,74,320,2,'#e2dcc0');
 f(89,43,28,40,'#35443d');f(91,46,24,37,'#5a5946');for(let x=93;x<115;x+=5)f(x,48,1,32,'#8f7a54');
 f(79,43,48,5,'#203f4c');for(let x=80;x<128;x+=8){f(x,45,7,13,'#4e7880');f(x,57,7,3,'#244b58');}f(81,59,2,24,'#795c3e');f(125,59,2,24,'#795c3e');
 for(const x of [19,54,151,187,286]){f(x,32,13,5,'#e2d9b8');f(x+3,37,7,41,'#c7c6ac');f(x+3,38,2,38,'#eee2c3');f(x+9,39,1,39,'#929c8f');f(x-2,78,17,5,'#d2cdb0');}
 // Raised fountain basin and low street fixtures.
 f(248,101,36,15,'#526a67');f(245,98,42,5,'#d4c8a3');f(245,113,42,6,'#9aa18d');f(249,103,34,7,'#77a7a1');f(262,88,7,19,'#b8bca5');f(259,85,13,4,'#e0d2ad');f(251,106,8,1,'#b9d8c2');
 SceneryKit.jar(g,37,99,'#ad754f');SceneryKit.basket(g,177,96);SceneryKit.jar(g,301,99,'#b5885c');
 f(20,151,30,6,'#9a8260');f(23,157,3,7,'#65533d');f(44,157,3,7,'#65533d');
 }else{
 f(0,0,320,75,'#c7b899');for(let y=8;y<73;y+=12){f(0,y,320,1,'#a39278');for(let x=(y%24?5:20);x<320;x+=29)f(x,y,1,12,'#daccad');}
 f(0,0,320,9,'#534e3d');for(let x=12;x<320;x+=60)f(x,0,6,76,'#77664a');
 f(49,26,30,31,'#364b48');f(51,28,26,2,'#e7d6b0');for(let x=55;x<78;x+=7)f(x,29,2,26,'#a29570');
 f(178,73,92,16,'#8a6b45');f(178,73,92,3,'#bf9964');for(const x of [182,259])f(x,89,5,12,'#564934');
 for(let i=0;i<3;i++){f(205+i*2,69-i*4,30,4,['#aeb9b0','#ded5b6','#b8c6be'][i]);f(206+i*2,69-i*4,26,1,'#f0dfbb');}
 f(31,105,28,30,'#79694c');for(let x=34;x<58;x+=4)f(x,107,1,25,'#d0b587');f(29,103,32,4,'#b28d58');
 SceneryKit.basket(g,278,125);SceneryKit.jar(g,282,91,'#ad754f');f(0,169,142,11,'#665945');f(178,169,142,11,'#665945');f(142,169,36,11,'#c2b292');
 }return this.cache[room]=c;},
 render(dt){
 if(typeof modalOpen!=='function')return;
 if(Antioch.active(state)){Antioch.render(dt);return;}
 if(state.stage==='tarsus-end'){Antioch.start();return;}
 if(['tarsus-invite','tarsus-end'].includes(state.stage))this.barnabasX=184;
 const paused=modalOpen()||!$('#restart-confirm').hidden||$('#story-intro').open||index>=0||!ready;walking=false;
 if(state.stage==='tarsus-years'){if(!paused)this.time+=dt;ctx.fillStyle='#080b10';ctx.fillRect(0,0,320,180);ctx.fillStyle='#f0e6cf';ctx.textAlign='center';ctx.font='14px Georgia';ctx.fillText('Years later',160,81);ctx.font='10px Georgia';ctx.fillText('Tarsus',160,102);ctx.textAlign='start';if(this.time>3.5)this.set('tarsus-work');return;}
 if(!paused&&state.stage!=='tarsus-end'){
 if(state.stage==='tarsus-arrival'){this.barnabasX=Math.min(184,this.barnabasX+32*dt);if(this.barnabasX===184)this.set('tarsus-invite');}
 else {let dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);if(dx||dy){player.dir=facingDirection(dx,dy);let d=Math.hypot(dx,dy),ox=player.x,oy=player.y;if(!this.blocked(player.x+dx/d*49*dt,player.y))player.x+=dx/d*49*dt;if(!this.blocked(player.x,player.y+dy/d*49*dt))player.y+=dy/d*49*dt;let distance=Math.hypot(player.x-ox,player.y-oy);walkDistance+=distance;walking=distance>0;}}
 if(state.stage==='tarsus-leave'){state.barnabasDeparture=Math.min(340,(state.barnabasDeparture??184)+38*dt);if(state.room==='tarsus'&&player.x>331&&state.barnabasDeparture>=337){journeyMemory.tarsusOpeningComplete=true;storeJourney();Antioch.start();return;}}
 }
 ctx.drawImage(this.background(state.room),0,0);if(typeof SaulAtlas!=='undefined'&&SaulAtlas){const pose=walking?[1,0,2,0][Math.floor(walkDistance/5)%4]:0;const actors=this.people().map(n=>({y:n.y,draw:()=>drawResident(n,n.dir)}));actors.push({y:player.y,draw:()=>actor(SaulAtlas,pose,player.dir,player.x,player.y)});actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());}
 let hint='';if(!paused&&!['tarsus-arrival','tarsus-leave','tarsus-end'].includes(state.stage)){if(state.room==='tarsus'&&this.near(103,86))hint='E · Enter workshop';else if(state.room==='tarsus-workshop'&&this.near(160,169))hint='E · Return to street';else if(state.room==='tarsus-workshop'&&state.stage==='tarsus-cloth'&&this.near(219,91))hint='E · Collect cloth';else {const n=this.people().find(n=>this.near(n.x,n.y));if(n)hint='E · Speak with '+n.name;}}$('#hint').textContent=hint;
 }
};
Chapter.rooms.tarsus={name:'Tarsus · Colonnaded street',npcs:[],links:{},portals:{},obstacles:[{x:245,y:93,w:42,h:26},{x:19,y:149,w:32,h:15},{x:27,y:85,w:19,h:15},{x:169,y:84,w:18,h:15},{x:292,y:85,w:18,h:15}]};
Chapter.rooms['tarsus-workshop']={name:'Tarsus · Cloth workshop',npcs:[],links:{},portals:{},obstacles:[{x:178,y:73,w:92,h:18},{x:29,y:103,w:32,h:32},{x:269,y:112,w:24,h:17}]};
const beforeTarsusRestore=Chapter.restored,beforeTarsusObjective=Chapter.objective;
Chapter.restored=v=>Tarsus.active(v)?{...Chapter.initial(),...v,x:Number.isFinite(v.x)?Math.max(12,Math.min(308,v.x)):65,y:Number.isFinite(v.y)?Math.max(83,Math.min(166,v.y)):126,escort:false,stage:v.stage==='tarsus-arrival'?'tarsus-arrival':v.stage}:beforeTarsusRestore(v);
Chapter.objective=s=>Tarsus.active(s)?(s.room==='tarsus-workshop'&&s.stage==='tarsus-work'?'Speak with the worker beside the loom.':Tarsus.objectives[s.stage]):beforeTarsusObjective(s);
