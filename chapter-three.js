// Reusable Jerusalem garrison. Both visits share the same guard posts.
const RomanCast={
  atlas:null,
  posts:{
    exterior:[{id:'gate-centurion',name:'Centurion',roman:0,x:132,y:96,dir:1,silent:true,pause:2,pace:17,wander:{x:120,y:89,w:58,h:13}}],
    market:[{id:'market-sentry',name:'Sentry',roman:1,x:204,y:92,dir:0,silent:true,pause:4,pace:21,wander:{x:184,y:86,w:56,h:24}}]
  }
};
for(const [room,guards] of Object.entries(RomanCast.posts))Chapter.rooms[room].npcs.push(...guards);
loadCastSheet('assets/roman-garrison-v1.png',6,(source,frames)=>{
  const sheet=document.createElement('canvas');
  sheet.width=96;sheet.height=192;
  const c=sheet.getContext('2d');
  frames.forEach((frame,i)=>{
    const row=Math.floor(i/4),dir=i%4,side=dir===1||dir===2;
    const idle=frames[Math.floor(row/3)*12+dir];
    const baseWidth=Math.max(side?12:16,Math.min(side?16:20,Math.round(31*idle.w/idle.h)));
    const width=Math.min(23,Math.round(baseWidth*(frame.w/frame.h)/(idle.w/idle.h)));
    c.save();c.translate(dir*24+(dir===1?24:0),row*32);
    if(dir===1)c.scale(-1,1); // Both source profiles face right.
    c.imageSmoothingQuality='high';
    c.drawImage(source,frame.x,frame.y,frame.w,frame.h,Math.floor((24-width)/2),0,width,31);
    c.restore();
  });
  hardAlpha(c,96,192);RomanCast.atlas=sheet;
});
// Return to the discussion court after the escape from Damascus.
const JerusalemReturn = {
  rooms: {
    'return-time-card':'exterior','return-visit-card':'gathering',
    'return-gate':'exterior','return-arrival':'discussion','return-recognized':'discussion',
    'return-invited':'discussion','return-walk':'discussion','return-market':'market',
    'return-lane':'lane','return-meeting':'gathering','return-welcomed':'gathering',
    'return-heard-listener':'discussion','return-heard-questioner':'discussion',
    'return-messenger-in':'discussion','return-messenger-out':'discussion','return-warning':'discussion','return-depart':'exterior','return-road-west':'exterior','return-harbor':'caesarea','return-board':'caesarea','return-sailing':'caesarea','return-complete':'caesarea'
  },
  escortStages: ['return-walk','return-market','return-lane','return-meeting'],
  walking(s){return this.escortStages.includes(s.stage);},
  enteredRoom(s){
    if(s.stage==='return-gate' && s.room==='discussion')s.stage='return-arrival';
    if(this.walking(s))s.stage=({market:'return-market',lane:'return-lane',gathering:'return-meeting'})[s.room]||'return-walk';
  },
  objectives: {
    'return-time-card':'Jerusalem · Three years after Paul’s conversion.',
    'return-visit-card':'Paul stays with Peter in Jerusalem.',
    'return-gate':'Follow the path to the arched gate in the city wall.',
    'return-arrival':'Approach the disciple in the courtyard.',
    'return-recognized':'Listen to Barnabas.',
    'return-invited':'Speak to Barnabas to set out together.',
    'return-walk':'Take Barnabas west to Market Lane.',
    'return-market':'Turn south from the market into Olive Lane.',
    'return-lane':'Walk west to the gathering courtyard.',
    'return-meeting':'Approach the apostles with Barnabas.',
    'return-welcomed':'Return to the discussion court. Speak with the listener and the questioner.',
    'return-heard-listener':'Hear the questioner in the discussion court.',
    'return-heard-questioner':'Speak with the listener in the discussion court.',
    'return-messenger-in':'A disciple is crossing the court from Market Lane.',
    'return-messenger-out':'The disciple is going ahead to the gate.',
    'return-warning':'Speak quietly with the disciple near the east passage.',
    'return-depart':'Leave through the east passage of the discussion court.',
    'return-road-west':'Follow the road south, away from the city, to travel to Caesarea.',
    'return-harbor':'Meet the disciple beside the harbor pier.',
    'return-board':'Walk down the wooden pier to board the ship.',
    'return-sailing':'Bound for Tarsus.',
    'return-complete':'Chapter 3 complete · Paul is on his way to Tarsus. Open the journey map to revisit earlier chapters.'
  },
  atlas: null,
  portraits: {},
  elapsed: 0,
  active(s) { return !!s && Object.hasOwn(this.rooms,s.stage) && Object.hasOwn(Chapter.rooms,s.room) && !Journey.chapterTwo(s.room); },
  start() {
    this.elapsed = 0;
    switchJourney({...C.initial(), room:'exterior', stage:'return-time-card',
      x:148, y:157, merchant:true, listener:true, discussion:true, finished:true, paulMission:6});
  },
  // Keep each civilian's position and walking stride between frames and room visits.
  civilians:{
    discussion:[
      {id:'potter',name:'Potter',returnCast:1,x:102,y:84,dir:2,pause:1,pace:20,wander:{x:89,y:83,w:43,h:17}},
      {id:'linen-seller',name:'Linen seller',returnCast:2,x:227,y:147,dir:3,pause:3,pace:22,wander:{x:210,y:137,w:51,h:20}}
    ],
    market:[{id:'potter',name:'Potter',returnCast:1,x:125,y:94,dir:0,pause:1,pace:19,wander:{x:105,y:85,w:57,h:23}}],
    lane:[{id:'linen-seller',name:'Linen seller',returnCast:2,x:210,y:100,dir:1,pause:2,pace:20,wander:{x:173,y:92,w:63,h:25}}]
  },
  afterWelcome(){
    return ['return-welcomed','return-heard-listener','return-heard-questioner','return-messenger-in','return-messenger-out','return-warning','return-depart','return-road-west'].includes(state.stage);
  },
  residents() {
    if(state.room==='caesarea')return [{id:"harbor-disciple",name:"Disciple",disciple:0,x:201,y:111,dir:2,silent:state.stage!=="return-harbor"},{id:"dock-worker",name:"Dock worker",town:1,x:93,y:94,dir:2,silent:true}];
    if(state.room==='artisans')return [
      {id:'potter',name:'Potter',returnCast:1,x:110,y:100,dir:1},
      {id:'linen-seller',name:'Linen seller',returnCast:2,x:233,y:99,dir:2}];
    if(['exterior','council','water','houseCourt','upperRoom','portico','bethesda'].includes(state.room))return [];
    if(state.room==='market'||state.room==='lane')return this.civilians[state.room];
    if(state.room==='gathering'){
      if(!this.walking(state)&&!this.afterWelcome())return [];
      const hosts=[{id:'apostle',name:'Peter',apostle:0,x:110,y:101,dir:2},
        {id:'james',name:'James',apostle:1,x:85,y:98,dir:2,silent:true}];
      if(this.afterWelcome())hosts.push({id:'barnabas',name:'Barnabas',returnCast:0,x:138,y:115,dir:1});
      return hosts;
    }
    if(this.afterWelcome()){
      const court=[...this.civilians.discussion,
        {id:'debate-listener',name:'Listener',row:0,x:126,y:112,dir:2},
        {id:'debate-questioner',name:'Questioner',row:1,x:190,y:112,dir:1}];
      if(['return-messenger-in','return-warning','return-messenger-out'].includes(state.stage)){
        const entering=state.stage==='return-messenger-in',leaving=state.stage==='return-messenger-out';
        const x=entering?-13+(state.messengerDistance||0):255+(leaving?(state.messengerDistance||0):0);
        // Skirt the two listeners, then line up with the eastern passage.
        const laneOffset=Math.min(18,Math.max(0,x-24),Math.max(0,246-x));
        court.push({id:'warning-disciple',name:'Disciple',disciple:0,x,y:110+laneOffset,
          dir:entering||leaving?2:1,moving:entering||leaving,distance:state.messengerDistance||0});
      }
      return court;
    }
    const waiting = ['return-gate','return-arrival'].includes(state.stage);
    const step = waiting ? 0 : state.stage!=='return-recognized' ? 1 : Math.min(1,this.elapsed / 1.3);
    const angle=state.retreatAngle??0;
    const retreat=12*Math.min(1,step*3),dx=Math.cos(angle),dy=Math.sin(angle);
    return [
      {id:'return-disciple', name:'Disciple', disciple:0, x:150+dx*retreat, y:112+dy*retreat, dir:facingDirection(-dx,-dy),
       moving:step>0 && step<1/3, distance:step*36},
      {id:'barnabas', name:'Barnabas', returnCast:0, x:210-step*38, y:129, dir:1,
       moving:step>0 && step<1, distance:step*38},
      ...this.civilians.discussion
    ].filter(n=>(!this.walking(state)&&state.stage!=='return-welcomed')||n.id!=='barnabas');
  },
  accompany(x,y){
    follower={returnCast:0,x,y,dir:player.dir,distance:0};
    trail=[];
  },
  debateCue(target){
    if(this.timeCard())return '';
    if(target?.id==='harbor-disciple'&&state.stage==='return-harbor')return 'E · Speak with the disciple';
    const listener=target?.id==='debate-listener',questioner=target?.id==='debate-questioner';
    if(listener&&['return-welcomed','return-heard-questioner'].includes(state.stage))return 'E · Speak with the listener';
    if(questioner&&['return-welcomed','return-heard-listener'].includes(state.stage))return 'E · Answer the questioner';
    if(target?.id==='warning-disciple'&&state.stage==='return-warning')return 'E · Hear the disciple';
    return '';
  },
  interact(target){
    if(this.timeCard())return;
    if(target?.id==='harbor-disciple'&&state.stage==='return-harbor'){
      const source=Story.source(9,'30','Dramatized farewell based on');
      startDialogue([['DISCIPLE','This ship is ready to leave. Go in peace, brother.',source],
        ['PAUL','Thank you for bringing me safely here.',source]],()=>{state.stage='return-board';});
      return;
    }

    if(this.debateCue(target)){
      const source=Story.source(9,'28-30','Dramatized dialogue based on');
      if(target.id==='warning-disciple'){
        startDialogue([['DISCIPLE','Saul, some who heard you are looking for a chance to kill you. Come to the gate. We will take you down to Caesarea.',source]],
          ()=>{state.stage='return-messenger-out';state.messengerDistance=0;});
        return;
      }
      const listener=target.id==='debate-listener';
      const dialogue=listener?[
        ['LISTENER','I heard Stephen speak here. How did you come to believe him?',source],
        ['PAUL','On the road to Damascus, Jesus called me by name. That is why I speak of him here.',source]
      ]:[
        ['QUESTIONER','You went to Damascus to arrest his followers. Now you ask us to believe their word?',source],
        ['PAUL','I know what I did. I also know whom I met on that road.',source]
      ];
      startDialogue(dialogue,()=>{state.stage=state.stage==='return-welcomed'?
        (listener?'return-heard-listener':'return-heard-questioner'):'return-messenger-in';state.messengerDistance=0;});
      return;
    }
    if(state.stage==='return-invited'&&target?.id==='barnabas'){
      startDialogue([['BARNABAS','The others are in the gathering courtyard. Come, through the market.',Story.source(9,'27','Dramatized dialogue based on')]],()=>{
        state.stage='return-walk';
        this.accompany(target.x,target.y);
      });
    }
    if(state.stage==='return-meeting'&&target?.id==='apostle'){
      const source=Story.source(9,'27-28','Dramatized dialogue based on');
      startDialogue([
        ['BARNABAS','On the road to Damascus, Saul saw the Lord. The Lord spoke to him.',source],
        ['PAUL','In Damascus I spoke openly in the name of Jesus.',source],
        ['PETER','Stay with us, brother.',source],
        ['JAMES','Barnabas has told us how you spoke in Damascus. You are welcome here.',source],
        Story.narration('Saul stayed with them in Jerusalem and spoke boldly in the name of the Lord.',9,'28')
      ],()=>{state.stage='return-visit-card';this.elapsed=0;follower=null;trail=[];});
    }
  },
  timeCard(){return ['return-time-card','return-visit-card'].includes(state.stage);},
  renderTimeCard(dt){
    if(ready&&!modalOpen()&&index<0){
      this.elapsed+=dt;
      if(this.elapsed>=4){state.stage=state.stage==='return-time-card'?'return-gate':'return-welcomed';this.elapsed=0;keys.clear();updateUI();save();}
    }
    ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,320,180);
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='13px Georgia';
    const opening=state.stage==='return-time-card'||state.stage==='return-gate';
    ctx.fillText(opening?'Three years after Paul’s conversion':'Paul stayed with Peter',160,80);
    ctx.font='11px Georgia';ctx.fillText(opening?'Jerusalem':'in Jerusalem for fifteen days.',160,101);
    ctx.font='8px Georgia';ctx.fillStyle='#bbb';ctx.fillText(opening?'Galatians 1:18':'Galatians 1:18–19',160,130);
    ctx.restore();$('#hint').textContent='';
  },
  tick(dt) {
    if(state.stage==='return-road-west'&&state.room==='exterior'&&player.y>164){
      switchJourney({...state,room:'caesarea',stage:'return-harbor',x:35,y:101},true);return;
    }
    if(state.stage==='return-board'&&state.room==='caesarea'&&player.y>148){
      state.stage='return-sailing';Caesarea.time=0;keys.clear();updateUI();save();return;
    }
    const source = Story.source(9,'26-27','Dramatized dialogue based on');
    if(state.room==='discussion'&&['return-messenger-in','return-messenger-out'].includes(state.stage)){
      const entering=state.stage==='return-messenger-in',length=entering?268:79;
      state.messengerDistance=Math.min(length,(state.messengerDistance||0)+dt*60);
      if(state.messengerDistance>=length){
        state.stage=entering?'return-warning':'return-depart';state.messengerDistance=0;updateUI();save();
      }
      return;
    }
    if(state.stage==='return-depart'&&state.room==='exterior'){
      startDialogue([Story.narration('The believers accompanied Saul out of Jerusalem and brought him down to Caesarea.',9,'30')],
        ()=>{state.stage='return-road-west';});
      return;
    }
    if(this.walking(state)){
      if(!follower)this.accompany(player.x,player.y);
      return;
    }
    if(state.room!=='discussion')return;
    if(state.stage === 'return-arrival' && Math.hypot(player.x-150,player.y-112)<28) {
      state.retreatAngle=Math.atan2(112-player.y,150-player.x);
      this.elapsed = 0;
      startDialogue([['DISCIPLE','Saul? I remember you. Why have you come here?',source],
        ['PAUL','I have come to join the disciples.',source]],()=>{
          state.stage='return-recognized';
      });
    } else if(state.stage === 'return-recognized') {
      this.elapsed += dt;
      if(this.elapsed >= 1.3) startDialogue([['BARNABAS','Saul, come with me. I will take you to the apostles.',source]],
        ()=>{state.stage='return-invited';});
    }
  }
};
const previousRestore=Chapter.restored, previousObjective=Chapter.objective;
Chapter.restored=value=>{
  if(value && JerusalemReturn.active(value) && value.paulMission===6 && value.finished && Chapter.allDone(value)){
    const restored=previousRestore({...value,stage:'exploration'});
    const x=Number.isFinite(value.x)?Math.max(15,Math.min(305,value.x)):42;
    const y=Number.isFinite(value.y)?Math.max(55,Math.min(167,value.y)):113;
    return {...restored,room:value.room,stage:value.stage,paulMission:6,escort:false,messengerDistance:Number.isFinite(value.messengerDistance)?Math.max(0,Math.min(value.stage==='return-messenger-out'?79:268,value.messengerDistance)):0,retreatAngle:Number.isFinite(value.retreatAngle)?value.retreatAngle:0,x,y};
  }
  return previousRestore(value);
};
Chapter.objective=s=>JerusalemReturn.active(s)
  ? (JerusalemReturn.walking(s)&&!['discussion','market','lane','gathering'].includes(s.room)?'Travel with Barnabas to the gathering courtyard west of Olive Lane.':JerusalemReturn.objectives[s.stage])
  : previousObjective(s);

