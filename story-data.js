(function(root){
'use strict';
const C=root.Chapter||(typeof require==='function'?require('./chapter-data.js'):null);
const source=(chapter,verses,label='Adapted from')=>({chapter,verses,label:`${label} Acts ${chapter}:${verses}`});
const narration=(text,chapter,verses)=>['NARRATION',text,source(chapter,verses)];
const sections=[
 {title:'Abraham',range:[2,8],text:[
 'The God of glory called our father Abraham to leave his country. Before he possessed this land, God promised it to his descendants.']},
 {title:'Joseph',range:[9,16],text:[
 'Our fathers sold Joseph into Egypt, but God was with him. The brother they rejected became the one through whom their family was saved from famine.']},
 {title:'Moses',range:[17,43],text:[
 'Moses, too, was rejected by his own people. Yet God sent him to deliver them from bondage in Egypt.',
 'He received living words to give us, but our fathers turned away. In their hearts they returned to Egypt and made an idol.']},
 {title:'The dwelling place',range:[44,50],text:[
 'Our fathers had the tabernacle, and Solomon built a house for God. Yet the Most High does not dwell in houses made by human hands. Heaven is his throne; earth is his footstool.']},
 {title:'The final rebuke',range:[51,53],text:[
 'You resist the Holy Ghost, as your fathers did. They persecuted the prophets who foretold the coming of the Just One. Now you have betrayed and killed him.',
 'You received the law, but have not kept it.']}
];
const stages=['exploration','confrontation','council-entrance','testimony-1','testimony-2','testimony-3','testimony-4','testimony-5','testimony-complete'];
const initial=C.initial,restore=C.restored,objective=C.objective;
C.initial=()=>({...initial(),stage:'exploration'});
C.allDone=s=>s.merchant&&s.listener&&s.discussion&&!s.escort;
C.restored=value=>{
 const s=restore(value);s.stage='exploration';
 if(s.finished&&C.allDone(s))s.stage=stages.includes(value.stage)&&value.stage!=='exploration'?value.stage:'confrontation';
 if(s.stage==='confrontation'&&s.room!=='gathering')Object.assign(s,{room:'gathering',x:160,y:120});
 if(stages.indexOf(s.stage)>=2){s.room='council';s.x=160;s.y=s.stage==='council-entrance'?157:126;}
 return s;
};
C.objective=s=>s.stage==='confrontation'?'Stay near the gathering place.':s.stage==='council-entrance'?'Walk up the central aisle. Press E or Talk to address the council.':s.stage==='testimony-complete'?'Testimony complete. The final exterior scene is being prepared.':s.stage?.startsWith('testimony-')?`Continue testimony · ${sections[Number(s.stage.slice(-1))-1].title}. Press E or Talk when ready.`:objective(s);
C.dialogues.finish=C.dialogues.finish.slice(0,2);
C.rooms.council.name='Council chamber';
const Story={sections,stages,source,narration,
 unlock(s){return C.allDone(s)?{...s,finished:true,stage:'confrontation'}:s;},
 enter(s){return s.stage==='confrontation'?{...s,stage:'council-entrance',room:'council',x:160,y:157}:s;},
 begin(s){return s.stage==='council-entrance'?{...s,stage:'testimony-1',x:160,y:126}:s;},
 finishSection(s,n){return s.stage===`testimony-${n+1}`?{...s,stage:n===4?'testimony-complete':`testimony-${n+2}`}:s;},
 captions(n){const section=sections[n];return section.text.map(t=>['STEPHEN',t,source(7,section.range.join('-'),'Condensed paraphrase of')]);},
 confrontation:[
  ['WITNESS ONE','Stephen! We have heard you speak against Moses and against God.',source(6,'11','Dramatized false accusation ·')],
  ['WITNESS TWO','Let the elders and scribes hear what this man has been teaching!',source(6,'12','Dramatized dialogue based on')],
  ['WITNESS ONE','You will answer for these words before the council.',source(6,'12','Dramatized dialogue based on')],
  ['WITNESS TWO','Come with us, Stephen. The council will hear you.',source(6,'12','Dramatized dialogue based on')]
 ],
 opening:[narration('False witnesses were brought forward. Their claims against Stephen were accusations, not established truth.',6,'13-14'),['WITNESS ONE','This man speaks against this holy place and the law.',source(6,'13','Adapted false accusation ·')],['WITNESS TWO','We heard him say that Jesus of Nazareth would destroy this place and change the customs Moses handed down.',source(6,'14','Adapted false accusation ·')],narration('Those seated in the council looked intently at Stephen and saw his face as if it were the face of an angel.',6,'15'),['HIGH PRIEST','Are these things so?',source(7,'1','KJV ·')],['STEPHEN','Men, brethren, and fathers, hearken.',source(7,'2','KJV excerpt ·')]]
};
root.Story=Story;if(typeof module!=='undefined')module.exports=Story;
})(typeof globalThis!=='undefined'?globalThis:this);

