(function(root){
 const C=root.Chapter, road='damascus-road',city='straight-street',house='judas-house',synagogue='damascus-synagogue',arabia='arabia-road',escape='damascus-wall';
 const chapterTwo=room=>room===road||room===city||room===house||room===synagogue||room===arabia||room===escape;
 const houses=[[20,20,110,86],[162,22,112,88],[304,12,124,94],[466,24,105,86],[610,18,140,90],
  [20,148,115,78],[172,147,124,82],[340,153,120,74],[590,147,150,78],
  [40,320,118,86],[199,326,132,83],[370,330,112,80],[650,330,112,80],
  [24,470,130,68],[202,468,128,70],[388,470,104,68],[650,478,112,60]];
 const cityWidth=800,cityHeight=540,houseDoor={x:706,y:417};
 C.rooms[city]={name:'Damascus · Straight Street district',links:{},portals:{},
  npcs:[{id:'street-seller',name:'Street seller',x:116,y:255,row:3,main:true},
   {id:'dyer',name:'Dyer',x:400,y:122,row:2},
   {id:'water-carrier',name:'Water carrier',x:568,y:430,row:0}],
  obstacles:[...houses.map(([x,y,w,h])=>({x,y,w,h})),{x:600,y:393,w:40,h:24},{x:571,y:353,w:6,h:5},{x:633,y:460,w:6,h:5}]};
 const houseStages=['house-meeting','house-healed','house-baptized','house-rest','house-paul'];
 C.rooms[house]={name:'Damascus · House of Judas',links:{},portals:{},npcs:[{id:'saul-house',name:'Saul',x:215,y:103,row:0}],obstacles:[{x:184,y:65,w:58,h:19},{x:31,y:66,w:44,h:20},{x:34,y:126,w:45,h:23}]};
 C.rooms[synagogue]={name:'Damascus · Synagogue',links:{},portals:{},npcs:[{id:'syn-disciple',name:'Disciple',x:91,y:120,row:2,disciple:0},{id:'syn-listener',name:'Synagogue listener',x:230,y:117,row:1}],obstacles:[{x:132,y:63,w:56,h:17},... [91,135].flatMap(y=>[{x:28,y,w:45,h:12},{x:247,y,w:45,h:12}])]};
 const endStages=['arabia-intro','arabia-walk','arabia-return','escape-ready','escape-lowering','escape-landed','escape-complete'];
 C.rooms[arabia]={name:'Arabia · A time away',links:{},portals:{},npcs:[],obstacles:[]};
 C.rooms[escape]={name:'Damascus · The wall at night',links:{},portals:{},npcs:[],obstacles:[]};
 const stages=['road-departure','road-walk','road-company','road-approach','road-light','road-guided','road-arrival','road-rest'];
 C.rooms[road]={name:'Road to Damascus',links:{},portals:{},npcs:[],obstacles:[{x:0,y:0,w:520,h:78}]};
 const restore=C.restored,objective=C.objective;
 C.restored=value=>{
  const valid=(value?.room===arabia||value?.room===escape)?endStages.includes(value.stage)&&(value.stage.startsWith('arabia')?value.room===arabia:value.room===escape):value?.room===synagogue?value.stage==='synagogue-paul':value?.room===house?houseStages.includes(value.stage):value?.room===city?['city-call','city-search','city-house','city-paul'].includes(value.stage):value?.room===road&&stages.includes(value.stage);
  if(valid && value.finished && C.allDone(value)){
   const state=restore({...value,room:'gathering',stage:'chapter-complete'});
   state.paulMission=Number.isInteger(value.paulMission)?Math.max(0,Math.min(6,value.paulMission)):0;
   state.paulResponses=state.paulMission>=2?{disciple:!!value.paulResponses?.disciple,listener:!!value.paulResponses?.listener}:{};
   if(value.room===arabia||value.room===escape)return {...state,room:value.room,stage:value.stage,paulMission:value.room===arabia?3:value.stage==='escape-complete'?6:5,x:value.room===escape?132:Math.max(20,Math.min(345,Number.isFinite(value.x)?value.x:32)),y:value.room===escape?68:132};
   if(value.room===synagogue)return {...state,room:synagogue,stage:value.stage,x:Number.isFinite(value.x)?Math.max(16,Math.min(304,value.x)):160,y:Number.isFinite(value.y)?Math.max(60,Math.min(166,value.y)):154};
   if(value.room===house)return {...state,room:house,stage:value.stage,x:Math.max(16,Math.min(304,value.x||160)),y:Math.max(60,Math.min(166,value.y||153))};
   if(value.room===city){
    const migrated=value.cityVersion!==2;
    return {...state,room:city,stage:value.stage,cityVersion:2,
     x:migrated?(value.stage==='city-house'?houseDoor.x:40):Math.max(12,Math.min(cityWidth-13,Number.isFinite(value.x)?value.x:40)),
     y:migrated?(value.stage==='city-house'?houseDoor.y:255):Math.max(12,Math.min(cityHeight-12,Number.isFinite(value.y)?value.y:255))};
   }
   return {...state,room:road,stage:value.stage,x:Number.isFinite(value.x)?Math.max(16,Math.min(value.stage==='road-rest'?572:504,value.x)):40,y:['road-guided','road-arrival','road-rest'].includes(value.stage)?132:Number.isFinite(value.y)?Math.max(85,Math.min(165,value.y)):132};
  }
  return restore(chapterTwo(value?.room)?null:value);
 };
 C.objective=s=>s.room===arabia? (s.stage==='arabia-walk'?'Walk east along the desert path.':'Listen, then continue the journey.'):s.room===escape?(s.stage==='escape-complete'?'Chapter 2 complete. Paul has escaped Damascus.':s.stage==='escape-ready'?'Approach the basket and press E.':'The disciples are lowering Paul beyond the wall.'):['house-paul','city-paul','synagogue-paul'].includes(s.stage)?(s.paulMission>=6?'Chapter 2 complete.':s.paulMission===5?'Meet the disciples at the wall house in the northeast. Follow the northern lane east to the blue window.':s.paulMission===4?'Back in Damascus. Speak with the disciples at Judas’s house.':s.paulMission===3?'Speak with the disciple here or Ananias at Judas’s house to continue the journey.':s.paulMission===2?'Speak with the disciple and listener inside the synagogue.':s.paulMission===1?(s.room===synagogue?'Approach the reading table and press E to speak.':'Visit the synagogue on the north side of Straight Street, west of the garden passage.'):'Speak with Ananias at Judas’s house to meet the disciples.'):!chapterTwo(s.room)?objective(s):({
  'road-departure':'Begin the journey to Damascus.',
  'road-walk':'Walk east along the road toward Damascus.',
  'road-company':'Speak with your traveling companion.',
  'road-approach':'Continue east with your companions.',
  'road-light':'Listen to the voice on the road.',
  'road-guided':'Hold right to follow your companion into Damascus.',
  'road-arrival':'Enter Damascus with your companions.',
  'road-rest':'Walk east through the gate and offscreen into Damascus.',
  'city-call':'Hear the directions given to Ananias.',
  'city-search':'Find Judas’s house on Straight Street. Ask the residents for directions.',
  'city-house':'Press E at the doorway to enter the house of Judas.',
  'house-meeting':'Approach Saul and speak with him.',
  'house-healed':'Speak with Saul about his new beginning.',
  'house-baptized':'Share a meal with Saul at the table.',
  'house-rest':'Saul is strengthened. Press E to continue as Paul.',
  'house-paul':'You control Paul. Leave through the doorway at the bottom.',
  'city-paul':'Explore Damascus as Paul and speak with its residents.'
 })[s.stage];
 root.Journey={isPaul:s=>s.room===arabia||s.room===escape||['house-paul','city-paul','synagogue-paul'].includes(s.stage),road,city,house,synagogue,arabia,escape,endStages,synagogueDoor:{x:400,y:234},houseStages,houses,cityWidth,cityHeight,houseDoor,chapterTwo,stages};
})(globalThis);
