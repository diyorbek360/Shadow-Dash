const C=require('../web/src/core.js');
const L=C.buildLevel(+process.argv[2]);const a=+process.argv[3],b=+process.argv[4];
for(let y=3;y<L.h;y++){let s=String(y).padStart(2)+' ';for(let x=a;x<b;x++){const t=L.g[y*L.w+x];s+=t===1?'#':t===2?'=':t===3?'^':'.';}console.log(s);}
console.log('   '+Array.from({length:b-a},(_,i)=>((a+i)%10===0?String(((a+i)/10)%10):' ')).join(''));
