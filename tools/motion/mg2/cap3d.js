// node cap3d.js <outdir> <t0> <t1> <fps> <w> <h> [offset] [stride]
const open=require('./open3d'); const fs=require('fs'); const C=require('./cam.js');
const [,,out,T0,T1,FPS,W,H,OFF='0',STR='1']=process.argv;
(async()=>{ fs.mkdirSync(out,{recursive:true}); const {b,p}=await open(+W,+H);
 // ริบบิ้นเส้นทาง: กว้างเท่ากับที่วาดใน 2D
 const pts=[]; for(let s=0;s<=C.LEN;s+=3) pts.push(C.w(...C.at(s))); pts.push(C.w(...C.at(C.LEN)));
 console.log(await p.evaluate((pts)=>{
  const s=__scene.at(-1), r=__ren.at(-1), G=s.children[143];
  const info=G.children.map(m=>[m.type,m.material?.color?.getHexString?.(),m.material?.opacity,m.material?.depthTest,m.renderOrder]);
  G.visible=false; s.children[140].visible=false;
  const src=G.children.find(m=>m.type==='Mesh'), Geo=s.children[81].geometry.constructor; let BG=Geo; while(Object.getPrototypeOf(BG).name!==''&&Object.getPrototypeOf(BG).prototype?.setAttribute) BG=Object.getPrototypeOf(BG);
  let A=s.children[81].geometry.attributes.position.constructor; while(Object.getPrototypeOf(A).prototype?.setXYZ) A=Object.getPrototypeOf(A);
  const ribbon=(hw,y)=>{ const v=[],ix=[]; pts.forEach((q,i)=>{const a=pts[Math.max(0,i-1)],c=pts[Math.min(pts.length-1,i+1)];let dx=c[0]-a[0],dz=c[2]-a[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;v.push(q[0]-dz*hw,y,q[2]+dx*hw,q[0]+dz*hw,y,q[2]-dx*hw);if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k)}}); const g=new BG(); g.setAttribute('position',new A(new Float32Array(v),3)); g.setIndex(ix); return g; };
  const add=(hw,y,col,op,dt,ro)=>{ const m=src.clone(); m.geometry=ribbon(hw,y); m.material=src.material.clone(); m.material.color.set(col); m.material.opacity=op; m.material.transparent=op<1; m.material.depthTest=dt; m.material.depthWrite=false; m.material.side=2; m.material.toneMapped=false; m.renderOrder=ro; m.frustumCulled=false; m.visible=true; m.position.set(0,0,0); s.add(m); };
  add(.86,.12,'#ffffff',1,true,5); add(.56,.14,'#f0490f',1,true,6); add(.56,.14,'#f0490f',.38,false,7);
  // ตึกและต้นไม้: เตรียมให้ผุดขึ้นได้
  window.__B=s.children.slice(9,77).map(o=>{const B={o}; let x=0,z=0,n=0; o.traverse(m=>{ if(m.geometry){m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;const V=new (__cam[0].position.constructor)(); b.getCenter(V).applyMatrix4(m.matrixWorld); x+=V.x;z+=V.z;n++;}}); B.x=x/n;B.z=z/n; return B;});
  window.__T=[77,78,79,80,142].map(i=>s.children[i]);
  window.shoot=(c,rise,q)=>{ const cam=__cam.at(-1); 
   if(rise){ __B.forEach(b=>{ const d=Math.hypot(b.x-rise.x,b.z-rise.z), u=Math.max(0,Math.min(1,(rise.t-d*rise.k)/.55)); const e=u<=0?.001:u>=1?1:1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2); b.o.scale.y=Math.max(.001,e); b.o.matrixAutoUpdate=true; }); const e=Math.max(.001,Math.min(1,rise.t/.8)); __T.forEach(m=>{m.scale.y=e*e*(3-2*e);m.matrixAutoUpdate=true}); r.shadowMap.autoUpdate=true; r.shadowMap.needsUpdate=true; }
   else { __B.forEach(b=>{b.o.scale.y=1}); __T.forEach(m=>m.scale.y=1); }
   cam.clearViewOffset(); cam.position.set(...c.pos); cam.up.set(...c.up); cam.fov=c.fov; cam.near=.3; cam.far=900; cam.aspect=r.domElement.width/r.domElement.height; cam.lookAt(...c.tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
   const sky=s.children[0]; sky.position.set(...c.pos); s.updateMatrixWorld(true); r.render(s,cam); if(!rise){r.shadowMap.autoUpdate=false}
   return r.domElement.toDataURL('image/jpeg',q); };
  return JSON.stringify(info);
 },pts));
 const f0=Math.round(T0*FPS), f1=Math.round(T1*FPS); const t00=Date.now(); let n=0, first=true;
 for(let f=f0+(+OFF);f<f1;f+=+STR){ const fn=`${out}/${String(f).padStart(5,'0')}.jpg`; if(fs.existsSync(fn)) continue; const t=f/FPS; const c=C.cam(t);
  const g=C.w(...C.at(C.walkS(23.2))); let rise=null; if(t<24.6) rise={x:g[0],z:g[2],t:t-22.95,k:.011};
  if(first&&!rise) await p.evaluate(([c])=>{__ren.at(-1).shadowMap.autoUpdate=true;__ren.at(-1).shadowMap.needsUpdate=true;},[c]); first=false;
  const u=await p.evaluate(([c,r])=>shoot(c,r,.93),[c,rise]); fs.writeFileSync(fn,Buffer.from(u.split(',')[1],'base64')); n++; }
 console.log(n,'frames',((Date.now()-t00)/1000).toFixed(1),'s'); await b.close(); })().catch(e=>{console.log(String(e).slice(0,900));process.exit(1)});
