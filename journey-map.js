// Journey geography and chapter summaries. Selecting a place never changes a save.
const JourneyMap={
 selected:null,chapter:null,view:{x:460,y:165,w:440,h:440*480/900},drag:null,
 places:{
  jerusalem:{name:'Jerusalem',lon:35.235,lat:31.778,x:802.47,y:367.02,region:'east'},damascus:{name:'Damascus',lon:36.306,lat:33.511,x:822.81,y:325.24,region:'east'},
  caesarea:{name:'Caesarea',lon:34.900416,lat:32.501833,x:796.11,y:349.57,region:'east'},tarsus:{name:'Tarsus',lon:34.89592,lat:36.91242,x:796.02,y:243.23,region:'east'},
  antioch:{name:'Antioch · Syria',lon:36.18,lat:36.22,x:820.42,y:259.92,region:'east'},ephesus:{name:'Ephesus',lon:27.341,lat:37.941,x:652.48,y:218.42,region:'central'},
  rome:{name:'Rome',lon:12.485,lat:41.892,x:370.21,y:123.16,region:'west'}
 },
 stops:{"seleucia":[815.48,262.33],"salamis":[777.1,285.0],"paphos":[748.79,295.12],"perga":[719.21,242.13],"pisidian":[725.59,209.6],"iconium":[750.31,220.14],"lystra":[747.65,226.65],"derbe":[762.66,232.67],"troas":[630.04,174.81],"philippi":[594.43,144.38],"thessalonica":[568.96,153.35],"berea":[554.8,156.24],"athens":[583.77,217.68],"corinth":[567.7,219.27],"miletus":[651.28,228.33],"crete":[604.2,291.02],"malta":[406.6,266.43]},

 chapters:[
  {id:1,city:'jerusalem',title:'A Word to Share',route:['jerusalem'],summary:'Stephen shares his testimony in Jerusalem.'},
  {id:2,city:'damascus',title:'A Chosen Vessel',route:['jerusalem','damascus'],summary:'The Damascus road, Ananias, Arabia and the escape.'},
  {id:3,city:'jerusalem',title:'Back in Jerusalem',route:['damascus','jerusalem','caesarea','tarsus'],summary:'Barnabas, Peter and James; a departure toward Tarsus.'},
  {id:4,city:'tarsus',title:'Called Together',route:['tarsus','antioch','jerusalem','antioch'],summary:'Barnabas finds Paul. A new community in Antioch sends relief to Judea.'},
  {id:5,city:'antioch',title:'A Door of Faith',route:['antioch','seleucia','salamis','paphos','perga','pisidian','iconium','lystra','derbe','lystra','iconium','pisidian','perga','antioch','jerusalem','antioch'],summary:'The first missionary journey and the Jerusalem council.'},
  {id:6,city:'antioch',title:'Come Over and Help Us',route:['antioch','derbe','lystra','troas','philippi','thessalonica','berea','athens','corinth','ephesus','caesarea','antioch'],summary:'Silas and Timothy join Paul. The journey reaches Macedonia and Greece.'},
  {id:7,city:'ephesus',title:'Charity Suffereth Long',route:['ephesus','troas','philippi','corinth','philippi','troas','miletus','caesarea','jerusalem'],summary:'Ministry in Ephesus, letters to Corinth, generosity and farewell.'},
  {id:8,city:'jerusalem',title:'Bound, Yet Speaking',route:['jerusalem','caesarea'],summary:'Arrest, hearings and an appeal to Caesar.'},
  {id:9,city:'caesarea',title:'Through the Storm',route:['caesarea','crete','malta','rome'],summary:'A prisoner’s voyage, shipwreck and hospitality on Malta.'},
  {id:10,city:'rome',title:'All Things to All Men',route:['rome'],summary:'Visitors, teaching and the final chapter in Rome.'}
 ],
 point(name){return this.places[name]?[this.places[name].x,this.places[name].y]:this.stops[name];},
 applyView(){
  const v=this.view;v.w=Math.max(160,Math.min(560,v.w));v.h=v.w*480/900;
  v.x=Math.max(340,Math.min(900-v.w,v.x));v.y=Math.max(70,Math.min(410-v.h,v.y));
  $('#region-map').setAttribute('viewBox',`${v.x} ${v.y} ${v.w} ${v.h}`);
  $('#map-zoom-in').disabled=v.w<=160;$('#map-zoom-out').disabled=v.w>=560;
  for(const id of Object.keys(this.places))$('#symbol-'+id).setAttribute('transform',`scale(${id==='rome'?.95:Math.max(.35,v.w/700)})`);
 },
 zoom(factor,anchor){
  const v=this.view,p=anchor||{x:v.x+v.w/2,y:v.y+v.h/2};
  const w=Math.max(160,Math.min(560,v.w*factor)),ratio=w/v.w;
  this.view={x:p.x-(p.x-v.x)*ratio,y:p.y-(p.y-v.y)*ratio,w,h:w*480/900};this.applyView();
 },
 pan(dx,dy){this.view.x+=dx;this.view.y+=dy;this.applyView();},
 overview(){this.view={x:460,y:165,w:440,h:440*480/900};this.applyView();},
 focusCity(name){
  if(name==='rome')return;
  const p=this.places[name],v=this.view;
  if(p&&(p.x<v.x+20||p.x>v.x+v.w-20||p.y<v.y+20||p.y>v.y+v.h-20)){
   v.x=p.x-v.w/2;v.y=p.y-v.h/2;this.applyView();
  }
 },
 select(place){
  this.selected=this.places[place]?place:null;this.chapter=null;
  for(const id of Object.keys(this.places))$('#pin-'+id).setAttribute('aria-pressed',String(id===this.selected));
  for(const id of ['jerusalem-choice','return-choice','road-choice','tarsus-choice','planned-choice'])$('#'+id).hidden=true;
  $('#map-chapters').hidden=!this.selected;
  for(const c of this.chapters)$('#chapter-card-'+c.id).hidden=c.city!==this.selected;
$('#map-summary').hidden=!this.selected;
  $('#chapter-route').setAttribute('points','');$('#inset-route').setAttribute('points','');$('#route-stops').innerHTML='';
  $('#map-details').textContent=this.selected?this.places[place].name:'Select a city to explore its chapters.';
  if(!this.selected){$('#map-summary').textContent='';return;}
  const list=this.chapters.filter(c=>c.city===place);

  const preferred=list.find(c=>c.id===3&&(journeyMemory.returnUnlocked||JerusalemReturn.active(state)))||list[0];
  this.selectChapter(preferred.id);
 },
 selectChapter(id){
  const chapter=this.chapters.find(c=>c.id===Number(id)&&c.city===this.selected);if(!chapter)return;
  this.chapter=chapter.id;
  for(const c of this.chapters)$('#chapter-card-'+c.id).setAttribute('aria-pressed',String(c.id===chapter.id));
  for(const id of ['jerusalem-choice','return-choice','road-choice','tarsus-choice','planned-choice'])$('#'+id).hidden=true;
  const available=chapter.id===5&&(journeyMemory.chapterFourComplete||journeyMemory.missionFive||state.stage==='chapter-four-complete'||MissionFive.active(state))||chapter.id===4&&(journeyMemory.returnComplete||journeyMemory.tarsus||Tarsus.active(state))||chapter.id===1||chapter.id===2&&(journeyMemory.unlocked||Journey.chapterTwo(state.room))||chapter.id===3&&(journeyMemory.returnUnlocked||JerusalemReturn.active(state));
  const action=chapter.id===5?'planned-choice':chapter.id===4?'tarsus-choice':chapter.id===1?'jerusalem-choice':chapter.id===2?'road-choice':'return-choice';
  if(available){
   $('#'+action).hidden=false;$('#'+action).disabled=false;
   $('#'+action).textContent=chapter.id===4&&journeyMemory.chapterFourComplete?'Chapter 4 complete · Revisit':chapter.id===1?'Play chapter 1':chapter.id===3&&journeyMemory.returnComplete?'Chapter 3 complete · Revisit':`Play / continue chapter ${chapter.id}`;
  }else{
   $('#planned-choice').hidden=false;$('#planned-choice').disabled=true;
   $('#planned-choice').textContent=chapter.id===5?'Complete chapter 4 to unlock':chapter.id>3?'Planned chapter':'Complete the preceding chapter to unlock';
  }
  $('#map-summary').textContent=chapter.summary+(chapter.id===4?' · Tarsus, Antioch and the Judea relief visit are playable.':chapter.id===5?' · Commissioning and Seleucia harbor playable; Cyprus is next.':chapter.id>5?' · Planned route':'');
  const points=chapter.route.map(p=>this.point(p));
  $('#chapter-route').setAttribute('points',points.map(p=>p.join(',')).join(' '));
  $('#inset-route').setAttribute('points',chapter.route.includes('rome')?points.map(p=>p.join(',')).join(' '):'');
  const labels={pisidian:'Pisidian Antioch',philippi:'Philippi',corinth:'Corinth',athens:'Athens',malta:'Malta',salamis:'Salamis',paphos:'Paphos'};
  $('#route-stops').innerHTML=[...new Set(chapter.route)].filter(p=>!this.places[p]).map(p=>{const [x,y]=this.point(p);return `<g><circle cx="${x}" cy="${y}" r="3"/>${labels[p]?`<text x="${x}" y="${y+12}">${labels[p]}</text>`:''}</g>`}).join('');
 },
 init(){
  const map=$('#region-map');
  for(const name of Object.keys(this.places)){
   const pin=$('#pin-'+name);pin.onclick=()=>{if(name==='rome'||!this.suppressClick)this.select(name);};
   pin.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();this.select(name);}};
   pin.addEventListener('focus',()=>this.focusCity(name));
  }
  for(const c of this.chapters)$('#chapter-card-'+c.id).onclick=()=>this.selectChapter(c.id);
  $('#map-zoom-in').onclick=()=>{
   const p=this.selected==='rome'?null:this.places[this.selected];
   this.zoom(.65);
   if(p){this.view.x=p.x-this.view.w/2;this.view.y=p.y-this.view.h/2;this.applyView();}
  };
  $('#map-zoom-out').onclick=()=>this.zoom(1/.65);
  $('#map-overview').onclick=()=>this.overview();
  map.addEventListener('wheel',e=>{
   e.preventDefault();const r=map.getBoundingClientRect(),v=this.view;
   this.zoom(e.deltaY>0?1.15:1/1.15,{x:v.x+(e.clientX-r.left)/r.width*v.w,y:v.y+(e.clientY-r.top)/r.height*v.h});
  },{passive:false});
  map.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;this.suppressClick=false;
   this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,originX:e.clientX,originY:e.clientY,moved:false};
   // Retain ordinary click targeting for city icons; capture only once dragging starts.
  });
  map.addEventListener('pointermove',e=>{
   const d=this.drag;if(!d||d.id!==e.pointerId)return;
   if(!d.moved&&Math.hypot(e.clientX-d.originX,e.clientY-d.originY)<5)return;
   d.moved=true;this.suppressClick=true;map.setPointerCapture(e.pointerId);
   const r=map.getBoundingClientRect();this.pan((d.x-e.clientX)/r.width*this.view.w,(d.y-e.clientY)/r.height*this.view.h);
   d.x=e.clientX;d.y=e.clientY;
  });
  const finish=e=>{if(this.drag?.id!==e.pointerId)return;this.drag=null;if(map.hasPointerCapture(e.pointerId))map.releasePointerCapture(e.pointerId);};
  map.addEventListener('pointerup',finish);map.addEventListener('pointercancel',finish);
  map.addEventListener('keydown',e=>{
   const steps={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
   if(steps[e.key]){e.preventDefault();e.stopPropagation();const [x,y]=steps[e.key];this.pan(x*this.view.w,y*this.view.h);}
   else if(['+','=','-','Home'].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.key==='Home')this.overview();else this.zoom(e.key==='-'?1.3:1/1.3);}
  });
  this.overview();this.select(null);
 }
};
