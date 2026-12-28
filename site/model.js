export const IDS=Object.freeze(['k10b','k10c','k22b','k186b','k186c','k186d','k186e','k186f']);
const SOURCES=Object.freeze({k10:'https://exoplanetarchive.ipac.caltech.edu/overview/Kepler%2010',k22:'https://exoplanetarchive.ipac.caltech.edu/overview/kepler%2022b',k186:'https://exoplanetarchive.ipac.caltech.edu/overview/K00571.01'});
export function validate(data){
 if(data?.source!=='NASA Exoplanet Archive'||data.release!=='q1_q17_dr25_koi'||!Array.isArray(data.targets)||data.targets.length!==IDS.length)throw Error('Unrecognized catalog');
 return IDS.map(id=>{const p=data.targets.find(t=>t.id===id);if(!p||!/^Kepler-(10|22|186) [bcdef]$/.test(p.name)||!/^K\d{5}\.\d{2}$/.test(p.koi)||p.source!==SOURCES[id.slice(0,-1)]||!['period','periodError','duration','durationError','depth','depthError'].every(k=>Number.isFinite(p[k])&&p[k]>0)||p.period>1000||p.duration>24||p.depth>10000||['period','duration','depth'].some(k=>p[k+'Error']>=p[k]))throw Error('Invalid catalog record');return p;});
}
export function filter(targets,query,order='period'){const q=query.trim().toLowerCase();const metric=order==='depth'?'depth':order==='duration'?'duration':'period';return targets.filter(p=>`${p.name} ${p.koi}`.toLowerCase().includes(q)).sort((a,b)=>a[metric]-b[metric]||a.name.localeCompare(b.name));}
// Unit trapezoid with 20% of total duration allocated to each ingress/egress.
export function shape(t,center,duration){if(!(duration>0))throw Error('Positive duration required');const d=Math.abs(t-center),half=duration/2,ingress=duration*.2;return Math.max(0,Math.min(1,(half-d)/ingress));}
export const prediction=(t,m)=>-m.depth*shape(t,m.center,m.duration);
function generator(seed){let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return (s+.5)/4294967296;};}
function hash(id){return [...id].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);}
export function simulate(p,count=121,noise=100){
 if(![61,121,241].includes(count)||!Number.isFinite(noise)||noise<20||noise>600)throw Error('Invalid sampling or noise');
 const rng=generator(hash(p.id));const step=3*p.duration/(count-1);
 return Array.from({length:count},(_,i)=>{const time=(i-(count-1)/2)*step;const z=Math.sqrt(-2*Math.log(rng()))*Math.cos(2*Math.PI*rng());return {time,flux:prediction(time,{depth:p.depth,center:0,duration:p.duration})+noise*z};});
}
export function score(samples,m,noise){if(!(noise>0))throw Error('Positive noise required');let squared=0;for(const s of samples){const r=s.flux-prediction(s.time,m);squared+=r*r;}return {rmse:Math.sqrt(squared/samples.length),chiPerSample:squared/(noise*noise*samples.length)};}
export function optimalDepth(samples,center,duration,noise){let sum=0,sq=0;for(const s of samples){const k=shape(s.time,center,duration);sum-=s.flux*k;sq+=k*k;}if(sq===0)throw Error('No in-transit samples');return {depth:Math.max(0,sum/sq),conditionalSigma:noise/Math.sqrt(sq)};}
export function gridFit(samples,p,noise){
 let best=null;
 for(let i=-10;i<=10;i++)for(let j=10;j<=30;j++){
  const center=p.duration*i/40,duration=p.duration*j/20,fit=optimalDepth(samples,center,duration,noise);
  const m={center,duration,depth:Math.min(p.depth*3,fit.depth)};
  const stats=score(samples,m,noise);
  if(!best||stats.rmse<best.rmse)best={...m,...stats,conditionalSigma:fit.conditionalSigma,boundary:m.depth!==fit.depth||m.depth===0||i===-10||i===10||j===10||j===30};
 }
 return best;
}
