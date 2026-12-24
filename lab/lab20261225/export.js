// Re-runs the filmed world and saves what the film draws: every creature and every bush, every ten days.
const fs=require('fs'),path=require('path');const {run,P,SEED}=require('./sim.js');
const want=new Set([34,35,111,112,113,515,943,944,945,993,1842,1843,1844,1973,2707,4715,4727,4728]);
const snaps={},bushes=[];let prev={};const marks={};
const r=run(SEED,{...P,noBreak:true,days:5601},(d,I)=>{
  if(!bushes.length)I.forEach(i=>bushes.push(i.bush.map(b=>[Math.round(b.x*1000)/1000,Math.round(b.y*1000)/1000])));
  const f=[0,0,0,0,0,0];I.forEach(i=>i.cr.forEach(c=>f[c.f]++));
  if(d>900&&!I[1].cr.some(c=>c.f===0)&&!marks.secondBlueGone&&d>=944)marks.secondBlueGone=d;
  if(d>1843&&!f[2]&&!marks.redGone)marks.redGone=d;
  if(d>100&&!f.some(v=>v)&&!marks.end)marks.end=d;
  if(d%10===0||want.has(d))snaps[d]={c:I.map(i=>i.cr.map(c=>[Math.round(c.x*100),Math.round(c.y*100),c.f,Math.round(c.g*100),Math.round(c.s*100),Math.round(c.z*100),c.id])),b:I.map(i=>i.bush.map(b=>b.d?'x':Math.min(9,Math.floor(b.B))).join(''))};
});
const out=path.join(__dirname,'../../video/src/lab/evolution/data.json');fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,JSON.stringify({rad:P.isles.map(i=>i[1]),bushes,snaps}));
console.log('marks',marks,'size',fs.statSync(out).size,'born',r.all.length);
