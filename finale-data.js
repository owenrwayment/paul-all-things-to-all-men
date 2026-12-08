(function(root){
const C=root.Chapter, S=root.Story;
const N=(text,verses)=>S.narration(text,7,verses);
const Q=(text,verses)=>['STEPHEN',text,S.source(7,verses,'KJV ·')];
const beats=[
 {id:'reaction',scene:'council',line:N('When they heard these things, they were cut to the heart and gnashed their teeth at Stephen.','54')},
 {id:'vision',scene:'council',line:N('Stephen, full of the Holy Ghost, looked steadfastly into heaven. He saw the glory of God, and Jesus standing at the right hand of God.','55')},
 {id:'vision-words',scene:'council',line:Q('Behold, I see the heavens opened, and the Son of man standing on the right hand of God.','56')},
 {id:'rush',scene:'council',line:N('They cried out with a loud voice, stopped their ears, and rushed upon him together.','57')},
 {id:'outside',scene:'outside',line:N('They cast Stephen out of the city.','58')},
 {id:'garments',scene:'outside',line:N('The witnesses laid down their clothes at the feet of a young man named Saul.','58')},
 {id:'stoning',scene:'outside',line:N('They stoned Stephen as he called upon God.','59')},
 {id:'receive',scene:'outside',line:Q('Lord Jesus, receive my spirit.','59')},
 {id:'kneel',scene:'outside',line:N('Stephen knelt down and cried with a loud voice.','60')},
 {id:'forgive',scene:'outside',line:Q('Lord, lay not this sin to their charge.','60')},
 {id:'death',scene:'outside',line:N('And when he had said this, he fell asleep.','60')},
 {id:'saul',scene:'outside',line:['NARRATION','Saul was consenting unto his death.',S.source(8,'1','KJV excerpt ·')]}
];
const stages=beats.map(b=>'finale-'+b.id).concat('chapter-complete');S.stages.push(...stages);
C.rooms.outside={name:'Outside Jerusalem',links:{},portals:{},obstacles:[],npcs:[]};
const restore=C.restored,objective=C.objective;
C.restored=value=>{const s=restore(value);if(stages.includes(s.stage)){s.room=beats.find(b=>'finale-'+b.id===s.stage)?.scene||'outside';s.x=160;s.y=126;}return s;};
C.objective=s=>s.stage==='testimony-complete'?'Stephen has finished speaking. Continue to the finale when ready.':s.stage==='chapter-complete'?'Opening sequence complete. Paul’s journey continues in the next chapter.':stages.includes(s.stage)?C.rooms[s.room].name:objective(s);
const api={beats,stages,active:s=>stages.includes(s.stage),beat:s=>beats.find(b=>'finale-'+b.id===s.stage),
 next(s){const i=s.stage==='testimony-complete'?-1:stages.indexOf(s.stage);if(i< -1||(!stages.includes(s.stage)&&s.stage!=='testimony-complete')||s.stage==='chapter-complete')return s;const stage=stages[i+1];return {...s,stage,room:beats[i+1]?.scene||'outside',x:160,y:126};}
};root.Finale=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
