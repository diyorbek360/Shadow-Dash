const C=require('../web/src/core.js');const T=32;
const idx=parseInt(process.argv[2],10);const L=C.buildLevel(idx);
// print ground profile: for each column, top solid row (or -) and one-way/spike marks, with x ranges of hardest bits
let line1='',line2='';
for(let x=0;x<L.w;x++){let top=-1,ow=-1,sp=-1;for(let y=0;y<L.h;y++){const t=L.g[y*L.w+x];if(t===1&&top<0)top=y;if(t===2&&ow<0)ow=y;if(t===3)sp=y;}
 line1+=(top<0?'_':String.fromCharCode(97+Math.min(25,top)));}
console.log(line1);
// find gaps (no ground) and cliffs
let prevTop=null;const notes=[];
for(let x=0;x<L.w;x++){let top=-1;for(let y=0;y<L.h;y++){if(L.g[y*L.w+x]===1){top=y;break;}}
 if(prevTop!==null){ if(top<0&&prevTop>=0) notes.push('gapstart@'+x); if(top>=0&&prevTop<0) notes.push('gapend@'+x+' top='+top); if(top>=0&&prevTop>=0&&top!==prevTop) notes.push('step@'+x+' '+(prevTop-top>0?'UP ':'DOWN ')+Math.abs(prevTop-top));}
 prevTop=top;}
console.log(notes.join(' | '));
