'use strict';
const ExtraCast={town:null,seated:null,
 drawSeated(c,n){if(!this.seated)return;c.drawImage(this.seated,n.seated*24,(n.seatDir||0)*32,24,32,Math.round(n.x)-12,Math.round(n.y)-30,24,32);},
 drawTown(c,n,dir){if(!this.town)return;const pose=n.moving?[1,0,2,0][Math.floor((n.distance||0)/5)%4]:0;c.drawImage(this.town,dir*24,(n.town*3+pose)*32,24,32,Math.round(n.x)-12,Math.round(n.y)-30,24,32);}
};
// Populate the six raised chairs and all twelve places on the four benches.
const principal=Chapter.rooms.council.npcs;
Object.assign(principal.find(n=>n.id==='priest'),{x:150,y:74,seated:0});
Object.assign(principal.find(n=>n.id==='elder'),{x:118,y:74,seated:1});
for(const [i,x] of [86,182,214,246].entries())principal.push({id:'north-seat-'+i,name:'Council member',x,y:74,cast:2+i%2,seated:2+i%2,silent:true});
for(const hipX of [44,74,246,276])for(const hipY of [87,111,135]){const left=hipX<160;principal.push({id:`bench-${hipX}-${hipY}`,name:'Council member',x:hipX+(left?6:-6),y:hipY+10,cast:2,seated:2+(Math.floor((hipY-87)/24)+(hipX<160?0:1))%2,seatDir:left?2:1,hipX,hipY,silent:true});}
for(const [room,npc] of [
 ['water',{id:'town-woman',name:'Resident',x:207,y:116,town:0}],
 ['market',{id:'town-artisan',name:'Artisan',x:214,y:111,town:1}]
])Chapter.rooms[room].npcs.push({...npc,silent:true,wander:{x:24,y:60,w:272,h:103}});
loadCastSheet('assets/council-seated-v2.png',3,(src,frames)=>{
 const out=document.createElement('canvas');out.width=96;out.height=96;const c=out.getContext('2d');
 // One scale per identity across its front and both side poses, preserving adult head/torso scale.
 for(let person=0;person<4;person++){
  const set=[frames[person],frames[4+person],frames[8+person]],scale=Math.min(23/Math.max(...set.map(b=>b.w)),30/Math.max(...set.map(b=>b.h)));
  set.forEach((b,pose)=>castFrame(c,src,b,person*24,pose*32,24,32,scale));
 }
 hardAlpha(c,96,96);ExtraCast.seated=out;if(typeof finishLoading==='function')finishLoading();
});
loadCastSheet('assets/town-residents-v1.png',6,(src,frames)=>{
 const out=document.createElement('canvas');out.width=96;out.height=192;const c=out.getContext('2d');
 for(let person=0;person<2;person++){
  const set=frames.slice(person*12,person*12+12),scale=Math.min(22/Math.max(...set.map(b=>b.w)),30/Math.max(...set.map(b=>b.h)));
  set.forEach((b,i)=>castFrame(c,src,b,i%4*24,(person*3+Math.floor(i/4))*32,24,32,scale));
  for(let dir=0;dir<4;dir++)for(let pose=1;pose<=2;pose++){const sy=person*96,dy=sy+pose*32;c.clearRect(dir*24,dy,24,13);c.drawImage(out,dir*24,sy,24,13,dir*24,dy,24,13);}
 }
 hardAlpha(c,96,192);ExtraCast.town=out;if(typeof finishLoading==='function')finishLoading();
});