loadCastSheet('assets/jerusalem-return-cast.png',3,(source,frames)=>{
  const sheet=document.createElement('canvas');
  sheet.width=96; sheet.height=288;
  const c=sheet.getContext('2d');
  for(let person=0;person<3;person++) for(let dir=0;dir<4;dir++) {
    const profile=dir===1 || dir===2;
    const column=person*4+dir, idle=frames[column];
    const width=Math.max(profile?12:16,Math.min(profile?16:20,Math.round(30*idle.w/idle.h)));
    for(let pose=0;pose<3;pose++) {
      const b=frames[pose*12+column];
      const w=Math.min(23,Math.round(width*(b.w/b.h)/(idle.w/idle.h)));
      c.save();
      c.translate(dir*24+(dir===1?24:0),(person*3+pose)*32);
      if(dir===1)c.scale(-1,1);
      c.imageSmoothingQuality='high';
      c.drawImage(source,b.x,b.y,b.w,b.h,Math.floor((24-w)/2),1,w,30);
      c.restore();
    }
  }
  hardAlpha(c,96,288); JerusalemReturn.atlas=sheet;
},12);
function loadReturnPortraits(file,names){
  loadCastSheet(file,1,(source,frames)=>{
    frames.forEach((bounds,i)=>{
      const face=document.createElement('canvas');
      face.width=face.height=256;
      castFrame(face.getContext('2d'),source,bounds,0,0,256,256,248/Math.max(bounds.w,bounds.h));
      JerusalemReturn.portraits[names[i]]=face;
    });
    if(typeof lines!=='undefined' && names.includes(lines[index]?.[0]))drawPortrait(lines[index][0]);
  },names.length);
}
loadReturnPortraits('assets/barnabas-portrait.png',['BARNABAS']);
loadReturnPortraits('assets/jerusalem-traders-portraits.png',['POTTER','LINEN SELLER']);

