// ABC: sorteia parâmetros das prioris, roda uma história rápida da Terra e grava os tempos dos marcos
const fs=require('fs'),vm=require('vm');
const [i0,n,out]=[+process.argv[2],+process.argv[3],process.argv[4]]; const fixo=process.argv[5]&&process.argv[5]!=='-'?JSON.parse(fs.readFileSync(process.argv[5],'utf8')):null;
const planeta=process.argv[6]?JSON.parse(fs.readFileSync(process.argv[6],'utf8')):null;
function mk(){const ctx={console,performance:require('perf_hooks').performance,setTimeout:()=>{},Math,Date,Map,Set,Float32Array,Int32Array,Uint8Array,Int16Array,Uint32Array,Float64Array,Array,Object,String,Number,JSON};
ctx.self=ctx;ctx.globalThis=ctx;ctx.postMessage=()=>{};ctx.importScripts=(...f)=>f.forEach(x=>vm.runInContext(fs.readFileSync(require('path').join(__dirname,'..','js',x),'utf8'),ctx));
vm.createContext(ctx);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'..','js','sim-worker.js'),'utf8')+';this.__api={start,passo,get S(){return S},E:Eco};',ctx);return ctx.__api;}
let s=i0*7919+13; const R=()=>(s=(s*16807)%2147483647)/2147483647; const LU=(a,b)=>Math.exp(Math.log(a)+R()*(Math.log(b)-Math.log(a)));
const base={rapido:true,agua:2,T0:15,tn:4570,codigo:'terra',gc:0.5,forma:0.00528,hidro:0.00111,mu:0.01,hasteMin:5,pico:520,luz:1,uv:0.4,quimio:1,organico:0.575,muCel:0.004,maxT:19800,tc:100,aceptor:0.1,solv:'agua',
 opt:{dia:24,saz:Math.sin(23*Math.PI/180),lua:1,tect:true,tEstufa:5470,tEsteril:7090,imag:'1',janelas:true,escuro:false,corpoSemO2:false,vulcao:1,frio:false,vapor:false,anaVermelha:false,temTerra:true,congelado:false,nuvens:false,seco:false}};
const ord=['vida','foto','o2','mito','multi','animal','terraP','terraA','intel','tec'];
for(let i=i0;i<i0+n;i++){
  const th=fixo?fixo[i%fixo.length]:{lv:LU(0.3,30),lf:LU(0.1,10),lo:LU(0.1,10),lm:LU(0.05,5),multiK:LU(0.2,5),sigK:LU(0.5,2)};
  const p=JSON.parse(JSON.stringify(planeta||base)); p.seed=100000+i; p.rap={lv:th.lv,lf:th.lf,lo:th.lo,lm:th.lm}; p.opt.multiK=th.multiK; p.opt.sigK=th.sigK;
  const api=mk(); api.start(p); const fm={};
  while(api.S.t<p.maxT&&api.S.fase!=='fim'){api.passo();for(const e of api.S.ev.splice(0)){const k=String(e.k).replace('marco:','');if(ord.includes(k)&&!(k in fm))fm[k]=p.tc+e.t*0.5|0}}
  fs.appendFileSync(out,JSON.stringify({i,th,t:fm,st:api.S.W&&api.S.W.eco?api.E.estat(api.S.W):null,bolas:api.S.K.gelos})+'\n');
}
