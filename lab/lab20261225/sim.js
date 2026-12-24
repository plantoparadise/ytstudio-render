// Evolution on four islands. Usage: node sim.js            -> writes video/src/lab/evolution/data.json (the run shown in the film)
//                        node sim.js verify      -> the 1,000-world check and the two control experiments
// Creatures carry genes (size, speed, sense, greed, sleepiness); family = founder's colour. Fixed seeds, no outside randomness.
// greed g: a creature will eat a bush down to K*fl*(1-g); a bush eaten below `die` is dead and only comes back by chance (`rev` per day).
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function run(seed,P,rec){const R=rng(seed),N=()=>{let u=0;for(let i=0;i<6;i++)u+=R();return (u-3)/0.707};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const isles=P.isles.map(([nb,rad])=>{const bush=[];while(bush.length<nb){const x=R()*2-1,y=R()*2-1;if(x*x+y*y<0.92)bush.push({x:x*rad,y:y*rad,B:P.K,d:0})}return{rad,bush,cr:[]}});
let id=0;const all=[];for(let f=0;f<6;f++){const a=f/6*Math.PI*2,cx=Math.cos(a)*.6,cy=Math.sin(a)*.6,base={s:cl(1+N()*.25,.6,1.6),v:cl(.22+N()*.05,.1,.4),r:cl(.3+N()*.06,.15,.5),g:cl(.15+N()*.04,0,.3),z:cl(.2+N()*.15,0,.5)};
for(let k=0;k<P.n0;k++){const c={id:id++,p:-1,f,x:cx+N()*.05,y:cy+N()*.05,E:5,age:Math.floor(R()*30),...base,gen:0,born:0};isles[0].cr.push(c);all.push(c)}}
if(P.seedAll)for(let ii=1;ii<isles.length;ii++)for(let k=0;k<6;k++){const c={id:id++,p:-1,f:k,x:N()*.2,y:N()*.2,E:5,age:Math.floor(R()*30),s:1,v:.22,r:.3,g:.15,z:.2,gen:0,born:0};isles[ii].cr.push(c);all.push(c)}
const hist=[],ev=[];
for(let day=0;day<P.days;day++){
 const moves=[];
 isles.forEach((I,ii)=>{const bush=I.bush;
 const order=I.cr.map(c=>[c,R()*c.s]).sort((a,b)=>b[1]-a[1]).map(a=>a[0]);const born=[];
 for(const c of order){c.age++;const asleep=R()<c.z;let cost=P.base*Math.pow(c.s,.75);c.a=asleep?1:0;c.bit=0;
  if(asleep){cost*=P.sl}else{const floor=P.K*P.fl*(1-c.g);let best=null,bs=0;
   for(const b of bush){const dx=b.x-c.x,dy=b.y-c.y;const d2=dx*dx+dy*dy;if(d2>c.r*c.r)continue;const av=b.B-floor;if(av<=0.05)continue;const sc=Math.min(av,P.bite*c.s)/(1+3*Math.sqrt(d2));if(sc>bs){bs=sc;best=b}}
   let tx,ty;if(best){tx=best.x-c.x;ty=best.y-c.y}else{const a=R()*6.283;tx=Math.cos(a);ty=Math.sin(a)}
   const d=Math.hypot(tx,ty),m=best?Math.min(d,c.v):c.v;c.x+=tx/(d||1)*m;c.y+=ty/(d||1)*m;const rr=Math.hypot(c.x,c.y),mx=.98*I.rad;if(rr>mx){c.x*=mx/rr;c.y*=mx/rr}
   cost+=P.mv*c.s*m*m/(.22*.22)+P.sn*c.r/.3;
   if(best&&d<=c.v){const take=Math.min(P.bite*c.s,best.B-floor);best.B-=take;c.E+=take;c.bit=1;if(best.B<P.die){best.B=0;best.d=1}}}
  c.E-=cost;c.E=Math.min(c.E,P.rep*c.s*1.6);
  if(c.E>P.rep*c.s&&c.age>P.adult){const h=c.E/2;c.E=h;const m=(v,sd,a,b)=>cl(v+N()*sd,a,b);const k={id:id++,p:c.id,f:c.f,x:c.x+N()*.02,y:c.y+N()*.02,E:h,age:0,s:m(c.s,.06,.5,2),v:m(c.v,.015,.08,.45),r:m(c.r,.02,.1,.6),g:m(c.g,P.mg,0,1),z:m(c.z,.04,0,.7),gen:c.gen+1,born:day};born.push(k);all.push(k)}
  const hungry=c.E<P.rep*c.s*.3;
  if(isles.length>1&&R()<(hungry?P.raftH:P.raft)&&c.E>1){let to=(ii+(R()<.5?1:isles.length-1))%isles.length;moves.push([c,ii,to])}
 }
 const gone=new Set(moves.map(m=>m[0]));
 I.cr=I.cr.filter(c=>{const ok=c.E>0&&c.age<P.life*(0.8+((c.id*7919)%100)/250);if(!ok)c.died=day;return ok&&!gone.has(c)}).concat(born);
 for(const b of bush){if(b.d){if(R()<P.rev){b.d=0;b.B=1}}else b.B+=P.gr*b.B*(1-b.B/P.K)}
 });
 for(const [c,from,to] of moves){if(c.E<=0)continue;const I=isles[to];c.x=N()*.1*I.rad;c.y=N()*.1*I.rad+.8*I.rad;if(c.died!==undefined)continue;I.cr.push(c);ev.push({day,from,to,id:c.id,f:c.f,g:c.g,z:c.z,s:c.s,dest:I.cr.length})}
 if(day%10==0){hist.push({day,I:isles.map(I=>{const n=I.cr.length,av=k=>n?I.cr.reduce((a,c)=>a+c[k],0)/n:0;const fam=[0,0,0,0,0,0];I.cr.forEach(c=>fam[c.f]++);return{n,bush:I.bush.filter(b=>!b.d).length,g:av('g'),s:av('s'),z:av('z'),v:av('v'),fam}})})}
 if(rec)rec(day,isles);
 if(!isles.some(I=>I.cr.length)&&!P.noBreak)break;
}return{hist,ev,all,isles}}
const P={nb:120,K:10,n0:5,base:.5,fl:.6,bite:1.6,mv:.15,sn:.08,rep:8,adult:15,life:120,gr:.12,die:.6,sl:.35,mg:.013,rev:.008,raft:.0001,raftH:.001,days:12000,isles:[[120,1],[50,.65],[30,.5],[20,.42]]};
const SEED=1473; // chosen by hand from seeds 1-2500 for its story

module.exports={run,P,SEED};
if(require.main===module){
 if(process.argv[2]==='verify'){
  const go=(label,o,n)=>{const d=[];let alive=0;for(let s=1;s<=n;s++){const days=({...P,...o}).days,l=run(s,{...P,...o}).hist.at(-1);if(l.day>=days-10)alive++;d.push(l.day)}d.sort((a,b)=>a-b);console.log(label,'worlds',n,'still alive at the end',alive,'median last day',d[n>>1],'min',d[0],'max',d[n-1])};
  go('as filmed (seeds 1-1000, 30000 days)',{days:30000},1000);
  go('bushes cannot be killed (seeds 1-100, 10000 days)',{die:0,days:10000},100);
  go('greed never mutates (seeds 1-100, 10000 days)',{mg:0,days:10000},100);
 }else require('./export.js');
}