Chapter.rooms.caesarea={name:'Caesarea · harbor',links:{},portals:{},npcs:[],obstacles:[
 {x:0,y:122,w:211,h:58},{x:250,y:122,w:70,h:58},
 {x:42,y:65,w:33,h:18},{x:111,y:61,w:24,h:17},{x:270,y:76,w:28,h:19}]};
const Caesarea={
 time:0,
 background(){
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=180;
  const c=canvas.getContext('2d'),f=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  f(0,0,320,180,'#326a73');
  for(let y=130;y<180;y+=9)for(let x=(y%3)*13;x<320;x+=39){f(x,y,12,1,'#52878a');f(x+3,y+2,5,1,'#285e69');}

  SceneryKit.paving(c,0,40,320,82);
  f(0,0,320,44,'#c2ad86');
  for(let y=2;y<42;y+=10)for(let x=(y%20?-10:0);x<320;x+=24){f(x,y,22,8,'#dfcba3');f(x+1,y,20,1,'#f0dfb7');}
  for(const x of [66,204]){
   f(x,7,28,35,'#735b40');f(x+2,9,24,32,'#99794d');
   for(let k=5;k<26;k+=6)f(x+k,10,1,31,'#634f37');
   f(x-3,4,34,4,'#f0dab0');f(x-2,8,3,34,'#e2c99b');f(x+28,8,3,34,'#bca279');
   f(x+3,29,22,2,'#544839');f(x+20,23,2,3,'#ddb46a');
  }
  for(const x of [18,143,270]){SceneryKit.wallNiche(c,x,12,25,30);}
  f(0,40,320,4,'#f0dcb0');f(0,44,320,3,'#9f8965');
  // Warehouses, stacked cargo and a low seaward quay.
  for(const [x,y,w] of [[42,65,33],[111,61,24],[270,76,28]]){
   f(x,y,w,18,'#77583b');f(x+1,y+1,w-2,15,'#b68c56');
   for(let k=4;k<w;k+=7)f(x+k,y+2,1,13,'#85643f');
   f(x,y+3,w,2,'#d5b47b');f(x,y+13,w,2,'#d5b47b');
  }
  SceneryKit.jar(c,154,74,'#b97c4b');SceneryKit.basket(c,166,76,12);
  for(const x of [14,80,150,280]){f(x,114,8,7,'#6d6851');f(x-1,113,10,2,'#e3cda3');}
  f(0,120,320,3,'#eddbb0');f(0,123,320,3,'#6b7770');
  f(211,119,39,42,'#674b35');
  for(let y=120;y<160;y+=5){f(212,y,37,4,'#b28a58');f(213,y,35,1,'#d7b57a');}
  for(const x of [211,247]){f(x,120,3,44,'#574837');f(x,119,3,2,'#e2c391');}
  return canvas;
 },
 ship(c,offset=0){
  const f=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x+offset),y,w,h)};
  f(250,168,63,3,'#24525e');f(251,147,64,6,'#805536');f(254,153,59,7,'#805536');f(259,160,49,5,'#543e30');
  f(247,145,70,3,'#deb47b');f(254,150,58,2,'#be8a53');f(258,156,51,1,'#bd8750');
  f(278,95,3,51,'#654a34');f(258,100,45,2,'#9b7145');
  for(let y=103;y<139;y++){const inset=Math.floor((y-103)/6);f(259+inset,y,42-inset,1,y%7===0?'#c9bc96':'#eee0b9');}
  f(282,103,1,35,'#d0c29c');f(277,93,9,2,'#c98b54');
  if(offset===0){f(242,143,17,4,'#c4a171');f(242,147,17,1,'#76573d');}
 },
 render(dt){
  if(!modalOpen()&&index<0&&state.stage==='return-sailing'){
   this.time=Math.min(6,this.time+dt);
   if(this.time>=6){state.stage='return-complete';updateUI();save();
    startDialogue([Story.narration('The believers sent Saul on to Tarsus.',9,'30')]);}
  }
  ctx.drawImage(backgrounds.caesarea,0,0);
  const offset=state.stage==='return-complete'?96:Math.max(0,this.time-1.2)*20;
  this.ship(ctx,offset);
  if(offset<64&&typeof SaulAtlas!=='undefined'&&SaulAtlas)actor(SaulAtlas,this.time<1.2?1+Math.floor(this.time*6)%2:0,this.time<1.2?2:1,player.x+(280-player.x)*Math.min(1,this.time/1.2)+offset,149);
  for(const n of JerusalemReturn.residents())drawResident(n,n.dir);
  $('#hint').textContent='';
 }
};

// Reusable Peter and James, the Lord's brother. Full four-direction motion sets.
const ApostleCast={atlas:null};
loadCastSheet('assets/peter-james-v1.png',6,(source,frames)=>{
 const sheet=document.createElement('canvas');sheet.width=96;sheet.height=192;
 const c=sheet.getContext('2d');c.imageSmoothingQuality='high';
 frames.forEach((b,i)=>{
  const row=Math.floor(i/4),dir=i%4,side=dir===1||dir===2;
  const idle=frames[Math.floor(row/3)*12+dir];
  const width=Math.max(side?12:16,Math.min(side?16:20,Math.round(30*idle.w/idle.h)));
  const w=Math.min(23,Math.round(width*(b.w/b.h)/(idle.w/idle.h)));
  c.save();c.translate(dir*24+(dir===1?24:0),row*32);
  if(dir===1)c.scale(-1,1); // Source profiles both point right; normalize left.
  c.drawImage(source,b.x,b.y,b.w,b.h,Math.floor((24-w)/2),1,w,30);c.restore();
 });
 hardAlpha(c,96,192);ApostleCast.atlas=sheet;
});
loadReturnPortraits('assets/peter-james-portraits-v1.png',['PETER','JAMES']);
