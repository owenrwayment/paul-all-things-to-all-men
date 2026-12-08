// Character study conversations; these do not advance the story checkpoint.
const CouncilCast={
 portraits:{'HIGH PRIEST':0,'COUNCIL ELDER':1,'WITNESS ONE':2,'WITNESS TWO':3},
 dialogue:{
  priest:[['HIGH PRIEST','Are these things so?',{label:'Acts 7:1 · KJV',chapter:7,verses:'1'}],['STEPHEN','Men, brethren, and fathers, hearken.',{label:'Acts 7:2 · KJV excerpt',chapter:7,verses:'2'}]],
  elder:[['COUNCIL ELDER','We are listening. Speak.']],
  witnessOne:[['WITNESS ONE','This man speaks against this holy place and the law.',{label:'Acts 6:13 · Adapted false accusation',chapter:6,verses:'13'}]],
  witnessTwo:[['WITNESS TWO','We heard him say that Jesus of Nazareth would destroy this place and change the customs Moses handed down.',{label:'Acts 6:14 · Adapted false accusation',chapter:6,verses:'14'}]]
 },
 idle:null,motion:null,faces:[],
 draw(c,n,dir){
  if(n.seated!==undefined){ExtraCast.drawSeated(c,n);return;}
  const moving=n.cast>=2&&this.motion,source=moving?this.motion:this.idle;
  if(!source)return;
  const pose=n.moving?[1,0,2,0][Math.floor((n.distance||0)/5)%4]:0;
  const sx=moving?dir*24:n.cast*24,sy=moving?((n.cast-2)*3+pose)*32:0;
  c.fillStyle='#6b654b55';c.fillRect(Math.round(n.x)-8,Math.round(n.y)-2,16,3);
  c.drawImage(source,sx,sy,24,32,Math.round(n.x)-12,Math.round(n.y)-30,24,32);
 },
 portrait(c,name){const i=this.portraits[name];if(i===undefined)return false;if(this.faces[i])c.drawImage(this.faces[i],0,0,64,64);return true;}
};
Chapter.rooms.council.npcs=[
 {id:'priest',name:'High priest',x:160,y:69,cast:0},
 {id:'elder',name:'Council elder',x:100,y:69,cast:1},
 {id:'witnessOne',name:'First witness',x:114,y:108,cast:2},
 {id:'witnessTwo',name:'Second witness',x:206,y:108,cast:3}
];
// Extract frames at transparent gutters; one scale for each animation set.
function loadCastSheet(url,rows,done,columns=4){const image=new Image();image.onload=()=>{
 const src=document.createElement('canvas');src.width=image.width;src.height=image.height;const c=src.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);const w=src.width,h=src.height,data=c.getImageData(0,0,w,h).data;
 function edges(size,count,vertical){const out=[0];for(let k=1;k<count;k++){let best=Math.round(size*k/count),score=Infinity;for(let v=Math.max(0,Math.floor(size*(k/count-.07)));v<Math.min(size,Math.ceil(size*(k/count+.07)));v++){let occupied=0;for(let u=0;u<(vertical?h:w);u++)if(data[(vertical?u*w+v:v*w+u)*4+3]>160)occupied++;const rank=occupied*10000+Math.abs(v-size*k/count);if(rank<score){best=v;score=rank;}}out.push(best);}out.push(size);return out;}
 const xs=edges(w,columns,true),ys=edges(h,rows,false),frames=[];
 for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){let l=w,t=h,r=-1,b=-1;for(let y=ys[row];y<ys[row+1];y++)for(let x=xs[col];x<xs[col+1];x++)if(data[(y*w+x)*4+3]>160){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}if(r<l)throw Error('Missing council art frame');frames.push({x:l,y:t,w:r-l+1,h:b-t+1});}
 done(src,frames);
 };image.onerror=()=>{console.error('Council artwork failed to load:',url);const note=document.querySelector('#loading');if(note)note.textContent='Council artwork could not load. Refresh to retry.';};image.src=url;}
function castFrame(c,src,b,x,y,w,h,scale){const dw=Math.round(b.w*scale),dh=Math.round(b.h*scale);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(src,b.x,b.y,b.w,b.h,x+Math.floor((w-dw)/2),y+h-dh-1,dw,dh);}
function hardAlpha(c,w,h){const p=c.getImageData(0,0,w,h);for(let i=3;i<p.data.length;i+=4)p.data[i]=p.data[i]<160?0:255;c.putImageData(p,0,0);}
// Keep the head, collar and upper shoulders together. A cut at the neck
// makes the idle head appear to float when the stride shifts the collar.
function steadyWalkUpperBody(context, sheet, firstRow=0){
 const upperBodyHeight=17, idleY=firstRow*32;
 for(let direction=0;direction<4;direction++)for(let pose=1;pose<=2;pose++){
  const x=direction*24, y=idleY+pose*32;
  context.clearRect(x,y,24,upperBodyHeight);
  context.drawImage(sheet,x,idleY,24,upperBodyHeight,x,y,24,upperBodyHeight);
 }
}
loadCastSheet('assets/council-cast-v1.png',2,(src,frames)=>{
 CouncilCast.faces=frames.slice(0,4).map(b=>{const out=document.createElement('canvas');out.width=out.height=64;const c=out.getContext('2d');castFrame(c,src,b,0,0,64,64,Math.min(62/b.w,62/b.h));hardAlpha(c,64,64);return out;});
 const out=document.createElement('canvas');out.width=96;out.height=32;const c=out.getContext('2d');frames.slice(4).forEach((b,i)=>castFrame(c,src,b,i*24,0,24,32,Math.min(22/b.w,30/b.h)));hardAlpha(c,96,32);CouncilCast.idle=out;if(typeof finishLoading==='function')finishLoading();
});
loadCastSheet('assets/witness-motion-v2.png',6,(src,frames)=>{
 const out=document.createElement('canvas');out.width=96;out.height=192;const c=out.getContext('2d');
 for(let person=0;person<2;person++){const set=frames.slice(person*12,person*12+12),scale=Math.min(22/Math.max(...set.map(b=>b.w)),30/Math.max(...set.map(b=>b.h)));set.forEach((b,i)=>castFrame(c,src,b,(i%4)*24,(person*3+Math.floor(i/4))*32,24,32,scale));}
 for(let person=0;person<2;person++)steadyWalkUpperBody(c,out,person*3);
 // Source left profiles face right; render a mirrored profile for left movement.
 for(let row=0;row<6;row++){const frame=document.createElement('canvas');frame.width=24;frame.height=32;frame.getContext('2d').drawImage(out,48,row*32,24,32,0,0,24,32);c.clearRect(24,row*32,24,32);c.save();c.translate(48,row*32);c.scale(-1,1);c.drawImage(frame,0,0);c.restore();}
 hardAlpha(c,96,192);CouncilCast.motion=out;if(typeof finishLoading==='function')finishLoading();
});

