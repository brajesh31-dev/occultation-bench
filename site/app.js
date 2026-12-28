import {validate,filter,simulate,prediction,score,optimalDepth,gridFit} from './model.js';
const $=id=>document.getElementById(id);
const ns='http://www.w3.org/2000/svg';
let targets=[],target=null,samples=[],model=null,ready=false;
const num=id=>Number($(id).value);
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function svg(tag,attrs,text){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;}
const range=(id,min,max,value)=>{Object.assign($(id),{min:String(min),max:String(max),value:String(value)});};
const fmt=(v,d=3)=>v.toFixed(d);
function options(node,items,old){node.replaceChildren(...items.map(p=>{const o=el('option',p.name+' · '+p.koi);o.value=p.id;return o;}));if(items.some(p=>p.id===old))node.value=old;}
function catalog(){
 $('catalog-rows').replaceChildren(...targets.map(p=>{const tr=el('tr'),link=el('a','Record ↗');link.href=p.source;
 tr.append(el('td',p.name+' '+p.koi),el('td',p.period+' ± '+p.periodError),el('td',p.duration+' ± '+p.durationError),el('td',p.depth+' ± '+p.depthError));const cell=el('td');cell.append(link);tr.append(cell);return tr;}));
 options($('compare-a'),targets,'k10b');options($('compare-b'),targets,'k186f');$('comparisons').hidden=false;$('catalog-unavailable').hidden=true;compare();
}
function compare(){
 const a=targets.find(p=>p.id===$('compare-a').value),b=targets.find(p=>p.id===$('compare-b').value);if(!a||!b)return;
 $('comparison').replaceChildren(...[['period','Orbital period','days'],['duration','Transit duration','h'],['depth','Transit depth','ppm']].map(([k,label,unit])=>{const card=el('article'),value=el('strong',a.id===b.id?'Same target':a[k]===b[k]?'Equal central values':(a[k]>b[k]?a.name:b.name)+' is larger');
 card.append(el('h3',label),el('p',a.name+': '+a[k]+' ± '+a[k+'Error']+' '+unit),el('p',b.name+': '+b[k]+' ± '+b[k+'Error']+' '+unit),value,el('p','Central-value comparison only; not a statistical significance test.'));return card;}));
}
function setTarget(p){
 target=p;$('samples').value='121';$('noise').value='100';$('time').value='0';
 range('depth',0,Math.ceil(p.depth*3),Math.round(p.depth*.65));
 range('duration',p.duration*.5,p.duration*1.5,p.duration*.8);
 range('center',-p.duration*.25,p.duration*.25,p.duration*.12);
 $('catalog-name').textContent=p.name+' / '+p.koi;
 $('catalog-values').textContent='Period: '+p.period+' ± '+p.periodError+' d\nDuration: '+p.duration+' ± '+p.durationError+' h\nDepth: '+p.depth+' ± '+p.depthError+' ppm';
 $('source-link').href=p.source;regenerate('New synthetic experiment. Adjust the model or run the grid fit.');
}
function selectTargets(){
 const shown=filter(targets,$('query').value,$('ordering').value),old=target?.id;
 options($('target'),shown,old);$('empty').hidden=shown.length>0;$('panel').hidden=!shown.length;
 if(shown.length){const p=shown.find(p=>p.id===$('target').value);if(target?.id!==p.id)setTarget(p);else render();}
}
function regenerate(message){
 if(!target)return;
 samples=simulate(target,num('samples'),num('noise'));$('fit-status').textContent=message;render();
}
function readModel(){return {depth:num('depth'),center:num('center'),duration:num('duration')};}
function plot(root,kind,at){
 const w=680,h=kind==='curve'?310:145,l=59,r=14,t=13,b=32,x0=samples[0].time,x1=samples.at(-1).time,x=v=>l+(v-x0)/(x1-x0)*(w-l-r);
 const predicted=samples.map(s=>prediction(s.time,model)),res=samples.map((s,i)=>s.flux-predicted[i]);
 const values=kind==='curve'?[...samples.map(s=>s.flux),...predicted,0]:[...res,0];
 const lo=Math.min(...values),hi=Math.max(...values),pad=Math.max(20,(hi-lo)*.08),low=lo-pad,high=hi+pad,y=v=>t+(high-v)/(high-low)*(h-t-b);
 root.replaceChildren();
 for(let i=0;i<=4;i++){const v=low+(high-low)*i/4;root.append(svg('line',{x1:l,x2:w-r,y1:y(v),y2:y(v),stroke:'#2d4044'}),svg('text',{x:l-7,y:y(v)+4,'text-anchor':'end'},String(Math.round(v))));}
 root.append(svg('line',{x1:l,x2:w-r,y1:y(0),y2:y(0),stroke:'#849b98','stroke-width':1.5}),svg('line',{x1:x(at),x2:x(at),y1:t,y2:h-b,stroke:'#a9c6c0','stroke-dasharray':'3 5'}));
 for(let i=0;i<=4;i++){const v=x0+(x1-x0)*i/4;root.append(svg('text',{x:x(v),y:h-10,'text-anchor':i===0?'start':i===4?'end':'middle'},fmt(v,1)+'h'));}
 for(let i=0;i<samples.length;i++)root.append(svg('circle',{cx:x(samples[i].time),cy:y(kind==='curve'?samples[i].flux:res[i]),r:2.1,fill:'none',stroke:'#8ad4c4','stroke-width':1.05}));
 if(kind==='curve')root.append(svg('polyline',{points:samples.map((s,i)=>x(s.time)+','+y(predicted[i])).join(' '),stroke:'#ffd395','stroke-width':2.7,fill:'none'}));
 root.setAttribute('aria-label',kind==='curve'?'Synthetic flux departures (ppm) and candidate trapezoid versus hours. '+samples.length+' simulated points.':'Synthetic residuals in ppm, plotted versus hours.');
}
function render(){
 if(!ready||!target||!samples.length)return;
 model=readModel();const at=target.duration*1.5*num('time')/100;
 $('time-out').textContent=fmt(at,2)+' h';$('time').setAttribute('aria-valuetext',fmt(at,2)+' hours');
 $('planet').setAttribute('cx',String(Math.min(384,Math.max(36,210+85*(at-model.center)/(model.duration/2)))));$('optics').setAttribute('aria-label','Illustrative shadow position at '+fmt(at,2)+' relative hours; schematic not to scale');
 $('flux').textContent=fmt(prediction(at,model),1);const nearest=samples.reduce((a,b)=>Math.abs(a.time-at)<=Math.abs(b.time-at)?a:b);$('point-readout').textContent='Nearest synthetic sample: '+fmt(nearest.time,3)+' h · '+fmt(nearest.flux,1)+' ppm · residual '+fmt(nearest.flux-prediction(nearest.time,model),1)+' ppm';
 $('noise-out').textContent=num('noise').toFixed(0);$('depth-out').textContent=fmt(model.depth,1);$('duration-out').textContent=fmt(model.duration);$('center-out').textContent=fmt(model.center);
 $('cadence').textContent=samples.length+' POINTS · '+fmt((samples[1].time-samples[0].time)*60,2)+' MIN STEP';
 const stats=score(samples,model,num('noise')),fit=optimalDepth(samples,model.center,model.duration,num('noise'));
 $('rmse').textContent=fmt(stats.rmse,1);$('chi').textContent=fmt(stats.chiPerSample,2);
 $('sigma').textContent=(model.depth<=0||model.depth>=target.depth*3)?'Bounded':('±'+fmt(fit.conditionalSigma,1));
 plot($('curve'),'curve',at);plot($('residuals'),'residuals',at);
}
$('query').addEventListener('input',selectTargets);$('ordering').addEventListener('change',selectTargets);
$('target').addEventListener('change',()=>{const p=targets.find(p=>p.id===$('target').value);if(p)setTarget(p);});
$('clear').addEventListener('click',()=>{$('query').value='';selectTargets();$('query').focus();});
$('time').addEventListener('input',render);
for(const id of ['depth','duration','center'])$(id).addEventListener('input',()=>{$('fit-status').textContent='Manual adjustment. Conditional depth uncertainty fixes this shape and center.';render();});
$('noise').addEventListener('input',()=>regenerate('Synthetic noise changed; same deterministic seed.'));
$('samples').addEventListener('change',()=>regenerate('Synthetic sample spacing changed; same deterministic seed.'));
$('reset').addEventListener('click',()=>{if(target)setTarget(target);});
$('fit').addEventListener('click',()=>{
 const fitted=gridFit(samples,target,num('noise'));
 $('depth').value=String(fitted.depth);$('duration').value=String(fitted.duration);$('center').value=String(fitted.center);
 $('fit-status').textContent='441 grid combinations tested; candidate depth solved by least squares. '+(fitted.boundary?'Grid boundary reached: conditional uncertainty is not a reliable full interval.':'Depth uncertainty is conditional, not a scientific confidence interval.')+' Displayed controls may round grid values.';
 render();
});
for(const id of ['compare-a','compare-b'])$(id).addEventListener('change',compare);
async function load(){
 ready=false;$('loading').hidden=false;$('error').hidden=true;$('experiment').hidden=true;$('comparisons').hidden=true;$('catalog-unavailable').hidden=false;
 try{const r=await fetch('data/targets.json');if(!r.ok)throw Error('Unavailable');targets=validate(await r.json());target=null;$('query').value='';$('ordering').value='period';ready=true;$('experiment').hidden=false;catalog();selectTargets();}
 catch{$('error').hidden=false;ready=false;$('experiment').hidden=true;}finally{$('loading').hidden=true;}
}
$('retry').addEventListener('click',load);load();
