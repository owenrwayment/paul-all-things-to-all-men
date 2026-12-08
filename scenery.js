// Additional scenery stays within existing obstacle footprints.
function decorateMarket(){
  const stone=['#e6d2a5','#c8b286','#f0dfb6','#bca47b'];
  for(let y=53;y<169;y+=8)for(let x=14;x<305;x+=8){
    const n=hash(x,y);if(n<35){rect(x+n%5,y,3,1,stone[n%4]);if(n<12)rect(x+n%5+2,y+1,1,2,'#bca883');}
  }
  // Wall chips and recessed stone courses.
  for(let y=3;y<42;y+=10)for(let x=3;x<319;x+=24){if(x>15&&x<105)continue;rect(x,y,3,1,'#ceb27f');rect(x+15,y+6,4,1,'#f2deb3');}
  rect(105,0,3,44,'#bda06d');rect(108,0,3,44,'#f0dca9');rect(212,0,3,44,'#bda06d');rect(215,0,3,44,'#efdaa6');
  // Door surround: warm stone blocks, arched lintel and iron details.
  rect(167,16,4,27,'#ebd6a5');rect(195,16,4,27,'#ebd6a5');rect(171,11,24,4,'#eedbb0');rect(175,8,16,3,'#d9bf8d');
  for(let y=20;y<43;y+=8){rect(167,y,4,1,'#b39a70');rect(195,y,4,1,'#b39a70');}
  rect(175,23,17,2,'#51452f');rect(175,37,17,2,'#51452f');rect(187,30,3,4,'#d0a85c');rect(188,31,1,2,'#5c482d');
  // Woven hanging, kept on the facade.
  rect(224,6,12,31,'#9a5238');rect(225,7,10,28,'#b66e45');
  for(let y=9;y<34;y+=7){rect(227,y,6,1,'#dcb46d');rect(229,y+2,2,3,'#365d61');}for(let x=225;x<236;x+=2)rect(x,36,1,3,'#dac08b');
  // Canopy fold lines, hem stitches and support rope.
  for(let x=22;x<101;x+=14){rect(x,22,2,13,'#ce8858');rect(x+10,22,1,14,'#995436');rect(x,39,9,1,'#dc9d68');}
  for(let x=22;x<102;x+=5)rect(x,20,2,1,'#e5b978');rect(18,16,85,1,'#a78853');
  // Counter planks and visible contents.
  for(let x=28;x<96;x+=11){rect(x,61,1,13,'#c08b49');rect(x+3,64,2,1,'#6c4c30');}
  rect(27,77,68,2,'#4f412e');rect(26,50,70,1,'#edc17c');
  // Crate seams and nails.
  for(const [x,y,w,h] of [[253,60,23,23],[279,65,24,19],[266,144,17,20]]){for(let k=2;k<w-3;k+=4)rect(x+k,y+h-4,1,1,'#4a3d2b');rect(x+3,y+6,2,1,'#d1a268');}
  // Leaf clusters along the wall, not across the open lane.
  for(const base of [111,297])for(let i=0;i<16;i++){let x=base+(hash(i,17)%13-6),y=4+hash(i,28)%31;rect(x,y,3,3,['#516447','#73814b','#8c9958'][i%3]);rect(x,y,1,1,'#b0af6c');}
  for(const base of [28,287])for(let i=0;i<20;i++){let x=base+hash(i,12)%23-11,y=120+hash(i,4)%15;rect(x,y,2,2,['#596b42','#7b8c4f','#a2a366'][i%3]);}
  // Drain and worn threshold at the courtyard exit.
  rect(145,170,40,2,'#7c795c');for(let x=147;x<184;x+=5)rect(x,170,2,2,'#504f3c');
  polishMarket();
}

