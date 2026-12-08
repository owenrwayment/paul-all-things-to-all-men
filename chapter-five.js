// Chapter 5 opening: Acts 13:1–5; dialogue and harbor staging dramatized.
const MissionFive={
 stages:['mission-gather','mission-pray','mission-mark','mission-leave','mission-road','mission-harbor','mission-ready','mission-boarding','mission-sailing','salamis-arrival','salamis-seek','salamis-word','salamis-teach','salamis-ready'],time:0,cache:null,
 active:s=>!!s&&['mission-house','mission-avenue','mission-court','mission-lane','seleucia','salamis-quay','salamis-street','salamis-synagogue'].includes(s.room)&&MissionFive.stages.includes(s.stage),
 start(){this.time=0;switchJourney({...Chapter.initial(),room:'mission-house',stage:'mission-gather',x:160,y:150,merchant:true,listener:true,discussion:true,finished:true});},
 set(stage){state.stage=stage;updateUI();save();},
 people(){
 if(Cyprus.rooms.includes(state.room))return Cyprus.people();
 let list=[];
 if(state.room==='mission-house')list=[{id:'host',name:'Community host',disciple:1,x:108,y:105,dir:0},...(['mission-gather','mission-pray'].includes(state.stage)?[{id:'barnabas',name:'Barnabas',returnCast:0,x:164,y:104,dir:0}]:[])];
 else if(state.room==='mission-avenue')list=[{id:'barnabas',name:'Barnabas',returnCast:0,x:117,y:140,dir:2}];
 else if(state.room==='mission-lane'&&state.stage==='mission-mark')list=[{id:'mark',name:'John Mark',johnMark:true,x:230,y:112,dir:1}];
 else if(state.room==='seleucia')list=[{id:'captain',name:'Shipmaster',courtCast:0,x:248,y:105,dir:0},{id:'barnabas',name:'Barnabas',returnCast:0,x:106,y:137,dir:2},{id:'mark',name:'John Mark',johnMark:true,x:75,y:151,dir:2}];
 if(state.stage==='mission-leave'&&state.room!=='seleucia'){
  if(!state.markFollow)state.markFollow={x:player.x-18,y:player.y,dir:2,distance:0,trail:[]};
  list.push({id:'mark',name:'John Mark',johnMark:true,...state.markFollow,following:true});
 }
 return list;
 },
 move(room,x,y){state.room=room;player.x=x;player.y=y;if(state.markFollow)Object.assign(state.markFollow,{x:x+(x<40?-12:x>280?12:0),y:y+(x>=40&&x<=280?8:0),trail:[],moving:false});updateUI();save();},
 cross(){if(player.y<125||player.y>147)return;
 const east={'mission-avenue':'mission-court','mission-court':'mission-lane'},west={'mission-court':'mission-avenue','mission-lane':'mission-court'};
 if(player.x>310&&east[state.room])this.move(east[state.room],18,136);
 else if(player.x<10&&west[state.room])this.move(west[state.room],302,136);
 },
 followMark(dt){if(state.stage!=='mission-leave')return;this.people();const m=state.markFollow;m.moving=false;const trail=m.trail,last=trail[trail.length-1];if(!last||Math.hypot(player.x-last.x,player.y-last.y)>=2)trail.push({x:player.x,y:player.y});let budget=49*Math.min(dt,.1);
 while(trail.length>10&&budget>0){const t=trail[0],dx=t.x-m.x,dy=t.y-m.y,d=Math.hypot(dx,dy),step=Math.min(d,budget);if(d){m.x+=dx/d*step;m.y+=dy/d*step;m.dir=facingDirection(dx,dy);m.distance+=step;m.moving=true;}budget-=step;if(d<=step)trail.shift();}
 },
 blocked(x,y){const gate=y>=125&&y<=147;return x<(gate&&['mission-court','mission-lane'].includes(state.room)?4:12)||x>(gate&&['mission-avenue','mission-court'].includes(state.room)?316:308)||y< (state.room==='seleucia'?96:83)||y>166||Chapter.rooms[state.room].obstacles.some(r=>x+5>r.x&&x-5<r.x+r.w&&y>r.y&&y-5<r.y+r.h)||this.people().some(n=>!n.following&&Math.hypot(x-n.x,y-n.y)<10);},
 interact(){
 if(Cyprus.interact())return;
 if(state.stage==='mission-road')return;
 if(state.room==='mission-house'&&Tarsus.near(160,169)){
  if(['mission-mark','mission-leave'].includes(state.stage))this.move('mission-avenue',230,105);
  else startDialogue([['PAUL','Let us finish praying with the community before we leave.']]);return;
 }
 if(state.room==='mission-avenue'&&Tarsus.near(230,86)){this.move('mission-house',160,155);return;}
 const n=this.people().filter(n=>Tarsus.near(n.x,n.y)).sort((a,b)=>Number(!!a.following)-Number(!!b.following)||Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y))[0];if(!n)return;
 if(n.id==='host'){
  if(state.stage==='mission-gather')startDialogue([
   ['NARRATION','Among the prophets and teachers in Antioch were Barnabas, Simeon called Niger, Lucius of Cyrene, Manaen, and Saul.',Story.source(13,'1','Paraphrase of')],
   ['HOST','We have gathered to worship, fast, and pray. Join us.'],
   ['NARRATION','While they were worshiping the Lord and fasting, the Holy Spirit called for Barnabas and Saul to be set apart for the work to which he had called them.',Story.source(13,'2','Paraphrase of')],
   ['HOST','Barnabas is waiting beside the table. We will pray with you before you go.']
  ],()=>this.set('mission-pray'));
  else startDialogue([['HOST','We will remember you in prayer as you go.']]);
 }else if(n.id==='barnabas'){
  if(state.stage==='mission-pray')startDialogue([['BARNABAS','Let us entrust this work to the Lord together.'],['NARRATION','After fasting and praying, they laid their hands on Barnabas and Saul and sent them off.',Story.source(13,'3','Paraphrase of')],['PAUL','We will go where the Lord leads us.'],['BARNABAS','Find John Mark in the residential lane east of the fountain courtyard. Bring him back; I will meet you on the avenue.']],()=>this.set('mission-mark'));
  else if(state.stage==='mission-leave'&&state.room==='mission-avenue')startDialogue([['BARNABAS','John is with us. Let us go down to Seleucia.'],['NARRATION','Sent out by the Holy Spirit, Barnabas and Saul went down to Seleucia.',Story.source(13,'4','Paraphrase of')]],()=>{state.markFollow=null;this.time=0;this.set('mission-road');});
  else if(state.stage==='mission-mark')startDialogue([['BARNABAS','Follow the avenue east through the fountain courtyard. John is waiting in the residential lane beyond it.']]);
  else if(state.stage==='mission-ready')startDialogue([['BARNABAS','The ship is ready for Cyprus. Meet us at the gangplank beside the mooring.']]);
  else startDialogue([['BARNABAS',state.room==='seleucia'?'Speak with the shipmaster by the mooring. We need passage to Cyprus.':'Let us pray with the community and speak with John before departing.']]);
 }else if(n.id==='mark'){
  if(state.stage==='mission-mark')startDialogue([['JOHN MARK','I am ready to help with the journey.'],['PAUL','Stay with us. We will serve and learn together.'],['NARRATION','John accompanied them as their helper.',Story.source(13,'5','Paraphrase of')]],()=>{state.markFollow={x:n.x,y:n.y,dir:1,distance:0,trail:[]};this.set('mission-leave');});
  else startDialogue([['JOHN MARK',state.room==='seleucia'?'I have our belongings ready for the ship.':'I am ready when you are.']]);
 }else if(n.id==='captain')startDialogue([['SHIPMASTER','Bound for Cyprus? This ship will take you across. Keep your belongings together and wait by the quay.'],['PAUL','There are three of us. We are ready.']],()=>{if(state.stage==='mission-harbor')this.set('mission-ready');});
 },
 lane(){if(this.laneCache)return this.laneCache;const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d'),f=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h);};SceneryKit.paving(g,0,0,320,180,'courtyard');
 for(const [x,w,k] of [[0,97,'#d2ba92'],[103,112,'#dbc6a0'],[221,99,'#c8b18d']]){f(x,0,w,80,k);f(x,0,w,13,'#a56549');for(let t=x;t<x+w;t+=8){f(t,2,2,9,'#d19463');f(t,11,7,2,'#794a38');}f(x,77,w,5,'#a18d6a');for(let y=23;y<73;y+=12)f(x,y,w,1,'#b7a080');}
 for(const x of [23,126,264]){f(x,26,22,25,'#5a685a');f(x-2,24,26,3,'#ead2a7');f(x+10,28,2,22,'#b7a47d');}
 f(176,34,28,48,'#dcbf90');f(180,38,20,44,'#70543b');for(let x=183;x<200;x+=5)f(x,39,1,42,'#9b7b50');f(177,82,26,3,'#e4cda4');
 // Short household awning, bench and travel bundle identify Mark's waiting spot.
 f(172,29,36,9,'#747d62');f(172,38,36,2,'#4f604e');f(243,104,42,5,'#b5996b');f(246,109,4,11,'#766044');f(278,109,4,11,'#766044');SceneryKit.basket(g,265,103);
 for(const x of [14,303]){f(x-6,99,13,8,'#a56a48');f(x-8,83,17,17,'#6d844e');f(x-3,77,11,11,'#92a064');}
 SceneryKit.jar(g,70,105,'#b5784f');f(0,127,320,2,'#c2af8b');f(0,146,320,2,'#c2af8b');return this.laneCache=c;
 },
 harbor(){if(this.cache)return this.cache;const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d'),f=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h);};
 f(0,0,320,180,'#4e858c');for(let y=5;y<88;y+=11)for(let x=(y%3)*13;x<320;x+=32)f(x,y,16,1,'#81aaa8');
 // Breakwater and coastal warehouses, separate from Caesarea's harbor.
 f(0,8,115,10,'#b9ad8c');for(let x=0;x<115;x+=15)f(x,7,12,2,'#e1cba2');f(12,0,27,9,'#c8b594');f(8,0,35,3,'#995b43');
 SceneryKit.paving(g,0,92,320,88,'courtyard');f(0,86,320,9,'#b8aa84');f(0,86,320,2,'#ead9ae');f(0,94,320,3,'#756c54');
 // Merchant ship at its berth: curved stepped hull, mast, furled sail and rigging.
 f(148,62,136,9,'#5a4535');f(157,71,119,8,'#79573c');f(167,79,98,4,'#4d4034');f(153,59,124,4,'#bd945f');f(144,53,8,13,'#725037');f(278,53,8,13,'#725037');
 f(211,9,4,51,'#74583d');f(180,19,69,3,'#9e8055');f(184,22,61,7,'#d7d0ac');f(190,24,49,2,'#eee2bd');g.strokeStyle='#d6c29a';g.beginPath();g.moveTo(213,10);g.lineTo(160,60);g.moveTo(214,10);g.lineTo(274,60);g.stroke();
 f(227,80,25,15,'#9d7d50');for(let y=81;y<95;y+=4)f(228,y,23,1,'#cfac70');
 for(const x of [130,275]){f(x,91,5,8,'#605240');f(x-2,91,9,3,'#9f8d67');}
 for(const [x,y] of [[25,107],[282,137]]){f(x,y,22,16,'#9f784b');f(x+2,y+2,18,2,'#d0ab70');f(x+6,y,2,16,'#6f563b');f(x+15,y,2,16,'#6f563b');}
 SceneryKit.jar(g,55,112,'#b07750');SceneryKit.basket(g,294,111);return this.cache=c;
 },
 render(dt){if(typeof modalOpen!=='function')return;const paused=modalOpen()||!$('#restart-confirm').hidden||$('#story-intro').open||index>=0||!ready;walking=false;
 if(Cyprus.renderTravel(dt,paused))return;
 if(state.stage==='mission-road'){if(!paused)this.time+=dt;ctx.fillStyle='#142329';ctx.fillRect(0,0,320,180);ctx.textAlign='center';ctx.fillStyle='#ead8b4';ctx.font='14px Georgia';ctx.fillText('Down to Seleucia',160,73);ctx.font='9px Georgia';ctx.fillText('Barnabas, Paul, and John travel to the coast.',160,97);ctx.fillText('Travel condensed · Staging dramatized',160,121);ctx.textAlign='start';$('#hint').textContent='';if(!paused&&this.time>=4){this.time=0;switchJourney({...state,room:'seleucia',stage:'mission-harbor',x:32,y:149});}return;}
 if(!paused){const dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0),d=Math.hypot(dx,dy);if(d){const ox=player.x,oy=player.y;player.dir=facingDirection(dx,dy);if(!this.blocked(player.x+dx/d*49*dt,player.y))player.x+=dx/d*49*dt;if(!this.blocked(player.x,player.y+dy/d*49*dt))player.y+=dy/d*49*dt;const moved=Math.hypot(player.x-ox,player.y-oy);walking=moved>0;walkDistance+=moved;}}
 if(!paused){this.cross();this.followMark(dt);Cyprus.tick(dt);}
 ctx.drawImage(Cyprus.rooms.includes(state.room)?Cyprus.background(state.room):state.room==='seleucia'?this.harbor():state.room==='mission-lane'?this.lane():Antioch.background(({'mission-avenue':'antioch','mission-court':'antioch-court'})[state.room]||'antioch-house'),0,0);
 const actors=this.people().map(n=>({y:n.y,draw:()=>drawResident(n,Math.hypot(player.x-n.x,player.y-n.y)<40?facingDirection(player.x-n.x,player.y-n.y):n.dir)}));if(SaulAtlas)actors.push({y:player.y,draw:()=>actor(SaulAtlas,walking?[1,0,2,0][Math.floor(walkDistance/5)%4]:0,player.dir,player.x,player.y)});if(state.room==='mission-court')actors.push({y:137,draw:()=>Antioch.fountain()});actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
 const n=this.people().find(n=>Tarsus.near(n.x,n.y));$('#hint').textContent=paused?'':Cyprus.hint()?Cyprus.hint():state.room==='mission-house'&&Tarsus.near(160,169)?'E · Return to avenue':state.room==='mission-avenue'&&Tarsus.near(230,86)?'E · Enter gathering house':player.x>285&&['mission-avenue','mission-court'].includes(state.room)?'Walk east · '+(state.room==='mission-court'?'Residential lane':'Fountain courtyard'):player.x<35&&['mission-court','mission-lane'].includes(state.room)?'Walk west · Return toward avenue':n?'E · Speak with '+n.name:'';
 }
};
Chapter.rooms['mission-house']={name:'Antioch · Commissioning',npcs:[],links:{},portals:{},obstacles:Chapter.rooms['antioch-house'].obstacles};
Chapter.rooms.seleucia={name:'Seleucia · Harbor',npcs:[],links:{},portals:{},obstacles:[{x:25,y:107,w:22,h:16},{x:282,y:137,w:22,h:16},{x:47,y:100,w:16,h:14},{x:286,y:101,w:16,h:12}]};
const beforeMissionRestore=Chapter.restored,beforeMissionObjective=Chapter.objective;
Chapter.restored=v=>MissionFive.active(v)?{...Chapter.initial(),...v,escort:false,x:Number.isFinite(v.x)?Math.max(12,Math.min(308,v.x)):160,y:Number.isFinite(v.y)?Math.max(v.room==='seleucia'?96:83,Math.min(166,v.y)):150}:beforeMissionRestore(v);
Chapter.objective=s=>MissionFive.active(s)?({'mission-gather':'Join the host for prayer and fasting.','mission-pray':'Speak with Barnabas for the commissioning.','mission-mark':'Find John Mark in the residential lane east of the fountain courtyard.','mission-leave':'Bring John Mark back to Barnabas on the avenue.','mission-road':'Traveling from Antioch to Seleucia.','mission-harbor':'Arrange passage with the shipmaster beside the mooring.','mission-ready':'Walk to the gangplank and board for Cyprus.','mission-boarding':'Boarding the ship with Barnabas and John Mark.','mission-sailing':'Sailing from Seleucia to Cyprus.','salamis-arrival':'Speak with Barnabas on the quay in Salamis.','salamis-seek':'Find the synagogue east of the Salamis quay.','salamis-word':'Speak with John Mark beside the scroll table.','salamis-teach':'Return to the elder to begin sharing the word.','salamis-ready':'Salamis visit complete · Explore or speak with Barnabas.'})[s.stage]:beforeMissionObjective(s);


