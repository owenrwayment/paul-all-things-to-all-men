// Reusable pixel scenery. Ground decoration is walkable; furniture is placed
// inside the matching room obstacles in chapter-data.js.
const SceneryKit=(()=>{
 function fill(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
 function paving(c,x,y,w,h,style='courtyard'){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  if(style!=='council'){
   fill(c,x,y,w,h,'#b8a27e');
   // Fixed room coordinates: drawing an exit crop gives exactly the same
   // stones as drawing the entire floor, with no inset patch or grid restart.
   for(let py=3;py<180;py+=10)for(let px=(py%20===13?-9:3);px<320;px+=22){
    const n=((px*73856093^py*19349663)>>>0)%100,sw=20-n%3;
    fill(c,px+1,py+1,sw,8,['#ddc9a0','#e4d2ac','#d3bd94','#dac59e'][n%4]);
    fill(c,px+2,py+1,sw-3,1,'#f0dfbc');fill(c,px+sw,py+3,1,5,'#c3ad86');
    if(n>60){fill(c,px+5,py+5,3,1,'#c9b38d');fill(c,px+8,py+6,1,1,'#c9b38d');}
    if(n<22)fill(c,px+2,py+7,2,1,'#b8a27e');
   }
   c.restore();return;
  }
  const council=style==='council',market=style==='market';
  fill(c,x,y,w,h,council?'#8b8778':market?'#ccb78b':'#c8b58d');
  const tw=council?20:16,th=council?14:16,ox=council?10:0,oy=council?48:0;
  for(let py=Math.floor((y-oy)/th)*th+oy;py<y+h;py+=th)for(let px=Math.floor((x-ox)/tw)*tw+ox;px<x+w;px+=tw){
   const v=((px*73856093^py*19349663)>>>0)%100;
   fill(c,px+(council?0:1+(market&&py%32===0?1:0)),py+(council?0:1),tw-2,th-2,(council?['#aaa18a','#b6ab91','#a49b86']:['#decba2','#d7c299','#e1cea8','#d4be94'])[v%(council?3:4)]);
   fill(c,px+(council?1:3),py+(council?0:2),council?16:8,1,council?'#c7bda1':'#e9d8b2');
  }c.restore();
 }
 function steps(c,x,y,w,count=3){for(let i=0;i<count;i++){fill(c,x,y+i*7,w,7,'#bba984');fill(c,x,y+i*7,w,2,'#ecdbb5');fill(c,x,y+i*7+6,w,1,'#8d7d60');fill(c,x+5+(i%2)*13,y+i*7+3,2,1,'#aa9775');}}
 function jar(c,x,y,color='#b67b4c'){fill(c,x-5,y-8,10,7,color);fill(c,x-4,y-1,8,2,'#785336');fill(c,x-3,y-12,6,4,color);fill(c,x-3,y-12,6,2,'#5f4635');fill(c,x-3,y-7,2,5,'#dbb07a');}
 function basket(c,x,y){fill(c,x-7,y-7,14,8,'#9e7947');fill(c,x-6,y-9,12,3,'#d2b17b');for(let i=0;i<3;i++)fill(c,x-6,y-5+i*2,12,1,'#c7a36b');for(let i=-4;i<=4;i+=4)fill(c,x+i,y-6,1,6,'#80613d');}
 function bed(c,x,y,w,h){fill(c,x,y,w,h,'#806f4e');fill(c,x+3,y+3,w-6,h-6,'#98845b');fill(c,x,y,w,2,'#ddcba1');fill(c,x,y+h-3,w,3,'#bca67d');for(let i=8;i<w;i+=12)fill(c,x+i,y+h-3,1,3,'#867451');}
 function wallNiche(c,x,y){fill(c,x,y,18,22,'#b19a70');fill(c,x+3,y+3,12,16,'#77694f');fill(c,x-2,y+20,22,3,'#e4d0a6');jar(c,x+9,y+18,'#657f76');}
 function decorate(c,id){
  if(['gathering','water','discussion'].includes(id))courtyardDetails(c,id);
  if(id==='gathering'){basket(c,63,76);jar(c,267,78);wallNiche(c,211,14);}
  if(id==='water'){basket(c,269,154);fill(c,52,92,28,2,'#8e9d8b');fill(c,60,95,13,1,'#a5b1a0');wallNiche(c,215,13);}
  if(id==='market'){basket(c,270,80);jar(c,298,81,'#677e75');}
  if(id==='discussion'){wallNiche(c,43,14);jar(c,279,77);}
  if(id==='council'){wallNiche(c,81,12);wallNiche(c,220,12);}
 }
 function courtyardDetails(c,id){
  // Shared limestone vocabulary, kept on the facade and original furniture.
  for(const [x,w] of [[9,124],[187,124]]){
   fill(c,x,2,w,2,'#f4e3c0');fill(c,x,5,w,2,'#ad926a');
   fill(c,x,41,w,3,'#efdcb5');fill(c,x+2,44,w-2,2,'#927e5c');
   for(let py=10;py<40;py+=10)for(let px=x+5;px<x+w-10;px+=24){
    fill(c,px,py,12,1,'#f4e3bf');fill(c,px+8,py+5,3,1,'#c5aa80');
   }
  }
  for(const x of [12,304])for(let i=0;i<23;i++){
   const px=x+(i*17)%13-6,py=(i*11)%39;
   fill(c,px,py,4,3,['#4b603d','#75834a','#90985b'][i%3]);fill(c,px,py,2,1,'#b1b473');
  }
  // Warm jamb highlights and deep recesses on closed doorways.
  if(id!=='discussion'){
   fill(c,143,13,3,31,'#f0dcb1');fill(c,147,18,2,26,'#3c4135');
   fill(c,173,13,3,31,'#ad926a');fill(c,148,9,24,2,'#f1dfb8');
   fill(c,148,43,25,2,'#efddb5');fill(c,151,25,18,2,'#a88751');
  }
  if(id==='gathering'){
   // Slatted pergola and teal textile distinguish the shared-meal courtyard.
   fill(c,24,5,69,4,'#806443');fill(c,26,5,65,1,'#d1ae72');
   for(let x=29;x<91;x+=12){fill(c,x,10,2,28,'#826944');fill(c,x+2,10,2,28,'#d1b37b');}
   fill(c,34,15,46,14,'#376e71');fill(c,35,15,44,1,'#82a49a');
   for(let x=39;x<78;x+=8){fill(c,x,17,1,11,'#285459');fill(c,x,27,3,1,'#ddbf80');}
   for(let y=123;y<142;y+=5)fill(c,92,y,55,1,'#deb781');
   for(const x of [94,143]){fill(c,x,121,2,21,'#664d38');fill(c,x+2,121,1,21,'#e7c794');}
   // Bread and bowls remain on the existing small serving table.
   fill(c,51,65,10,4,'#be8d4b');fill(c,52,65,8,1,'#efd09a');fill(c,55,66,1,2,'#946b3b');
   for(const x of [248,264]){fill(c,x,64,7,4,'#5e7770');fill(c,x,64,7,1,'#bac7a4');}
   for(const [x,y,w] of [[242,81,37],[248,154,31]]){fill(c,x+2,y,w,2,'#75644440');fill(c,x+2,y-12,w-4,1,'#e8c58a');}
  }else if(id==='water'){
   // Deep blue-green basin, stone coping, waterline and a wall-fed spout.
   fill(c,48,61,41,25,'#a68f6b');fill(c,51,64,35,18,'#294f55');
   fill(c,54,67,29,12,'#467d7d');fill(c,55,68,27,2,'#70a39a');
   for(const [x,y,w] of [[57,72,10],[69,76,11],[61,78,6]])fill(c,x,y,w,1,'#a2c1ae');
   fill(c,45,59,47,3,'#f0dfb9');fill(c,45,62,3,25,'#d5c099');fill(c,89,62,3,25,'#a78e68');
   fill(c,45,85,47,4,'#d5bd91');fill(c,45,85,47,1,'#f0dfb9');
   for(let x=52;x<90;x+=11)fill(c,x,86,1,3,'#a28a65');
   fill(c,64,52,10,9,'#b9a37b');fill(c,65,52,8,1,'#efdbb1');fill(c,67,57,4,4,'#6d715b');
   fill(c,68,61,2,8,'#b4d1bd');fill(c,65,69,8,1,'#c4d9c2');
   fill(c,48,92,39,2,'#a8ac8c');fill(c,57,95,20,1,'#bec3a1');
   for(let y=14;y<29;y+=5){fill(c,38,y,48,1,'#87a79b');fill(c,39,y+1,46,1,'#426b69');}
   jar(c,249,151,'#ba8654');jar(c,270,146,'#65877d');
  }else{
   // Formal approach: dressed stone courses and narrow bronze wall lamps.
   for(const x of [112,202]){fill(c,x,10,2,34,'#f6e6c3');fill(c,x+5,11,1,33,'#b59a70');}
   for(const x of [94,225]){fill(c,x,19,9,15,'#ac9167');fill(c,x+2,21,5,10,'#63573e');lamp(c,x+4,31);}
   for(let y=56;y<79;y+=7){fill(c,38,y,46,1,'#f3e2bd');for(let x=43+(y%2)*9;x<82;x+=17)fill(c,x,y+1,1,4,'#b59b73');}
   fill(c,36,79,50,2,'#8c795940');fill(c,253,64,33,1,'#e6c58b');
   fill(c,254,67,30,1,'#85603b');fill(c,255,78,31,2,'#75644440');
  }
 }
 function exit(c,id,dir,at){
  const side=dir==='west'||dir==='east';
  // Only erase the boundary itself: no inset rectangular exit pads.
  const x=side?(dir==='east'?307:0):at-22,y=side?at-22:(dir==='north'?0:168),w=side?13:44,h=side?44:(dir==='north'?53:12);
  paving(c,x,y,w,h,id==='council'?'council':id==='market'?'market':'courtyard');
  // A narrow dressed-stone sill marks the room boundary on both sides of a
  // connection. The paving behind it remains continuous with its own room.
  if(side){const sx=dir==='east'?316:0;fill(c,sx,at-22,4,44,'#d4bd95');fill(c,sx,at-22,1,44,'#f0dfb8');for(let py=at-22;py<at+22;py+=11)fill(c,sx,py,4,1,'#a48e6b');}
  else {const sy=dir==='north'?0:176;fill(c,at-22,sy,44,4,'#d4bd95');fill(c,at-22,sy,44,1,'#f0dfb8');for(let px=at-22;px<at+22;px+=11)fill(c,px,sy,1,4,'#a48e6b');}
  if(id==='market'&&dir==='north'){
   // Rebuild the original door as a through-passage with two complete jambs.
   for(const edge of [at-25,at+19]){
    fill(c,edge,0,6,47,'#ac906b');
    for(let y=1;y<47;y+=8){fill(c,edge+1,y,5,6,'#e5cda2');fill(c,edge+1,y,5,1,'#f5e3bc');}
   }
   fill(c,at-24,4,48,6,'#a48b6b');fill(c,at-24,2,48,3,'#ecd9ae');
   fill(c,at-19,44,38,3,'#eddbb6');fill(c,at-19,47,38,1,'#a98d68');
  }
  if(id==='discussion'&&dir==='north')steps(c,at-22,22,44,3);
  if(id==='council'&&dir==='south')steps(c,at-22,159,44,3);
 }
 // Side-view stairs rise east. Each vertical riser spans the passage width.
 function sideSteps(c,x,y,w,h){
  fill(c,x,y,w,h,'#b6a17d');
  for(let offset=0;offset<w;offset+=7){
   fill(c,x+offset,y,1,h,'#796d58');
   fill(c,x+offset+1,y,2,h,'#e8d7b2');
   fill(c,x+offset+3,y,3,h,'#c9b58f');
  }
  fill(c,x,y-2,w,2,'#f0dfb8');fill(c,x,y+h,w,2,'#9e8864');
 }
 function poolRipples(c,time){
  const phase=Math.floor(time*2);
  for(const [y,h] of [[64,39],[118,36]])for(let i=0;i<13;i++){
   const x=52+(i*43+phase%6)%211,py=y+7+(i*11)%Math.max(1,h-14);
   fill(c,x,py,3+(i+phase)%5,1,i%3?'#75a7a0':'#b7ccc0');
  }
 }
 function marketAwning(c,right=false){
  if(right){
   fill(c,252,43,53,3,'#725135');
   for(let i=0;i<5;i++){
    const x=252+i*10;
    fill(c,x,34,11,11,i%2?'#aa603d':'#bf7447');fill(c,x+1,34,1,11,'#dfa166');
    fill(c,x,44,11,5,'#8c4f35');fill(c,x+1,47,9,1,'#d6ab70');
   }
   return;
  }
  for(let i=0;i<6;i++){
   const x=19+i*14;
   fill(c,x,19,14,18,i%2?'#326a70':'#397b7d');fill(c,x+1,20,2,14,'#61948d');
   fill(c,x+11,23,2,13,'#28565e');fill(c,x,36,14,6,i%2?'#295b63':'#326c70');
   fill(c,x+1,39,12,1,'#d6b976');fill(c,x+2,42,10,1,'#253f45');
  }
  fill(c,20,19,82,1,'#80a7a0');fill(c,20,27,82,1,'#bda971');
  for(let x=23;x<102;x+=7){fill(c,x,26,2,3,'#e5c98c');fill(c,x,40,1,3,'#d5b374');}
 }
 function overhead(c,id){
  // One shadow pass darkens characters and floor together as they enter the recess.
  const at=Chapter.rooms[id]?.portals?.north;
  if(at===undefined)return;
  c.save();
  for(let y=0;y<50;y+=2){
   c.globalAlpha=.98*Math.pow(1-y/50,.65);
   fill(c,at-19,y,38,2,'#080e10');
  }
  c.globalAlpha=1;
  // Lintel is overhead, so even a character's head passes beneath it.
  fill(c,at-25,0,50,5,'#e6d1a6');fill(c,at-25,5,50,4,'#a18a65');
  fill(c,at-21,9,42,2,'#5d533f');
  c.restore();
 }
 function column(c,x,foot){
  fill(c,x,foot-5,15,5,'#a18b67');fill(c,x-1,foot-7,17,3,'#ead7ad');
  fill(c,x+3,foot-42,9,35,'#d2bb90');fill(c,x+4,foot-41,3,33,'#f2dfb6');fill(c,x+10,foot-41,2,33,'#b89c70');
  fill(c,x-2,foot-47,19,5,'#dec79b');fill(c,x-1,foot-47,17,1,'#f4e3bf');
 }
 function seat(c,x,foot,w=52){
  fill(c,x+3,foot-8,3,8,'#644a32');fill(c,x+w-6,foot-8,3,8,'#644a32');
  fill(c,x,foot-14,w,7,'#a98049');fill(c,x+1,foot-14,w-2,2,'#dcba7a');
  fill(c,x,foot-21,w,7,'#795936');fill(c,x+1,foot-21,w-2,1,'#c59e64');
  for(let i=7;i<w-3;i+=12)fill(c,x+i,foot-19,1,4,'#9c7848');
 }
 // Inward-facing side benches: hips sit on the board at y, feet ten pixels below.
 function sideSeat(c,x,y,left){
  fill(c,x-6,y-2,12,5,'#a98049');fill(c,x-6,y-2,12,1,'#dcba7a');
  fill(c,x-5,y+3,2,7,'#644a32');fill(c,x+4,y+3,2,7,'#644a32');
  const back=left?x-4:x+1;
  fill(c,back,y-17,3,20,'#795936');fill(c,back,y-17,3,1,'#d3af70');
 }
 function lamp(c,x,y){
  fill(c,x-5,y+2,10,2,'#8a7251');fill(c,x-4,y-2,8,4,'#a06c38');fill(c,x-2,y-3,5,2,'#d2a45b');
  fill(c,x+3,y-6,2,4,'#d99c4c');fill(c,x+3,y-5,1,2,'#ffe2a0');
 }
 function councilBackdrop(c){
  // Wall-mounted fixtures are part of the background, unlike freestanding props.
  for(const x of [116,204]){fill(c,x-5,23,10,13,'#b39a71');fill(c,x-3,25,6,8,'#79654b');lamp(c,x,33);}
  fill(c,141,6,38,4,'#ead4aa');fill(c,143,10,4,35,'#dec49a');fill(c,173,10,4,35,'#bda077');
  fill(c,149,19,22,26,'#78573a');for(let x=151;x<170;x+=4)fill(c,x,20,1,24,'#533e2c');
  fill(c,150,25,20,2,'#ac8752');fill(c,150,38,20,2,'#ac8752');fill(c,166,31,2,3,'#d4b572');

 }
 function marketTree(c,x,y,rooted=false){
  if(!rooted)jar(c,x,y,'#b08051');
  fill(c,x-2,y-36,4,rooted?36:25,'#645638');fill(c,x-1,y-33,1,rooted?30:20,'#ac8a54');
  if(rooted){fill(c,x-5,y-2,10,2,'#6f6544');fill(c,x-3,y-4,6,3,'#645638');}
  fill(c,x-9,y-28,8,3,'#645638');fill(c,x+1,y-34,9,3,'#645638');
  let seed=(x*7919+y)||452; // Local-origin trees still need a nonzero PRNG seed.
  const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
  for(let i=0;i<95;i++){
   const dx=Math.floor(random()*35)-17,dy=Math.floor(random()*25)-12;
   if(dx*dx/300+dy*dy/160>1.15)continue;
   const px=x+dx,py=y-36+dy;
   fill(c,px,py,5,4,['#3e5137','#52663c','#71804a','#87944f'][Math.floor(random()*4)]);
   fill(c,px,py,2,1,i%3?'#a2aa61':'#c0ba77');
   if(i%9===0)fill(c,px+3,py+3,1,2,'#343f30');
  }
 }
 function laneBackdrop(c){
  // Facade details stay above the walkable floor and clear the north passage.
  for(const [x,w] of [[10,96],[168,140]]){
   fill(c,x,3,w,3,'#f5e5c3');fill(c,x,6,w,2,'#a58c63');
   fill(c,x+3,9,3,34,'#f0dbb3');fill(c,x+w-5,9,3,34,'#ad9269');
   fill(c,x,41,w,3,'#f0dcb6');fill(c,x+2,44,w,3,'#887757');
   for(let py=10;py<39;py+=10)for(let px=x+9;px<x+w-12;px+=23){fill(c,px,py,14,1,'#f2dfba');fill(c,px+12,py+5,3,1,'#c3a77c');}
  }
  // A recessed timber door and shallow stone threshold.
  fill(c,213,12,24,30,'#9e825e');fill(c,217,15,17,27,'#343b34');
  fill(c,220,17,12,25,'#72563b');for(let px=221;px<232;px+=4)fill(c,px,18,1,23,'#4d4231');
  fill(c,211,10,28,3,'#efdab0');fill(c,212,13,3,29,'#e4cba0');
  fill(c,219,24,13,2,'#a08351');fill(c,229,30,2,3,'#d8b56d');
  fill(c,211,43,29,2,'#f0dfb8');
  for(const x of [34,77,182,277]){
   fill(c,x,15,13,17,'#ac9065');fill(c,x+2,17,9,12,'#344945');
   fill(c,x+2,17,2,12,'#758063');fill(c,x+7,17,2,12,'#667356');
   fill(c,x+2,21,8,1,'#a2a17c');fill(c,x-2,13,17,2,'#ead5ac');fill(c,x-2,31,17,3,'#f0ddb4');
  }
  // Rust hanging and climbing foliage add color without obstructing exits.
  fill(c,250,8,13,29,'#99553c');fill(c,251,9,11,26,'#b7744c');
  for(let py=11;py<34;py+=6){fill(c,252,py,9,1,'#d9b779');fill(c,255,py+2,3,2,'#416b6b');}
  for(let px=252;px<263;px+=2)fill(c,px,37,1,3,'#d8ba84');
  for(const x of [16,100,301])for(let i=0;i<22;i++){
   const px=x+((i*17)%13)-6,py=(i*7)%38;
   fill(c,px,py,4,3,['#4c603d','#738149','#8f9958'][i%3]);fill(c,px,py,2,1,'#b1b16b');
  }
  // Shadows sit on the ground; raised beds and trees are depth-sorted props.
  for(const [x,y,w,h] of [[43,52,55,40],[180,132,60,40]]){
   fill(c,x+5,y+5,w,h,'#665c4230');fill(c,x+9,y+9,w-5,h-5,'#665c4218');
  }
 }
 function oliveBed(c,x,y,w,h,trees){
  bed(c,x,y,w,h);
  for(let i=0;i<35;i++){const px=x+4+(i*17)%(w-9),py=y+4+(i*13)%(h-10);fill(c,px,py,2,1,i%2?'#b2a174':'#6d704b');}
  for(const [tx,ty] of trees)marketTree(c,tx,ty,true);
  fill(c,x,y+h-4,w,4,'#b9a077');fill(c,x,y+h-4,w,1,'#ead5ac');
  for(let px=x+10;px<x+w;px+=13)fill(c,px,y+h-3,1,3,'#8e7958');
 }
 function exteriorBackdrop(c){
  const f=(x,y,w,h,color)=>fill(c,x,y,w,h,color),noise=(x,y)=>((x*73856093^y*19349663)>>>0)%100;
  f(0,0,520,180,'#cbb68b');f(0,0,520,44,'#9bb5b6');f(0,26,520,18,'#c5cbbb');
  for(const [x,y,w] of [[14,10,40],[107,5,47],[268,13,51],[377,7,58]]){f(x,y,w,3,'#e1dfc9');f(x+9,y-3,w-17,3,'#eee7cf');f(x+5,y+3,w-7,2,'#cdd3c4');}
  for(let x=0;x<520;x+=10){const h=9+noise(x,5)%15;f(x,48-h,13,h,'#85947c');f(x+3,49-h/2,12,h/2,'#a2a68a');}
  // Distant terraces and dark cypress silhouettes establish depth beyond the wall.
  for(let x=255;x<520;x+=29){f(x,44,22,2,'#b9b28e');f(x+4,48,21,2,'#d5c59d');}
  for(const x of [262,326,400,498]){f(x,26,3,24,'#536c5c');f(x-2,34,7,16,'#536c5c');f(x+1,29,1,20,'#7f8c68');}
  // Packed earth, small stones, and a broad worn path from the gate.
  for(let y=79;y<180;y+=5)for(let x=0;x<520;x+=7){const n=noise(x,y);if(n>38)f(x+n%3,y,2+n%3,1,n>76?'#e7d4ac':'#b6a17a');}
  for(let y=82;y<170;y+=4){const x=77+Math.floor((y-82)*.7);f(x,y,43,4,'#ddc99f');if(y%12===2)f(x+7,y+1,17,1,'#eee0bc');}
  // A shaded city wall with irregular blocks, buttresses and crenellations.
  f(0,76,245,7,'#7c735a40');f(0,34,245,43,'#a58c68');
  for(let y=35;y<76;y+=9)for(let x=-12+(y%2)*11;x<245;x+=22){
   const n=noise(x,y);f(x+1,y+1,20,7,['#d6bd91','#e2cca2','#cdb38a'][n%3]);f(x+2,y+1,17,1,'#f1dfb7');
   if(n>55){f(x+12,y+4,4,1,'#bca077');f(x+15,y+5,1,2,'#bca077');}
  }
  for(let x=0;x<245;x+=24){f(x,27,15,9,'#dbc49a');f(x,27,15,2,'#f2e0b9');f(x+12,29,3,7,'#b69b72');}
  for(const x of [6,126,226]){f(x,33,9,44,'#b79b70');f(x,33,3,44,'#e6d0a6');f(x+8,35,2,42,'#927b5c');}
  f(0,74,245,3,'#bca078');f(0,74,245,1,'#ead4aa');
  // Deep arched gate matches the original cutscene landmark and approach.
  f(72,32,39,45,'#a88d65');f(77,39,29,38,'#353e37');f(82,33,19,7,'#353e37');
  for(const [x,y] of [[73,36],[77,31],[83,28],[90,27],[97,29],[103,33]]){f(x,y,6,6,'#e4cda1');f(x,y,6,1,'#f5e4c2');f(x+5,y+1,1,5,'#b1966d');}
  f(72,42,5,33,'#e2c99c');f(106,42,5,33,'#b89a6c');
  f(79,43,5,32,'#705c40');f(100,42,4,34,'#705c40');
  for(let y=44;y<75;y+=9){f(79,y,5,1,'#a78b58');f(100,y,4,1,'#a78b58');}
  steps(c,72,77,39,2);
  // Recognizable limestone outcrops carried through exploration and the finale.
  for(const [x,y,w] of [[20,115,20],[54,157,27],[213,134,25],[421,157,29],[480,104,24]]){
   f(x+2,y+6,w+3,3,'#6e694b30');f(x,y,w,8,'#8c8269');f(x+2,y-3,w-5,8,'#b9aa89');f(x+4,y-3,w-9,2,'#e5d2aa');f(x+w-8,y,4,5,'#9c8d70');f(x+6,y+2,5,1,'#d0bd96');
  }
  // Low scrub defines the open ground without adding false courtyard walls.
  for(const [x,y] of [[12,164],[96,168],[246,162],[304,166],[384,164],[506,160]])for(let i=0;i<9;i++){const dx=noise(i,x)%15,dy=noise(i,y)%7;f(x+dx,y+dy,3,2,i%2?'#8b9257':'#647748');f(x+dx,y+dy,1,1,'#b2ae6d');}
  // The return path continues to the discussion court at the left edge.
  f(0,89,8,42,'#d5c09a');for(let y=89;y<131;y+=11){f(0,y,8,1,'#ae966f');f(0,y+1,8,1,'#ead8b2');}
 }
 function damascusRoad(c){
  const f=(x,y,w,h,color)=>fill(c,x,y,w,h,color);
  f(0,0,520,180,'#cdb98c');f(0,0,520,60,'#a8bec0');f(0,37,520,17,'#ced0b4');
  for(let x=0;x<520;x+=6){
   const ridge=Math.round(44+8*Math.sin(x/27)+5*Math.cos(x/19));
   f(x,ridge,6,77-ridge,'#87957c');
   const near=Math.round(61+7*Math.sin(x/33));f(x,near,6,78-near,'#a8ac83');
  }
  // A distant city above terraces, with the road rising toward its gates.
  f(419,47,78,21,'#c9b78c');f(417,46,82,3,'#eedbb1');
  for(let x=423;x<495;x+=15){f(x,39,8,9,'#d8c49c');f(x,39,8,2,'#f2dfb8');}
  f(453,53,11,15,'#796f55');f(456,50,5,4,'#796f55');
  for(let x=0;x<520;x++){
   const center=Math.round(134+6*Math.sin(x/60)-Math.max(0,x-345)*.29);
   f(x,center-12,1,24,'#e3d1a9');if(x%18<6)f(x,center+12,1,1,'#bca67d');
  }
  for(let i=0;i<450;i++){const x=(i*79)%520,y=80+(i*43)%100;f(x,y,2+i%3,1,i%3?'#b7a480':'#eddbb3');}
  for(const [x,y] of [[26,78],[63,75],[192,74],[306,76],[359,78],[503,75]]){f(x,y-20,3,20,'#665e42');f(x-5,y-23,12,13,'#657849');f(x-3,y-24,8,6,'#849358');}
  for(const [x,y] of [[12,163],[108,86],[275,162],[348,86],[469,159]]){f(x,y,18,4,'#94886c');f(x+2,y-3,14,4,'#c0b08b');f(x+4,y-3,8,1,'#e6d3a8');}
 }
 function arrivalGate(c){
  const f=(x,y,w,h,color)=>fill(c,x,y,w,h,color);
  // West-facing passage: the party walks east through the opening, not across a facade.
  f(398,22,122,90,'#b29b77');f(398,151,122,29,'#b29b77');
  for(const [top,bottom] of [[27,110],[154,180]])for(let y=top;y<bottom;y+=10)for(let x=399;x<520;x+=18){f(x,y,16,8,'#d4bd94');f(x,y,16,1,'#eedcb5');}
  f(395,18,125,5,'#efdbb0');
  for(let x=399;x<520;x+=19){f(x,10,11,9,'#d6bf94');f(x,10,11,2,'#f4e1b8');}
  f(398,112,122,39,'#a69572');f(398,119,122,28,'#ccba92');
  f(398,112,122,6,'#70624b');f(398,148,122,3,'#ead6ad');
  f(395,104,125,8,'#e3cda5');f(395,151,125,4,'#e3cda5');
  f(400,37,7,67,'#c8ae83');f(400,37,2,67,'#efdbb1');
  f(480,30,8,74,'#b49b75');f(480,30,2,74,'#e5cfa5');
  f(476,112,28,5,'#816b4d');f(477,112,26,1,'#b99a69');
  for(let x=401;x<469;x+=17)f(x,139,11,1,'#e1cda6');
 }
 function exteriorProps(){return [
  {y:153,draw:c=>marketTree(c,287,153,true)},
  {y:141,draw:c=>{c.save();c.translate(452,141);c.scale(1.35,1.35);marketTree(c,0,0,true);c.restore();}}
 ];}
 function roomProps(id){
 if(id==='houseCourt')return [{y:90,draw:c=>marketTree(c,56,90,true)}];
 if(id==='portico')return [27,70,110,195,235,278].map(x=>({y:74,draw:c=>column(c,x,74)}));
 if(id==='straight-street')return Damascus.props();if(id==='exterior')return exteriorProps();if(id==='water')return [{y:147,draw:c=>marketTree(c,258,147)}];
 if(id==='gathering')return [{y:75,draw:c=>marketTree(c,47,75)}];
 if(id==='market')return [
  {y:84,draw:c=>marketAwning(c)},
  {y:85,draw:c=>marketAwning(c,true)},
  {y:151,draw:c=>marketTree(c,28,151)},
  {y:151,draw:c=>marketTree(c,287,151)}
 ];if(id==='lane')return [
  {y:92,draw:c=>oliveBed(c,43,52,55,40,[[58,82],[83,80]])},
  {y:172,draw:c=>oliveBed(c,180,132,60,40,[[194,158],[224,160]])}
 ];if(id!=='council')return [];return [
  ...[19,286].map(x=>({y:72,draw:c=>column(c,x,72)})),
  ...[44,74,246,276].flatMap(x=>[87,111,135].map(y=>({y:y+9,draw:c=>sideSeat(c,x,y,x<160)})))
 ];}
 function props(id){
  const items=roomProps(id),at=Chapter.rooms[id]?.portals?.north;
  // Solid wall posts always render beneath characters.
  if(at!==undefined)items.push({y:-1,draw:c=>{
  for(const side of [-1,1]){
   const x=side<0?at-23:at+19;
   fill(c,x,0,4,46,'#9c8663');
   for(let y=0;y<46;y+=8){fill(c,x,y,4,1,'#e6d1a8');}
  }
  }});
  return items;
 }
 return {arrivalGate,paving,steps,sideSteps,overhead,poolRipples,jar,basket,bed,wallNiche,decorate,exit,column,seat,lamp,councilBackdrop,laneBackdrop,damascusRoad,exteriorBackdrop,exteriorProps,props,tree:marketTree};
})();