// Warm limestone study. All decoration respects the approved room footprint.
function polishMarket(){
  // Staggered, worn paving replaces the regular square grid, with a quiet lane.
  SceneryKit.paving(ctx,8,45,304,129,'market');
  ctx.save();ctx.beginPath();ctx.rect(8,45,304,129);ctx.clip();
  // Broad facade shade and softer edge keep the central walk readable.
  rect(13,53,294,4,'#82775b33');rect(13,57,294,3,'#82775b18');
  for(const [x,y,w,h] of [[22,75,80,12],[253,77,52,10],[17,147,43,17],[264,147,41,18]]){
    rect(x+4,y+2,w,h,'#665c4230');rect(x+7,y+4,w-4,h,'#665c4218');
  }
  ctx.restore();
  // Restore stock on the two counters above the new ground plane.
  rect(22,49,77,30,'#765232');rect(24,50,73,5,'#d6ac6b');rect(25,57,69,21,'#a47740');
  for(let x=28;x<95;x+=9){rect(x,57,1,21,'#705233');rect(x+2,59,1,15,'#c49a60');}
  rect(24,75,72,2,'#62472f');rect(27,78,4,5,'#57432f');rect(89,78,4,5,'#57432f');
  for(const [x,color] of [[33,'#b77743'],[48,'#527a78'],[63,'#c28b51'],[81,'#b77343'],[91,'#466d70']])pot(x,55,color);
  // A teal woven awning picks up Stephen's sash and the reference's cool accents.
  for(let i=0;i<6;i++){
    const x=19+i*14;
    rect(x,19,14,18,i%2?'#326a70':'#397b7d');rect(x+1,20,2,14,'#61948d');
    rect(x+11,23,2,13,'#28565e');rect(x,36,14,6,i%2?'#295b63':'#326c70');
    rect(x+1,39,12,1,'#d6b976');rect(x+2,42,10,1,'#253f45');
  }
  rect(20,19,82,1,'#80a7a0');rect(20,27,82,1,'#bda971');
  for(let x=23;x<102;x+=7){rect(x,26,2,3,'#e5c98c');rect(x,40,1,3,'#d5b374');}
  // Timber canopy above the right-hand produce stand, within its collision area.
  rect(254,49,2,33,'#6b4f32');rect(302,49,2,35,'#6b4f32');
  rect(252,43,53,3,'#725135');
  for(let i=0;i<5;i++){const x=252+i*10;rect(x,34,11,11,i%2?'#aa603d':'#bf7447');rect(x+1,34,1,11,'#dfa166');rect(x,44,11,5,'#8c4f35');rect(x+1,47,9,1,'#d6ab70');}
  crate(253,60,23,23);crate(279,65,24,19);
  for(const [x,y] of [[262,60],[288,65]]){
    rect(x-7,y-3,17,6,'#6d5737');rect(x-6,y+2,16,1,'#d2aa69');
    for(let i=0;i<9;i++){const px=x-5+(i%3)*5,py=y-3+Math.floor(i/3)*2;rect(px,py,4,3,i%2?'#8b914b':'#bd8a37');rect(px,py,2,1,'#dfc06d');}
  }
  // Facade trim: lintels, weathered plaster, shutters and shaded recesses.
  for(const x of [112,212,306]){rect(x,0,4,44,'#a98e66');rect(x,0,2,43,'#f1dfb9');}
  rect(106,42,201,3,'#f2dfb6');rect(108,45,199,3,'#9b835f');
  for(let y=2;y<41;y+=10)for(let x=119;x<306;x+=24){
    if(x>=166&&x<199)continue;
    const n=hash(x,y);rect(x+2,y+1,10+n%6,1,'#f5e5c4');
    if(n>45){rect(x+10,y+5,4,1,'#c9ae82');rect(x+13,y+6,1,2,'#c9ae82');}
  }
  for(const x of [118,289]){
    rect(x,12,12,18,'#8e7958');rect(x+2,14,8,13,'#2b4140');
    rect(x-2,11,16,2,'#f0dcb0');rect(x-2,29,17,3,'#e7cfa2');
    rect(x+2,14,2,13,'#827449');rect(x+7,14,2,13,'#6a6142');
    rect(x+2,18,7,1,'#af9964');rect(x+2,25,7,1,'#af9964');
  }
  // Layered arch stones and darker jamb give the door real depth.
  rect(168,16,4,27,'#b59b70');rect(172,17,2,27,'#393c32');
  for(const [x,y] of [[169,13],[173,10],[178,8],[184,8],[190,10],[194,13]]){
    rect(x,y,5,5,'#d1b78b');rect(x,y,5,1,'#f4e3be');rect(x+4,y+1,1,4,'#ac9168');
  }
  rect(166,44,33,2,'#f3e1b9');rect(163,48,39,2,'#e1cda6');
  // Climbing vines hug walls; individual lit leaf tips avoid flat green blocks.
  for(const base of [108,239,306]){
    rect(base,0,2,32,'#6b6742');
    for(let i=0;i<36;i++){
      const x=base+hash(i,base)%15-7,y=hash(base,i)%35;
      rect(x,y,4,3,['#46573b','#627345','#7e8a4c'][i%3]);
      rect(x,y,2,1,i%2?'#a7ac65':'#919c59');
    }
  }
  // Ground-level jars and crates remain within the original corner obstacles.
  pot(47,151,'#b16a3b',1.3);crate(266,144,17,20);pot(298,157,'#557b77');
}
