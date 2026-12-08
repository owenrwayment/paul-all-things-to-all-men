'use strict';
// Ground anchors shared by depth sorting and collision.
const DamascusDecor={
 items:[...[[565,340],[637,357],[572,406],[638,451],[333,99],[289,287]].map(([x,y])=>({kind:'planter',x,y})),
  ...[[734,410],[682,410]].map(([x,y])=>({kind:'jar',x,y})),
  ...[[83,233],[98,236],[467,239],[481,243],[571,451]].map(([x,y])=>({kind:'basket',x,y})),
  {kind:'bench',x:590,y:335},{kind:'crate',x:350,y:283},{kind:'crate',x:363,y:285},
  {kind:'cart',x:217,y:300},{kind:'rack',x:435,y:299},{kind:'cart',x:686,y:254},
  {kind:'bench',x:86,y:444},{kind:'rack',x:229,y:448},
  ...[[37,287],[164,303],[390,298],[490,448],[750,289],[178,446]].map(([x,y])=>({kind:'planter',x,y})),
  ...[[57,295],[243,304],[452,302],[715,256],[361,449]].map(([x,y])=>({kind:'jar',x,y}))],
 halfWidth(kind){return {bench:19,cart:22,rack:18}[kind]||9;},
 draw(c,{kind,x,y}){
  const r=(dx,dy,w,h,color)=>{c.fillStyle=color;c.fillRect(x+dx,y+dy,w,h);};
  if(kind==='jar'||kind==='planter')SceneryKit.jar(c,x,y,'#aa7953');
  if(kind==='basket')SceneryKit.basket(c,x,y);
  if(kind==='planter'){
   r(-1,-24,2,16,'#746342');
   for(let i=0;i<22;i++){
    const dx=((i*17+x)%19)-9,dy=-27+((i*13+x)%23)-11;
    r(dx,dy,4,3,['#4f6540','#71834a','#8e9b59'][i%3]);
    r(dx,dy,2,1,i%5===0?'#b77678':'#b1b379');
   }
  }
  if(kind==='bench'){
   r(-13,-4,3,5,'#685039');r(10,-4,3,5,'#685039');
   r(-15,-7,30,4,'#9b744c');r(-15,-8,30,1,'#d5b17a');
   r(-14,-15,2,9,'#71563b');r(12,-15,2,9,'#71563b');r(-14,-15,28,4,'#b58e5c');
  }
  if(kind==='crate'){
   r(-6,-12,13,12,'#977049');r(-6,-12,13,2,'#d5b482');
   for(let i=-4;i<7;i+=4)r(i,-10,1,9,'#c29b65');r(-6,-3,13,2,'#715039');
  }
  if(kind==='cart'){
   r(-18,-4,5,7,'#564735');r(13,-4,5,7,'#564735');r(-16,-2,1,3,'#c2a477');r(15,-2,1,3,'#c2a477');
   r(-17,-14,34,12,'#8a6240');r(-17,-14,34,2,'#d6b17a');r(-16,-6,32,2,'#bb8d57');
   for(let bx=-14;bx<16;bx+=6){r(bx,-12,4,4,'#aaba65');r(bx+1,-12,2,1,'#d8ce83');}
   r(17,-8,8,2,'#8a6240');
  }
  if(kind==='rack'){
   r(-14,-5,3,6,'#715139');r(11,-5,3,6,'#715139');r(-16,-7,32,3,'#bb905e');
   for(let bx=-12;bx<=8;bx+=10){r(bx,-14,7,7,'#b77e51');r(bx+1,-16,5,3,'#d4a671');r(bx+2,-16,3,1,'#685039');}
  }
 },
 props(){return this.items.map(item=>({y:item.y,draw:c=>this.draw(c,item)}));}
};
function drawDamascusDistrict(c){
 const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const width=Journey.cityWidth,height=Journey.cityHeight;
 fill(0,0,width,height,'#cbb88c');
 for(const [x,y,w,h] of [[0,235,800,57],[0,112,800,29],[0,418,800,37],[140,0,22,540],[307,0,26,540],[509,0,53,540],[770,0,30,540]]){
  fill(x,y,w,h,'#dbc59b');
  // Ragged, low-contrast dirt shoulders blend intersecting paths into their lots.
  for(let px=x;px<x+w;px+=7){
   const d=2+(px*13+y)%5;
   fill(px,y-d,7,d+2,'#d4bf95');fill(px,y+h-2,7,d+2,'#d4bf95');
  }
  for(let py=y;py<y+h;py+=9){
   const d=2+(py*7+x)%4;
   fill(x-d,py,d+2,9,'#d4bf95');fill(x+w-2,py,d+2,9,'#d4bf95');
  }
 }
 // Worn northern paving dissolves into dirt at junctions, rather than ending in a tile strip.
 for(const [x,y,w,h] of [[0,116,800,22]]){
  for(let py=y;py<y+h;py+=8)for(let px=x;px<x+w;px+=12){
   const inset=(Math.floor((py-y)/8)%2)*5,tw=Math.max(0,Math.min(10,x+w-px-inset));
   if((px*7+py*11)%5===0||[151,320,535,785].some(j=>Math.abs(px-j)<13))continue;
   fill(px+inset,py,tw,Math.min(6,y+h-py),'#d8c8a6');
   fill(px+inset,py,tw,1,'#e9dbbb');
  }
 }
 for(let i=0;i<180;i++)fill((i*43)%800,247+(i*7)%33,7+i%6,2,i%2?'#d5bc8f':'#dcc596');
 fill(548,318,100,145,'#d8c69d');
 for(let y=322;y<462;y+=11)for(let x=550;x<648;x+=16){
  const tw=Math.min(14,647-x);fill(x,y,tw,Math.min(9,463-y),(Math.floor(x/16)+Math.floor(y/11))%3?'#e6d5b0':'#92a39a');fill(x+1,y,Math.max(0,Math.min(10,tw-1)),1,'#f1e2c1');
 }
 // A dressed border contains the blue court; sparse approach stones sit in earth.
 fill(546,316,104,3,'#bda985');fill(546,463,104,3,'#bda985');
 fill(546,319,3,144,'#c7b58e');fill(647,319,3,144,'#c7b58e');
 for(const [x,y] of [[533,335],[536,350],[532,368],[536,386],[532,404],[536,424],[534,443],[561,470],[579,473]]){
  fill(x,y,10,6,'#c8b792');fill(x+1,y,8,1,'#e2d0aa');
 }
 // Low planting patches and loose stones furnish the setbacks without blocking lanes.
 for(const [x,y,w] of [[27,301,96],[175,307,109],[376,309,94],[660,307,94],[27,459,98],[391,458,90]]){
  for(let i=0;i<w;i+=5){
   const py=y+(i*7)%9;
   fill(x+i,py,4,2,'#a8a075');
   if(i%3===0){fill(x+i,py-2,2,3,'#7e8a56');fill(x+i+2,py-1,2,2,'#98a466');}
   if(i%7===0)fill(x+i,py+3,3,2,'#dfcba3');
  }
 }
 for(let i=0;i<6500;i++){
  const x=(i*227)%801,y=(i*73+Math.floor(i/7)*19)%540;
  fill(x,y,1+i%2,1,i%4?'#c4ae813d':'#f3dfb46b');
 }
 function arch(x,y,w,h){
  fill(x,y+4,w,h-4,'#7d6147');fill(x+3,y+1,w-6,h-1,'#7d6147');
  fill(x+2,y+5,w-4,h-7,'#45605e');
  fill(x+Math.floor(w/2),y+3,1,h-4,'#c8a47a');fill(x+2,y+11,w-4,2,'#b08a60');
  fill(x-2,y+h,w+4,2,'#efdfbc');
 }
 function foliage(x,y,seed,flowers=false){
  for(let i=0;i<22;i++){
   const px=x+((i*17+seed)%19)-9,py=y+((i*13+seed)%23)-11;
   fill(px,py,4,3,['#4f6540','#71834a','#8e9b59'][i%3]);
   fill(px,py,2,1,flowers&&i%5===0?'#b77678':'#b1b379');
  }
 }
 Journey.houses.forEach(([x,y,w,h],i)=>{
  const base=y+h,tall=[1,4,6,9,11].includes(i),flat=i%4===3,gabled=i%4===0,roof=tall?16:28,door=x+Math.floor(w/2);
  fill(x+5,y+8,w,h,'#8174533a');
  fill(x,y+roof,w,h-roof,['#ecdcba','#e3cfa9','#e9d8b3'][i%3]);
  fill(x,base-15,w,15,'#b9a37f');
  for(let py=base-14;py<base;py+=6)for(let px=x+(py%2)*7;px<x+w;px+=15){
   fill(px+1,py,Math.max(0,Math.min(13,x+w-px-1)),4,'#cbb796');fill(px+1,py,Math.max(0,Math.min(12,x+w-px-1)),1,'#ddcba9');
  }
  fill(x+2,y+roof,3,h-roof-2,'#f7e9cc');fill(x+w-3,y+roof,3,h-roof,'#ad9572');
  if(!flat){
  c.fillStyle=i%3===1?'#9c7050':'#a95f40';
  c.beginPath();c.moveTo(x+8,y);c.lineTo(x+w-8,y);c.lineTo(x+w,y+roof);c.lineTo(x,y+roof);c.closePath();c.fill();
  c.save();c.beginPath();c.moveTo(x+8,y);c.lineTo(x+w-8,y);c.lineTo(x+w,y+roof);c.lineTo(x,y+roof);c.closePath();c.clip();
  for(let py=y+2;py<y+roof;py+=5)for(let px=x+(py%2)*5;px<x+w;px+=10){
   fill(px,py,8,3,i%3===1?'#c39870':'#ce8a5d');fill(px,py,7,1,i%3===1?'#e0bb8c':'#e3ae79');
  }
  c.restore();fill(x-1,y+roof,w+2,3,'#e9d5ac');fill(x,y+roof+3,w,2,'#9c805b');
  }else{
   // The roof terrace fills the full solid footprint, including the formerly invisible rear strip.
   fill(x,y,w,roof,'#c6b18a');fill(x+4,y+4,w-8,roof-8,'#d9c7a3');
   fill(x,y,w,3,'#f0dfbb');fill(x,y,3,roof,'#ead7b0');fill(x+w-3,y,3,roof,'#a8916d');
   for(let px=x+10;px<x+w-8;px+=17)fill(px,y+6,10,1,'#c9b58f');
   fill(x-2,y+roof-5,w+4,8,'#d3bc95');fill(x-2,y+roof-6,w+4,2,'#f1e1be');
   for(let px=x+4;px<x+w;px+=14)fill(px,y+roof+2,4,4,'#957a59');
  }
  if(gabled){
   c.fillStyle='#f0dfbd';c.beginPath();c.moveTo(x+28,y+roof);c.lineTo(x+w/2,y+5);c.lineTo(x+w-28,y+roof);c.closePath();c.fill();
   fill(door-4,y+roof-10,8,8,'#745f48');fill(door-1,y+roof-10,2,8,'#b69264');
  }
  const wy=tall?base-27:y+roof+8;
  if(tall){
   for(const wx of [x+13,x+Math.floor(w/2)-6,x+w-27])arch(wx,y+roof+6,12,17);
   fill(x,y+roof+26,w,3,'#c0a17a');fill(x,y+roof+25,w,1,'#f4e6c7');
   fill(door-19,y+roof+24,38,3,'#72533b');
   for(let bx=door-17;bx<door+19;bx+=5)fill(bx,y+roof+18,2,7,'#94704c');
   fill(door-19,y+roof+17,38,2,'#ba925f');
  }
  arch(x+14,wy,13,24);arch(x+w-28,wy,13,24);
  fill(door-8,base-25,16,25,'#c1a479');fill(door-6,base-23,12,23,'#5b5140');
  for(let px=door-5;px<door+6;px+=4)fill(px,base-22,1,22,'#846445');
  fill(door+3,base-12,2,2,'#d6b775');fill(door-10,base,20,3,'#f0dfb9');
  if(i===4){fill(door-10,y+roof+5,20,18,'#486d80');fill(door-12,y+roof+23,24,3,'#eed9ad');fill(door-1,y+roof+5,2,18,'#c7b18a');}
  if(i===7){
   for(const cx of [x+5,x+w-9]){fill(cx,base-39,4,39,'#cbb88f');fill(cx-2,base-39,8,3,'#f3dfb6');fill(cx-2,base-3,8,3,'#eddbb8');}
   fill(door-12,base-44,24,12,'#775c42');fill(door-8,base-42,16,8,'#e6d3a9');fill(door-9,base-43,2,10,'#ba9566');fill(door+7,base-43,2,10,'#ba9566');
  }
  if([2,6,12].includes(i)){
   fill(door+12,base-24,12,19,'#3b596d');fill(door+13,base-23,9,15,'#58838b');fill(door+13,base-10,9,1,'#deca92');
  }
  if(i%2===0){
   foliage(x+5,y+roof+13,i*11,i%4===0);foliage(x+w-6,base-17,i*7);
  }
 });
 // A raised terracotta basin anchors the southern courtyard.
 c.fillStyle='#aa7651';c.beginPath();c.ellipse(620,408,20,11,0,0,Math.PI*2);c.fill();
 c.fillStyle='#e1b789';c.beginPath();c.ellipse(620,401,20,10,0,0,Math.PI*2);c.fill();
 c.fillStyle='#537f7b';c.beginPath();c.ellipse(620,401,16,7,0,0,Math.PI*2);c.fill();
 fill(614,400,12,1,'#9ac0ad');fill(618,390,4,11,'#c3a77b');fill(617,389,6,2,'#efdbb7');
 fill(619,390,1,12,'#dce8ca');
 // Dyer's cloth and small goods identify the northern branch.
 fill(351,128,34,2,'#7e6548');for(let x=354;x<384;x+=10){fill(x,130,8,11,x%3?'#537b87':'#a67a59');fill(x+1,130,1,10,'#cfbe90');}
}

