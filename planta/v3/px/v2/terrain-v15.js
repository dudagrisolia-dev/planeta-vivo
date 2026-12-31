/* Seed Station — terrain surface palette and baked soft shadows. No external textures. */
window.SeedSurface=(()=>{
 const side=384,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 function hash(x,y,seed){let h=Math.imul(x+seed,374761393)^Math.imul(y+seed*17,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295}
 function noise(x,y,period,seed){let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);let mod=k=>(k%period+period)%period;return mix(mix(hash(mod(a),mod(b),seed),hash(mod(a+1),mod(b),seed),u),mix(hash(mod(a),mod(b+1),seed),hash(mod(a+1),mod(b+1),seed),u),v)}
 function texture(type){let c=document.createElement('canvas');c.width=c.height=side;let q=c.getContext('2d'),im=q.createImageData(side,side);
 const palettes={grass:[[70,108,52],[146,171,87]],stone:[[181,170,140],[212,202,174]],ceramic:[[177,170,151],[211,199,179]],soil:[[105,79,49],[155,121,77]]};
 const [lo,hi]=palettes[type];
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){let u=x/side,v=y/side;
 let broad=noise(u*4,v*4,4,37),mid=noise(u*16,v*16,16,71),fine=noise(u*64,v*64,64,113),grain=hash(x,y,91);
 let t=type==='grass'? .46*broad+.31*mid+.14*fine+.09*grain : .35*broad+.22*mid+.18*fine+.25*grain;
 let i=(y*side+x)*4;for(let k=0;k<3;k++)im.data[i+k]=clamp(mix(lo[k],hi[k],t)+(grain-.5)*(type==='grass'?14:10),0,255);im.data[i+3]=255;
 }
 q.putImageData(im,0,0);
 if(type==='grass')for(let i=0;i<3200;i++){let x=hash(i,1,2)*side,y=hash(i,2,2)*side,n=hash(i,3,2);q.strokeStyle=n>.7?'#d5dc9766':n>.35?'#8caa5e77':'#34633c55';q.lineWidth=.52+n*.4;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+(n-.5)*1.2,y-1.3,x+(n-.5)*2.2,y-2.5-n*2.0);q.stroke()}
 if(type==='stone')for(let i=0;i<550;i++){let x=hash(i,1,8)*side,y=hash(i,2,8)*side;q.fillStyle=i%3===0?'#927d6356':'#eee2c752';q.fillRect(x,y,.65+hash(i,3,8)*.9,.6)}
 return c}
 const tiles=Object.fromEntries(['grass','stone','ceramic','soil'].map(k=>[k,texture(k)]));
 const shadow=document.createElement('canvas');shadow.width=192;shadow.height=128;const sc=shadow.getContext('2d'),g=sc.createRadialGradient(96,64,4,96,64,63);g.addColorStop(0,'rgba(24,48,36,.55)');g.addColorStop(.46,'rgba(24,48,36,.33)');g.addColorStop(.75,'rgba(24,48,36,.13)');g.addColorStop(1,'rgba(24,48,36,0)');sc.fillStyle=g;sc.fillRect(0,0,192,128);
 return {pattern:(q,k)=>q.createPattern(tiles[k],'repeat'),shadow:(q,x,y,w,h,opacity=1)=>{q.save();q.globalAlpha*=opacity;q.drawImage(shadow,x-w*.5,y-h*.5,w,h);q.restore()},tiles};
})();
