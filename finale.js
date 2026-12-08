'use strict';
let finaleTime=0,finaleShown=null,SaulAtlas=null;
const finaleActive=()=>Finale.active(state);
function finaleUI(){
 $('.game').classList.toggle('cutscene',finaleActive());
 const complete=state.stage==='chapter-complete',waiting=state.stage==='testimony-complete';
 $('#finale-title').hidden=!complete;$('#return-menu').hidden=!complete;$('#chapter-result').hidden=!complete&&!waiting;
 $('#result-heading').textContent=complete?'Opening sequence complete':'Stephen has finished speaking';
 $('#result-copy').textContent=complete?'Paul’s journey continues in the next chapter.':'Continue to the council’s reaction and the exterior finale when ready.';
 $('#continue-finale').hidden=!waiting;$('#replay-finale').hidden=!complete;
 if(finaleActive()){$('#escort-status').textContent='';$('#hint').textContent='';}
}
function enterFinale(){
 if(state.stage!=='testimony-complete'&&!finaleActive())return;
 closeDialogue();state=Finale.next(state);finaleTime=0;finaleShown=null;player.x=160;player.y=126;keys.clear();save();showFinaleBeat();updateUI();
}
function showFinaleBeat(){
 if(!finaleActive()||finaleShown===state.stage)return;
 finaleShown=state.stage;const beat=Finale.beat(state);
 if(beat)startDialogue([beat.line],enterFinale);else closeDialogue();
 updateUI();
}
$('#continue-finale').onclick=enterFinale;
$('#replay-finale').onclick=()=>{if(state.stage!=='chapter-complete')return;state.stage='testimony-complete';enterFinale();};
// Paul/Saul: one identity, four directions and three poses at the cast's scale.
loadCastSheet('assets/paul-motion-v2.png',3,(src,frames)=>{
 const out=document.createElement('canvas');out.width=96;out.height=96;const c=out.getContext('2d');
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 frames.forEach((b,i)=>{
  const dir=i%4,row=Math.floor(i/4),dh=30,dw=Math.min(22,Math.round(b.w*(dh/b.h)*(dir===1||dir===2?1.12:1.08)));
  c.save();if(dir===1){c.translate(48,row*32);c.scale(-1,1);}else c.translate(dir*24,row*32);
  c.drawImage(src,b.x,b.y,b.w,b.h,Math.floor((24-dw)/2),31-dh,dw,dh);c.restore();
 });
 // Generated profiles both face right: the whole left column is mirrored above.
 for(let dir=0;dir<4;dir++)for(let pose=1;pose<=2;pose++){c.clearRect(dir*24,pose*32,24,13);c.drawImage(out,dir*24,0,24,13,dir*24,pose*32,24,13);}
 hardAlpha(c,96,96);SaulAtlas=out;finishLoading();
});
function drawPaul(x,y,dir=0,moving=false,distance=0){
 if(SaulAtlas)actor(SaulAtlas,moving?[1,0,2,0][Math.floor(distance/5)%4]:0,dir,x,y);
}
const exterior=document.createElement('canvas');exterior.width=520;exterior.height=180;
function buildExterior(){SceneryKit.exteriorBackdrop(exterior.getContext('2d'));}
buildExterior();
function garment(x,y,color){
 ctx.fillStyle='#78694d55';ctx.fillRect(x-12,y,25,2);
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x-12,y);ctx.lineTo(x-8,y-4);ctx.lineTo(x-10,y-7);ctx.lineTo(x-4,y-9);ctx.lineTo(x+1,y-6);ctx.lineTo(x+7,y-8);ctx.lineTo(x+11,y-4);ctx.lineTo(x+9,y-1);ctx.lineTo(x+14,y+2);ctx.lineTo(x+2,y+1);ctx.lineTo(x-3,y+3);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#d4c1a0';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-7,y-5);ctx.lineTo(x+3,y-2);ctx.lineTo(x+8,y-3);ctx.moveTo(x-2,y-5);ctx.lineTo(x+1,y+1);ctx.stroke();
}
function drawFinaleCouncil(id,t){
 ctx.drawImage(backgrounds.council,0,0);const rushing=id==='rush',u=Math.min(t/1.4,1),actors=[];
 for(const n of inhabitants.council){const moving=rushing&&n.cast>=2&&n.seated===undefined;const x=moving?n.x+(160-n.x)*u*.66:n.x,y=moving?n.y+(126-n.y)*u:n.y;actors.push({y,draw:()=>CouncilCast.draw(ctx,{...n,x,y,moving: moving&&u<1,distance:t*39},facingDirection(160-x,126-y))});}
 actors.push({y:126,draw:()=>actor(atlas,0,3,160,126)});
 for(const p of SceneryKit.props('council'))actors.push(p);actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw(ctx));
 if(id==='vision'||id==='vision-words'){
  ctx.save();ctx.globalAlpha=.14+Math.min(t,1)*.12;ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.moveTo(135,0);ctx.lineTo(181,0);ctx.lineTo(195,131);ctx.lineTo(127,131);ctx.fill();ctx.globalAlpha=.12;ctx.fillRect(0,0,320,180);ctx.restore();
 }
 if(rushing&&u>.65){ctx.save();ctx.globalAlpha=(u-.65)/.35*.85;rect(0,0,320,180,'#142027');ctx.restore();}
}
function drawFinaleOutside(id,t){
 const u=Math.min(t/2,1),late=!['outside','garments'].includes(id);
 const camera=id==='outside'?0:id==='garments'?Math.round(160*u):id==='saul'?160+Math.round(40*u):id==='chapter-complete'?200:160;
 ctx.save();ctx.translate(-camera,0);ctx.drawImage(exterior,0,0);
 if(id==='outside'){
  const step=Math.min(t,1.5)*22;actor(atlas,t<1.5?[1,0,2,0][Math.floor(step/5)%4]:0,2,115+step,111);
  for(let i=0;i<3;i++)CouncilCast.draw(ctx,{cast:2+i%2,x:94+step+i*17,y:103+i*12,moving:t<1.5,distance:step},2);
 }
 // Keep Stephen and the rear escort at their arrival positions. The camera
 // naturally leaves them behind while the other two witnesses approach Saul.
 if(id!=='outside'){
  CouncilCast.draw(ctx,{cast:2,x:127,y:103,moving:false,distance:33},2);
  actor(atlas,0,2,148,111);
 }
 if(id!=='outside')drawPaul(360,113,1);
 if(id==='garments'){
  for(let i=0;i<2;i++){
   const startX=i===0?161:144,startY=i===0?127:115;
   const x=startX+(336-startX)*u,y=startY+(109+i*17-startY)*u;
   CouncilCast.draw(ctx,{cast:2+i,x,y,moving:u<1,distance:u*(336-startX)},2);
  }
 }
 if(late||(id==='garments'&&u>.75)){garment(338,126,'#a98454');garment(351,138,'#7a8d98');}
 // Stephen and the violence remain outside the camera view. No projectiles, impacts or body.
 if(id==='stoning')for(let i=0;i<2;i++)CouncilCast.draw(ctx,{cast:2+i,x:336-Math.min(t/1.5,1)*210,y:109+i*17,moving:t<1.5,distance:t*39},1);
 for(const prop of SceneryKit.exteriorProps())prop.draw(ctx);
 ctx.restore();
 if(id==='death'){ctx.save();ctx.globalAlpha=.18*Math.min(t/2,1);rect(0,0,320,180,'#142027');ctx.restore();}
}
function renderFinale(dt){
 keys.clear();if(!ready)return;
 if(!modalOpen()&&$('#restart-confirm').hidden&&!$('#story-intro').open){finaleTime+=dt;showFinaleBeat();}
 const beat=Finale.beat(state),id=beat?.id||'chapter-complete';
 if(beat?.scene==='council')drawFinaleCouncil(id,finaleTime);else drawFinaleOutside(id,finaleTime);
 $('#hint').textContent='';
}
updateUI();




// A small linen wrap follows the existing head in every pose, including the rotated fall.
function paulBlindfolded(){
 if(['road-light','road-guided','road-arrival','road-rest'].includes(state.stage))return true;
 return state.stage==='house-meeting'&&!(index>=1&&lines[0]?.[0]==='ANANIAS');
}
function drawPaulBlindfold(x,y,dir){
 if(!paulBlindfolded())return;
 const left=Math.round(x)-5,top=Math.round(y)-24;
 ctx.fillStyle='#82765e';ctx.fillRect(left,top,10,3);
 ctx.fillStyle='#e5d7b6';ctx.fillRect(left,top,10,2);
 const knot=dir===2?left-1:dir===1?left+9:left+8;
 ctx.fillStyle='#c9b995';ctx.fillRect(knot,top+1,2,4);
 ctx.fillStyle='#f1e5cb';ctx.fillRect(left+1,top,8,1);
}