Chapter.rooms['mission-avenue']={...Chapter.rooms.antioch,name:'Antioch · Mosaic avenue'};
Chapter.rooms['mission-court']={...Chapter.rooms['antioch-court'],name:'Antioch · Fountain courtyard'};
Chapter.rooms['mission-lane']={name:'Antioch · Residential lane',npcs:[],links:{},portals:{},obstacles:[{x:243,y:104,w:42,h:16},{x:61,y:94,w:18,h:13},{x:7,y:96,w:16,h:12},{x:296,y:96,w:16,h:12}]};


// Acts 13:4–5. Rooms, voyage duration and individual conversations are dramatized.
const Cyprus={
 rooms:['salamis-quay','salamis-street','salamis-synagogue'],caches:{},
 people(){
  if(state.room==='salamis-quay')return [{id:'barnabas',name:'Barnabas',returnCast:0,x:100,y:139,dir:2},{id:'mark',name:'John Mark',johnMark:true,x:69,y:113,dir:0}];
  if(state.room==='salamis-street'){const t=state.cyprusCrowd||0,x=226+Math.sin(t*.5)*44;return [{id:'neighbor',name:'Local resident',disciple:1,x,y:137,dir:Math.cos(t*.5)>0?2:1,moving:!modalOpen()&&index<0&&Math.hypot(player.x-x,player.y-137)>35,distance:t*20}];}
  return [{id:'elder',name:'Synagogue elder',disciple:0,x:160,y:102,dir:0},{id:'mark',name:'John Mark',johnMark:true,x:244,y:108,dir:1},{id:'barnabas',name:'Barnabas',returnCast:0,x:104,y:135,dir:2}];
 },
 tick(dt){
  if(state.room==='salamis-street'){const n=this.people()[0];if(Math.hypot(player.x-n.x,player.y-n.y)>35)state.cyprusCrowd=(state.cyprusCrowd||0)+Math.min(dt,.1);}
  if(player.y>=125&&player.y<=147){if(state.room==='salamis-quay'&&player.x>310)MissionFive.move('salamis-street',18,136);else if(state.room==='salamis-street'&&player.x<10)MissionFive.move('salamis-quay',302,136);}
 },
 hint(){
  if(state.room==='seleucia'&&Tarsus.near(236,99))return state.stage==='mission-ready'?'E · Board for Cyprus':'E · Gangplank';
  if(state.room==='salamis-street'&&Tarsus.near(151,86))return 'E · Enter synagogue';
  if(state.room==='salamis-synagogue'&&Tarsus.near(160,166))return 'E · Return to street';
  if(state.room==='salamis-quay'&&player.x>285)return 'Walk east · Salamis';
  if(state.room==='salamis-street'&&player.x<35)return 'Walk west · Quay';
  return '';
 },
 interact(){
  if(['mission-boarding','mission-sailing'].includes(state.stage))return true;
  if(state.room==='seleucia'&&Tarsus.near(236,99)){
   if(state.stage==='mission-ready')startDialogue([['SHIPMASTER','Come aboard. We are casting off for Cyprus.'],['JOHN MARK','Our belongings are together. I am coming.']],()=>{state.cyprusElapsed=0;MissionFive.set('mission-boarding');});
   else startDialogue([['PAUL','We should arrange passage with the shipmaster before boarding.']]);return true;
  }
  if(!this.rooms.includes(state.room))return false;
  if(state.room==='salamis-street'&&Tarsus.near(151,86)){if(state.stage==='salamis-arrival'){startDialogue([['PAUL','I should speak with Barnabas at the quay before we begin.']]);}else MissionFive.move('salamis-synagogue',160,155);return true;}
  if(state.room==='salamis-synagogue'&&Tarsus.near(160,166)){MissionFive.move('salamis-street',151,104);return true;}
  const n=this.people().filter(n=>Tarsus.near(n.x,n.y)).sort((a,b)=>Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y))[0];if(!n)return true;
  if(n.id==='barnabas'){
   if(state.stage==='salamis-arrival')startDialogue([['BARNABAS','We have reached Salamis. Let us go into the city and find the synagogue.'],['PAUL','We will begin by sharing the word with those gathered there.'],['BARNABAS','Take the street east from the quay. The entrance is beneath the blue awning.']],()=>MissionFive.set('salamis-seek'));
   else if(state.stage==='salamis-ready')startDialogue([['BARNABAS','There are more places to visit across the island. Our road will lead toward Paphos.'],['NARRATION','Salamis visit complete. The journey across Cyprus continues in the next segment.']]);
   else startDialogue([['BARNABAS',state.room==='salamis-quay'?'Follow the street east to the synagogue beneath the blue awning.':'The elder is waiting at the front. John is beside the scroll table.']]);
  }else if(n.id==='elder'){
   if(state.stage==='salamis-seek')startDialogue([['SYNAGOGUE ELDER','Welcome, travelers. There is room for you here.'],['PAUL','We have come with good news to share.'],['SYNAGOGUE ELDER','Your young companion can help us prepare the scroll table. Then we will gather.']],()=>MissionFive.set('salamis-word'));
   else if(state.stage==='salamis-teach')startDialogue([['SYNAGOGUE ELDER','We are ready to listen.'],['NARRATION','In Salamis, they proclaimed the word of God in the Jewish synagogues. John was with them as their helper.',Story.source(13,'5','Paraphrase of')],['PAUL','We bear witness to Jesus, whom God raised from the dead.'],['JOHN MARK','I will keep the scrolls and our belongings ready as we go.']],()=>MissionFive.set('salamis-ready'));
   else startDialogue([['SYNAGOGUE ELDER',state.stage==='salamis-ready'?'Peace be with you as you continue your journey.':'John is beside the scroll table. Let us prepare before we begin.']]);
  }else if(n.id==='mark'){
   if(state.stage==='salamis-word'&&state.room==='salamis-synagogue')startDialogue([['JOHN MARK','The table is ready, and our belongings are set aside.'],['PAUL','Thank you, John. Let us join Barnabas and the elder.']],()=>MissionFive.set('salamis-teach'));
   else startDialogue([['JOHN MARK',state.room==='salamis-quay'?'All our belongings made it ashore. Barnabas is waiting nearby.':'I will help with what is needed here.']]);
  }else startDialogue([['HOST','Welcome to Salamis. The synagogue entrance is beneath the blue awning along this street.']]);
  return true;
 },
 renderTravel(dt,paused){
  if(!['mission-boarding','mission-sailing'].includes(state.stage))return false;
  const before=state.cyprusElapsed||0;if(!paused)state.cyprusElapsed=Math.min(8,before+Math.min(dt,.1));const t=state.cyprusElapsed||0;
  if(state.stage==='mission-boarding'){
   ctx.drawImage(MissionFive.harbor(),0,0);
   const routes=[{id:'barnabas',returnCast:0,start:[106,137],delay:0},{id:'mark',johnMark:true,start:[75,151],delay:.4}];
   const boarders=routes.map((n,order)=>{const p=Math.min(1,Math.max(0,(t-n.delay)/3)),x=n.start[0]+(237-n.start[0])*Math.min(1,p*1.6),y=p<.625?n.start[1]+(102-n.start[1])*p*1.6:102-(p-.625)/.375*38;return {y,order,draw:()=>drawResident({...n,x,y,dir:p<.625?2:3,moving:!paused,distance:t*39},3)};});
   const p=Math.min(1,t/3.8);player.x=237;player.y=110-46*p;player.dir=3;
   if(SaulAtlas)boarders.push({y:player.y,order:2,draw:()=>actor(SaulAtlas,paused?0:[1,0,2,0][Math.floor(t*8)%4],3,player.x,player.y)});
   // Farther up the gangplank draws first; later arrivals remain in front at a shared landing.
   boarders.sort((a,b)=>a.y-b.y||a.order-b.order).forEach(n=>n.draw());
   $('#hint').textContent='Boarding for Cyprus';
   if(!paused&&t>=4){state.cyprusElapsed=0;MissionFive.set('mission-sailing');}
  }else{
   this.sea(t);$('#hint').textContent='Seleucia → Salamis · Cyprus';
   if(!paused&&t>=7){state.cyprusElapsed=0;switchJourney({...state,room:'salamis-quay',stage:'salamis-arrival',x:56,y:143});}
  }
  if(!paused&&Math.floor(before)!==Math.floor(t))save();return true;
 },
 sea(t){
  const f=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(Math.round(x),Math.round(y),w,h);};f(0,0,320,180,'#457f8d');
  for(let y=8;y<180;y+=13)for(let x=-45;x<340;x+=39)f(x+((y*3-t*14)%39),y,18,1,'#77a6ad');
  if(t>3){const x=320-(t-3)*19;f(x,24,100,10,'#7d967d');f(x+10,18,100,8,'#8ea287');f(x-6,34,110,5,'#c2be91');}
  const bob=Math.round(Math.sin(t*2));ctx.save();ctx.translate(-46,35+bob);
  f(148,62,136,9,'#5a4535');f(157,71,119,8,'#79573c');f(167,79,98,4,'#4d4034');f(153,59,124,4,'#bd945f');f(144,53,8,13,'#725037');f(278,53,8,13,'#725037');f(211,4,4,55,'#74583d');f(180,12,69,3,'#9e8055');f(184,16,61,29,'#e0d8b6');f(188,45,53,4,'#c8c39f');f(193,18,2,27,'#f2e8ca');f(236,18,2,27,'#beb99b');ctx.restore();
  ctx.fillStyle='#102a36cc';ctx.fillRect(57,142,206,25);ctx.fillStyle='#f3e2ba';ctx.font='11px Georgia';ctx.textAlign='center';ctx.fillText('Across the sea to Cyprus',160,158);ctx.textAlign='start';
 },
 background(room){
  if(this.caches[room])return this.caches[room];const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d'),f=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h);};SceneryKit.paving(g,0,0,320,180,'courtyard');
  if(room==='salamis-quay'){
   f(0,0,320,79,'#4d8b97');for(let y=6;y<75;y+=12)for(let x=y%4*9;x<320;x+=37)f(x,y,19,1,'#91b6b4');
   // A low distant coastline makes the harbor edge distinct from walkable quays.
   f(187,12,133,6,'#91a28c');f(214,7,106,6,'#adba9a');f(233,0,24,9,'#d3c49f');f(271,1,34,9,'#c4b68f');
   f(0,78,320,10,'#b3a07e');f(0,78,320,2,'#eedab3');f(0,88,320,3,'#776b54');
   f(20,55,113,10,'#725139');f(30,65,92,6,'#503f32');f(26,52,102,4,'#b5905b');f(76,10,4,44,'#7b5b3d');f(47,21,59,4,'#a07d50');f(50,25,53,7,'#ded5b2');f(63,70,18,20,'#ad8958');
   for(const x of [15,143]){f(x,86,6,11,'#65513c');f(x-2,85,10,3,'#b29b71');}SceneryKit.jar(g,272,110,'#b57952');SceneryKit.basket(g,292,112);
   f(0,127,320,2,'#bfab87');f(0,146,320,2,'#bfab87');
  }else if(room==='salamis-street'){
   f(0,0,320,82,'#d8c7a5');f(0,0,320,10,'#ad6f4e');for(let x=0;x<320;x+=10){f(x,1,2,7,'#d59b6c');}f(0,78,320,5,'#a99878');
   for(const x of [18,86,206,274]){f(x,30,24,31,'#566b66');f(x-3,27,30,3,'#efdcba');f(x+11,32,2,28,'#b6ac8d');}
   f(131,28,40,55,'#eedab0');f(137,33,28,50,'#5b5140');for(let x=140;x<165;x+=6)f(x,34,1,48,'#967b55');
   f(126,22,50,10,'#527b89');f(126,32,50,3,'#365764');f(128,84,46,3,'#ebd9b3');f(125,87,52,3,'#bead88');
   for(const x of [61,190,306]){f(x,14,6,68,'#bba986');f(x-3,12,12,4,'#f0dfba');f(x-3,79,12,5,'#a79470');}
   f(31,105,37,5,'#ae9164');f(34,110,4,10,'#796142');f(61,110,4,10,'#796142');SceneryKit.jar(g,287,103,'#b57952');f(0,127,320,2,'#bfab87');f(0,146,320,2,'#bfab87');
  }else{
   f(0,0,320,79,'#c9b899');f(0,0,320,8,'#6d5843');f(0,74,320,7,'#9e8d6c');
   for(const x of [37,271]){f(x,28,15,30,'#64776f');f(x-3,25,21,4,'#e4d4b1');f(x+6,29,2,27,'#b6ab87');}
   f(129,26,63,43,'#a38a63');f(134,30,53,35,'#726347');f(137,33,47,3,'#d5c29a');for(const x of [142,154,166,178]){f(x,40,5,18,'#e3d3ad');f(x-1,39,7,2,'#a68b5b');}
   f(134,83,52,7,'#b59565');f(139,90,5,8,'#785c3d');f(176,90,5,8,'#785c3d');
   f(231,83,43,10,'#a58052');f(234,93,4,10,'#73563a');f(267,93,4,10,'#73563a');f(241,80,21,5,'#e9ddba');f(239,79,3,7,'#987649');f(261,79,3,7,'#987649');
   for(const x of [25,278])for(const y of [109,136]){f(x,y,17,5,'#aa895b');f(x+2,y+5,3,7,'#71583b');f(x+12,y+5,3,7,'#71583b');}
   f(144,171,32,9,'#4e493d');f(140,168,40,4,'#b6a27c');
  }
  return this.caches[room]=c;
 }
};
Chapter.rooms['salamis-quay']={name:'Salamis · Cyprus quay',npcs:[],links:{},portals:{},obstacles:[{x:262,y:97,w:38,h:17}]};
Chapter.rooms['salamis-street']={name:'Salamis · Synagogue street',npcs:[],links:{},portals:{},obstacles:[{x:31,y:105,w:37,h:15},{x:279,y:92,w:17,h:15}]};
Chapter.rooms['salamis-synagogue']={name:'Salamis · Synagogue',npcs:[],links:{},portals:{},obstacles:[{x:134,y:83,w:52,h:15},{x:231,y:83,w:43,h:20},...[25,278].flatMap(x=>[109,136].map(y=>({x,y,w:17,h:12})))]};
const missionBlocked=MissionFive.blocked;
MissionFive.blocked=function(x,y){if(Cyprus.rooms.includes(state.room)){const gate=y>=125&&y<=147;return x<(gate&&state.room==='salamis-street'?4:12)||x>(gate&&state.room==='salamis-quay'?316:308)||y<(state.room==='salamis-quay'?96:83)||y>166||Chapter.rooms[state.room].obstacles.some(r=>x+5>r.x&&x-5<r.x+r.w&&y>r.y&&y-5<r.y+r.h)||this.people().some(n=>Math.hypot(x-n.x,y-n.y)<10);}return missionBlocked.call(this,x,y);};
