"use strict";
// The clipped DGM is stored in row order, including shared boundary vertices.
const gridIndex=new Int32Array(250*250).fill(-1);
let vertexCount=0;
for(let j=0;j<250;j++){
  const [a,b]=REGION.rows[Math.max(0,j-1)];
  const [c,d]=REGION.rows[Math.min(248,j)];
  for(let i=Math.min(a,c);i<=Math.max(b,d);i++)gridIndex[j*250+i]=vertexCount++;
}
function limitTarget(x,z){
  const j=Math.max(0,Math.min(248,Math.floor((z+996)/8)));
  const [l,h]=REGION.rows[j];
  if(z>=-995 && z<=995 && x>=l*8-995 && x<=h*8-997)return [x,z];
  // Nearest remaining strip avoids snapping across the narrow northern exit.
  let best=Infinity,point;
  REGION.rows.forEach(([a,b],k)=>{
    const u=Math.max(a*8-995,Math.min(b*8-997,x));
    const v=Math.max(k*8-995,Math.min(k*8-989,z));
    const d=(x-u)**2+(z-v)**2;
    if(d<best){point=[u,v];best=d}
  });
  return point;
}
function elevationAt(e,x,z,linear){
  const u=(x+996)/8,v=(z+996)/8;
  let j=Math.max(0,Math.min(248,Math.floor(v)));
  // A point exactly on a horizontal edge can belong to the previous row.
  if(j && v===j && (u<REGION.rows[j][0]||u>REGION.rows[j][1]))j--;
  const [l,h]=REGION.rows[j];
  const i=Math.max(l,Math.min(h-1,Math.floor(u))),k=j*250+i;
  const s=Math.max(0,Math.min(1,u-i)),t=Math.max(0,Math.min(1,v-j));
  const a=e[gridIndex[k]],b=e[gridIndex[k+1]],c=e[gridIndex[k+250]],d=e[gridIndex[k+251]];
  if(linear)return s+t<=1?a*(1-s-t)+s*b+t*c:d*(s+t-1)+(1-t)*b+(1-s)*c;
  return (a*(1-s)+b*s)*(1-t)+(c*(1-s)+d*s)*t;
}
