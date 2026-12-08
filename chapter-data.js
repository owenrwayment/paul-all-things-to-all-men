(function(root){
const common=[{x:0,y:0,w:320,h:45},{x:0,y:0,w:8,h:180},{x:312,y:0,w:8,h:180},{x:0,y:175,w:320,h:5}];
const exits={north:{x:160,y:57},south:{x:160,y:163},west:{x:19,y:110},east:{x:301,y:110}};
const rooms={
 gathering:{name:'Gathering courtyard',links:{east:'lane'},obstacles:[{x:30,y:58,w:40,h:22},{x:241,y:64,w:39,h:20},{x:246,y:136,w:35,h:22}],npcs:[{id:'disciple',name:'Fellow disciple',x:108,y:103,row:2}]},
 market:{name:'Market lane',links:{south:'lane',east:'discussion'},obstacles:[{x:22,y:48,w:77,h:35},{x:253,y:53,w:52,h:32},{x:15,y:130,w:45,h:35},{x:263,y:131,w:43,h:36}],npcs:[{id:'merchant',name:'Merchant',x:125,y:94,row:3,main:true}]},
 water:{name:'Water courtyard',links:{west:'lane'},obstacles:[{x:45,y:58,w:47,h:34},{x:241,y:133,w:35,h:28}],npcs:[{id:'listener',name:'Listener',x:121,y:112,row:0}]},
 discussion:{name:'Discussion court',links:{west:'market'},obstacles:[{x:36,y:55,w:50,h:25},{x:250,y:58,w:40,h:23}],npcs:[{id:'opponent',name:'Questioner',x:186,y:100,row:1},{id:'bystander',name:'Bystander',x:218,y:121,row:2}]}
};
rooms.lane={name:'Olive lane',links:{west:'gathering',north:'market',east:'water'},obstacles:[{x:43,y:52,w:55,h:40},{x:180,y:132,w:60,h:40}],npcs:[{id:'neighbor',name:'Neighbor',x:210,y:100,row:2,wander:{x:185,y:86,w:54,h:33}}]};
rooms.gathering.portals={east:120};rooms.lane.portals={west:120,north:137,east:85};rooms.market.portals={south:137,east:110};rooms.water.portals={west:85};rooms.discussion.portals={west:110};
rooms.water.npcs[0].wander={x:111,y:104,w:53,h:29};
rooms.discussion.npcs[1].wander={x:211,y:119,w:30,h:30};
rooms.council={name:'Council chamber · layout preview',links:{south:'discussion'},portals:{south:160},npcs:[],obstacles:[{x:61,y:48,w:198,h:28},{x:35,y:73,w:18,h:73},{x:65,y:73,w:18,h:73},{x:237,y:73,w:18,h:73},{x:267,y:73,w:18,h:73},{x:19,y:53,w:15,h:19},{x:286,y:53,w:15,h:19}]};
rooms.discussion.links.north='council';rooms.discussion.portals.north=160;
rooms.exterior={name:'Jerusalem · Outside the walls',links:{west:'discussion'},portals:{},gate:{x:92,y:86},obstacles:[{x:0,y:45,w:245,h:35},{x:20,y:112,w:20,h:11},{x:54,y:154,w:27,h:11},{x:213,y:131,w:25,h:11},{x:278,y:137,w:19,h:19}],npcs:[]};
rooms.discussion.links.east='exterior';rooms.discussion.portals.east=110;
// Jerusalem's side streets share the ordinary two-way passage system.
rooms.artisans={name:'Artisans’ quarter',links:{},portals:{},npcs:[],obstacles:[
 {x:34,y:60,w:65,h:16},{x:20,y:74,w:19,h:14},{x:80,y:79,w:22,h:12},
 {x:210,y:75,w:37,h:12},{x:263,y:72,w:34,h:13},{x:275,y:91,w:13,h:8},{x:28,y:133,w:14,h:6},{x:50,y:139,w:8,h:7},{x:278,y:144,w:11,h:8}]};
rooms.houseCourt={name:'House · vine courtyard',links:{},portals:{},npcs:[],obstacles:[
 {x:28,y:74,w:55,h:20},{x:76,y:140,w:44,h:13},{x:270,y:62,w:12,h:8}]};
rooms.upperRoom={name:'House · upper room',links:{},portals:{},npcs:[],obstacles:[
 {x:26,y:89,w:28,h:18},{x:191,y:96,w:55,h:13},{x:229,y:137,w:55,h:23}]};
rooms.portico={name:'Temple approach · columned portico',links:{},portals:{},npcs:[],obstacles:
 [27,70,110,195,235,278].map(x=>({x,y:66,w:15,h:8}))};
// Two basins separated by a walkable central causeway.
rooms.bethesda={name:'Bethesda-inspired pool court',links:{},portals:{},npcs:[],
 obstacles:[{x:43,y:64,w:234,h:39},{x:43,y:118,w:234,h:36},{x:282,y:74,w:20,h:13},{x:12,y:145,w:22,h:13}]};
function connect(a,dir,b,back,at){
 rooms[a].links[dir]=b;rooms[a].portals[dir]=at;
 rooms[b].links[back]=a;rooms[b].portals[back]=at;
}
connect('market','north','artisans','south',183);
rooms.artisans.portals.south=160;
connect('artisans','north','portico','south',160);
connect('portico','east','bethesda','west',135);
rooms.bethesda.portals.west=110;
connect('lane','south','houseCourt','north',140);
connect('houseCourt','east','upperRoom','west',111);
rooms.upperRoom.portals.west=130;
// Residents may roam the courtyard floor, but stay clear of screen exits.
for(const room of Object.values(rooms))for(const npc of room.npcs)if(npc.wander)npc.wander={x:24,y:60,w:272,h:103};
function exitFor(id,dir){if(id==='exterior'&&dir==='west')return {x:rooms.exterior.gate.x,y:rooms.exterior.gate.y+16};const a=rooms[id].portals[dir];return dir==='east'?{x:301,y:a}:dir==='west'?{x:19,y:a}:dir==='north'?{x:a,y:57}:{x:a,y:163};}
function boundaries(id){const r=rooms[id],out=[];for(const d of ['north','south','west','east']){const vertical=d==='west'||d==='east',length=vertical?180:320,a=r.portals[d],start=vertical?0:0,fixed=d==='east'?312:d==='south'?174:0,thickness=d==='north'?45:8;const add=(at,len)=>{if(len>0)out.push(vertical?{x:fixed,y:at,w:thickness,h:len}:{x:at,y:fixed,w:len,h:thickness});};if(a===undefined)add(start,length);else{add(0,a-22);add(a+22,length-a-22);}}if(r.portals.north!==undefined){const a=r.portals.north;out.push({x:a-23,y:0,w:4,h:46},{x:a+19,y:0,w:4,h:46});}return out;}
const dialogues={
 intro:[['FELLOW DISCIPLE','There are people nearby asking about Jesus.'],['STEPHEN','Where are they gathering?'],['FELLOW DISCIPLE','Along the market, by the water courtyard, and near the meeting place.'],['FELLOW DISCIPLE','You can visit them in any order. I will be here when you return.']],
 merchant:[['MERCHANT','You are Stephen? We have heard you speaking about Jesus.'],['STEPHEN','What would you like to know?'],['MERCHANT','Why do you still speak of him after his death?'],['STEPHEN','Because we proclaim that God raised him from the dead.'],['MERCHANT','Then you are speaking of more than a teacher.'],['STEPHEN','We proclaim him as the Christ.'],['MERCHANT','I must remain here, but I will listen when you come this way again.']],
 listener:[['LISTENER','I have heard pieces of what you teach. Never enough to understand.'],['STEPHEN','Then ask what you wish.'],['LISTENER','Could I come and listen, even if I am unsure?'],['STEPHEN','Yes. Come with your questions.'],['LISTENER','I do not know which courtyard you mean.'],['STEPHEN','I can show you. Come with me.']],
 arrival:[['LISTENER','Here?'],['STEPHEN','Here. The others will welcome you.'],['FELLOW DISCIPLE','You are welcome to sit with us.'],['LISTENER','Thank you for showing me the way.']],
 opponent:[['QUESTIONER','You speak confidently about Jesus. On what authority?'],['STEPHEN','Let us speak of the promises God gave our fathers.'],['BYSTANDER','What do those promises have to do with him?'],['STEPHEN','I proclaim Jesus as the fulfillment of God’s promises.'],['QUESTIONER','And you expect us to accept your claim?'],['STEPHEN','Hear what I am saying, and consider the testimony.']],
 history:[['STEPHEN','Our history tells of God calling Abraham and delivering our people through Moses.'],['STEPHEN','I speak of Jesus in that same story of God’s faithfulness.'],['QUESTIONER','I have heard you. I still have questions.']],
 finish:[['FELLOW DISCIPLE','You have spoken with the people in the city.'],['STEPHEN','Some wished to hear more. Others disputed what I taught.'],['FELLOW DISCIPLE','Stay with us a while.'],['NARRATION','The exploration portion of Chapter 1 is complete. The council scene and title reveal will follow in the next build.']]
};
function initial(){return {room:'gathering',x:160,y:133,merchant:false,listener:false,discussion:false,escort:false,finished:false};}
function complete(s,key){return {...s,[key]:true,...(key==='listener'?{escort:false}:{})};}
function allDone(s){return s.merchant&&s.listener&&s.discussion;}
function objective(s){if(s.finished)return 'Exploration complete. You can revisit the courtyards and preview the council chamber.';if(allDone(s))return 'Return to the gathering courtyard and speak with the fellow disciple.';if(s.escort)return 'Guide the listener to the fellow disciple in the gathering courtyard.';return `Speak with the three groups (${['merchant','listener','discussion'].filter(k=>s[k]).length}/3 complete).`;}
function restored(value){const fresh=initial();if(!value||!rooms[value.room])return fresh;for(const k of ['merchant','listener','discussion','escort','finished'])fresh[k]=value[k]===true;fresh.escort=fresh.escort&&!fresh.listener;fresh.finished=fresh.finished&&allDone(fresh);fresh.room=value.room;fresh.x=Number.isFinite(value.x)?Math.max(15,Math.min(305,value.x)):160;fresh.y=Number.isFinite(value.y)?Math.max(55,Math.min(167,value.y)):133;return fresh;}
const api={common,exits,exitFor,boundaries,rooms,dialogues,initial,complete,allDone,objective,restored};root.Chapter=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
