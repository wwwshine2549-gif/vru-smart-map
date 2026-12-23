// วาดแผนที่ 2D ด้วยกล้องเปอร์สเปกทีฟเดียวกับฉาก 3D
(function(){
 const C=window.CAM, N=.4;
 function clip(poly){ const o=[]; for(let i=0;i<poly.length;i++){ const a=poly[i],b=poly[(i+1)%poly.length],ia=a[2]>N,ib=b[2]>N; if(ia)o.push(a); if(ia!==ib){const u=(N-a[2])/(b[2]-a[2]); o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,N]);} } return o; }
 function small(g){ if(g.sm===undefined){let a=1e9,b=-1e9,c=1e9,d=-1e9;const r=g[3][0];for(let i=0;i<r.length;i+=2){a=Math.min(a,r[i]);b=Math.max(b,r[i]);c=Math.min(c,r[i+1]);d=Math.max(d,r[i+1])} g.sm=(b-a<45&&d-c<45);} return g.sm; }
 window.drawMap=function(ctx,W,H,cam,o={}){
  const P=C.proj(cam,W,H); ctx.clearRect(0,0,W,H);
  const X=(px,py,h=0)=>P.view(C.w(px,py,h));
  const fillRings=(rs)=>{ ctx.beginPath(); let any=false; for(const r of rs){ const v=[]; for(let i=0;i<r.length;i+=2) v.push(X(r[i],r[i+1])); const c=clip(v); if(c.length<3) continue; any=true; c.forEach((q,i)=>{const s=P.scr(q); i?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1])}); ctx.closePath(); } return any; };
  // ขอบเขตจอสำหรับตัดทิ้ง
  for(const g of GEOM.polys){ const r=g[3][0]; if(!o.all && small(g)){ const v=X(r[0],r[1]); if(v[2]<-6) continue; if(v[2]>N){const s=P.scr(v); const m=Math.max(120,P.f*14/v[2]); if(s[0]<-m||s[0]>W+m||s[1]<-m||s[1]>H+m) continue;} }
   ctx.globalAlpha=g[2]; ctx.fillStyle=(o.color&&o.color(g))||g[1]; if(fillRings(g[3])) ctx.fill('evenodd'); }
  ctx.globalAlpha=1;
  if(o.route){ const [a,b]=o.route; const rib=(hw)=>{ const l=[],r=[]; const hp=hw/C.K; for(let s=a;;s+=3){ s=Math.min(s,b); const p=C.at(s),q=C.at(Math.min(C.LEN,s+1.5)),m=C.at(Math.max(0,s-1.5)); let dx=q[0]-m[0],dy=q[1]-m[1]; const L=Math.hypot(dx,dy)||1; dx/=L;dy/=L; l.push(p[0]-dy*hp,p[1]+dx*hp); r.unshift(p[0]+dy*hp,p[1]-dx*hp); if(s>=b)break; } return l.concat(r); };
   // ใช้แบบหลายชิ้นเพื่อไม่ให้ polygon ทับตัวเอง
   for(const [hw,c] of [[.86,'#fff'],[.56,'#f0490f']]){ const rr=rib(hw*(o.routeW||1)); ctx.fillStyle=c; if(fillRings([rr])) ctx.fill('nonzero'); } }
  return {P, pt:(px,py,h=0)=>{const v=X(px,py,h); return v[2]>N?[...P.scr(v),P.f/v[2]]:null}};
 };
})();
