/* Seed Station — biome modular, original. The world (not screen) is the coordinate system.
   Global deterministic trees and river; per-chunk canvas cache; no buildings or roads in reserve. */
window.SeedBiome=(()=>{
 const TILE=896,RES=448,PAD=200,MAX_CACHE=40;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const hash=(x,y,s=0)=>{let h=Math.imul(x+374* s,374761393)^Math.imul(y+127*s,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
 const mix=(a,b,t)=>a+(b-a)*t;
 function noise(x,y,s=0){let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hash(a,b,s),hash(a+1,b,s),u),mix(hash(a,b+1,s),hash(a+1,b+1,s),u),v)}
 const riverX=y=>-74+9*Math.sin(y*.047)+3*Math.sin(y*.117+1.0);
 const riverW=y=>6.4+1.7*Math.sin(y*.037+1.5)+.65*Math.sin(y*.28)+.37*Math.sin(y*.64);
 const specs={
  'bioma-dossel.png':{scale:1.0,anchor:.68856},
  'bioma-emergente.png':{scale:1.05,anchor:.68856},
  'bioma-copa-clara.png':{scale:1.0,anchor:.68856},
  'bioma-sub-bosque.png':{scale:.91,anchor:.68856},
  'bioma-samambaia.png':{scale:1,anchor:.68856},
  'palmeira-refino.png':{scale:.95,anchor:.7004}
 };
 function create({P,images,agro}){
  const o=P(0,0),a=P(1,0),b=P(0,1),ax=a[0]-o[0],ay=a[1]-o[1],bx=b[0]-o[0],by=b[1]-o[1],det=ax*by-ay*bx;
  const inv=(x,y)=>{x-=o[0];y-=o[1];return[(x*by-y*bx)/det,(ax*y-ay*x)/det]};
  const cache=new Map();
  function boxDist(x,y,r){let dx=Math.max(r.x-x,0,x-(r.x+r.w)),dy=Math.max(r.y-y,0,y-(r.y+r.h));return Math.hypot(dx,dy)}
  const reserveExclusions=[{x:-2,y:-15,w:124,h:137},...agro.gates.map(g=>({x:g.zone.x-2,y:g.zone.y-2,w:g.zone.w+4,h:g.zone.h+4}))];
  function dist(x,y){return Math.min(...reserveExclusions.map(r=>boxDist(x,y,r)))}
  function riverPoly(q,y0,y1,add,color){
   const points=[];for(let y=y0;y<=y1+2;y+=2)points.push(P(riverX(y)-riverW(y)-add,y));
   for(let y=y1+2;y>=y0;y-=2)points.push(P(riverX(y)+riverW(y)+add,y));
   q.beginPath();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.fillStyle=color;q.fill()
  }
  function drawTree(q,t){
   const [x,y]=P(t.x,t.y),spec=specs[t.file],im=images[t.file],sz=t.sz*spec.scale;
   if(!im)return;
   window.SeedSurface.shadow(q,x+9,y+5,sz*.65,sz*.32,t.sub?.65:.85);
   q.save();q.globalAlpha=t.alpha; q.translate(x,y);
   if(t.flip)q.scale(-1,1);
   q.drawImage(im,-sz*.5,-sz*spec.anchor,sz,sz);q.restore();
  }
  function chunk(ix,iy){
   const key=ix+','+iy;
   if(cache.has(key)){let c=cache.get(key);cache.delete(key);cache.set(key,c);return c}
   const cv=document.createElement('canvas');cv.width=cv.height=RES;const q=cv.getContext('2d');
   const L=ix*TILE,T=iy*TILE,R=L+TILE,B=T+TILE;
   q.scale(RES/TILE,RES/TILE);q.translate(-L,-T);
   // Soil is continuous and matches the district's mineral/plant palette.
   q.fillStyle='#738f55';q.fillRect(L,T,TILE,TILE);
   q.globalAlpha=.85;q.fillStyle=window.SeedSurface.pattern(q,'grass');q.fillRect(L,T,TILE,TILE);q.globalAlpha=1;
   // Deterministic broad clearings and dark soil patches.
   for(let i=Math.floor((L-170)/130);i<=Math.ceil((R+170)/130);i++)for(let j=Math.floor((T-170)/130);j<=Math.ceil((B+170)/130);j++){
    let x=i*130+hash(i,j,21)*96,y=j*130+hash(i,j,22)*96,rad=62+hash(i,j,23)*110,[wx,wy]=inv(x,y),d=dist(wx,wy),dark=d>14? '#203f2b62':'#b9c77d2a';
    let g=q.createRadialGradient(x,y,5,x,y,rad);g.addColorStop(0,dark);g.addColorStop(1,'#00000000');q.fillStyle=g;q.fillRect(x-rad,y-rad,rad*2,rad*2);
   }
   let corners=[[L-PAD,T-PAD],[R+PAD,T-PAD],[L-PAD,B+PAD],[R+PAD,B+PAD]].map(p=>inv(...p));
   let minX=Math.min(...corners.map(p=>p[0])),maxX=Math.max(...corners.map(p=>p[0])),minY=Math.min(...corners.map(p=>p[1])),maxY=Math.max(...corners.map(p=>p[1]));
   const y0=Math.floor((minY-10)/2)*2,y1=Math.ceil((maxY+10)/2)*2;
   riverPoly(q,y0,y1,3.6,'#48694b');riverPoly(q,y0,y1,1.7,'#738b64');riverPoly(q,y0,y1,.75,'#92a889');riverPoly(q,y0,y1,0,'#347d7c');riverPoly(q,y0,y1,-1.7,'#2e6b70');
   // Soft ripples placed deterministically in the water.
   for(let j=Math.floor(y0/3);j<=Math.ceil(y1/3);j++)for(let k=0;k<3;k++){
    let yy=j*3+hash(j,k,71)*2,xx=riverX(yy)+(hash(j,k,72)-.5)*riverW(yy)*1.6,[x,y]=P(xx,yy);
    q.strokeStyle=k===1?'#c3ded04c':'#79aeb43b';q.lineWidth=.8;q.beginPath();q.moveTo(x-4,y+2);q.quadraticCurveTo(x,y-1,x+7,y-2);q.stroke()
   }
   const trees=[];const step=5.8;
   // Gravel and exposed roots along bends; sparse fern carpets across the ecotone.
   for(let j=Math.floor(y0/2);j<=Math.ceil(y1/2);j++)for(let sg of [-1,1]){
     if(hash(j,sg,93)<.65)continue;
     let yy=j*2+hash(j,sg,94),xx=riverX(yy)+sg*(riverW(yy)+.25+hash(j,sg,95)*1.5),[px,py]=P(xx,yy);
     q.fillStyle='#5b6b51';q.beginPath();q.ellipse(px,py+1,3.4+hash(j,sg,96)*3,2.1,0,0,Math.PI*2);q.fill();q.fillStyle='#b4b796';q.beginPath();q.ellipse(px-.4,py,2.3+hash(j,sg,96)*2.5,1.5,0,0,Math.PI*2);q.fill();
   }
   for(let i=Math.floor(minX/4);i<=Math.ceil(maxX/4);i++)for(let j=Math.floor(minY/4);j<=Math.ceil(maxY/4);j++){
    let x=(i+.15+hash(i,j,100)*.7)*4,y=(j+.15+hash(i,j,101)*.7)*4,d=dist(x,y),rv=Math.abs(x-riverX(y))-riverW(y),r=hash(i,j,102);
    if(d<.5||rv<.5||r>(d<8?.26:d<19?.42:.40))continue;
    trees.push({x,y,file:'bioma-samambaia.png',sz:90+hash(i,j,103)*52,alpha:.92,flip:hash(i,j,104)>.5,sub:true})
   }

   for(let i=Math.floor(minX/step);i<=Math.ceil(maxX/step);i++)for(let j=Math.floor(minY/step);j<=Math.ceil(maxY/step);j++){
    let x=(i+.13+.78*hash(i,j,1))*step,y=(j+.13+.78*hash(i,j,2))*step,d=dist(x,y),rv=Math.abs(x-riverX(y))-riverW(y),r=hash(i,j,3);
    if(rv<.9||d<.65)continue;
    let patch=noise(x/20,y/20,31);
    let density=d<5?.15:d<10?.42:d<16?.72:.91;
    density*=.76+.28*patch;
    if(r>density)continue;
    let edge=d<10||rv<3.5,kind=hash(i,j,4),file=edge?(kind<.55?'bioma-sub-bosque.png':kind<.85?'bioma-copa-clara.png':'palmeira-refino.png'):
      kind<.37?'bioma-dossel.png':kind<.54?'bioma-copa-clara.png':kind<.67?'bioma-emergente.png':kind<.83?'bioma-sub-bosque.png':'palmeira-refino.png';
    let size=(edge?132:174)*(0.80+hash(i,j,5)*.38);
    if(file==='bioma-sub-bosque.png')size*=.86;
    trees.push({x,y,file,sz:size,alpha:.94+hash(i,j,6)*.06,flip:hash(i,j,7)>.5,sub:file==='bioma-sub-bosque.png'})
   }
   trees.sort((a,b)=>P(a.x,a.y)[1]-P(b.x,b.y)[1]);for(let t of trees)drawTree(q,t);
   cache.set(key,cv);while(cache.size>MAX_CACHE){let oldest=cache.keys().next().value;cache.delete(oldest)}
   return cv
  }
  return {draw(q,bounds){const {left,top,right,bottom}=bounds;for(let iy=Math.floor(top/TILE);iy<=Math.floor(bottom/TILE);iy++)for(let ix=Math.floor(left/TILE);ix<=Math.floor(right/TILE);ix++){let c=chunk(ix,iy);q.drawImage(c,ix*TILE,iy*TILE,TILE+.25,TILE+.25)}},clear(){cache.clear()}};
 }
 return {create,specs,riverX,riverW};
})();
