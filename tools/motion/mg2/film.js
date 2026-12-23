// ===== VRU Smart Map · motion graphic (46 วินาที, 120 BPM) =====
const C=CAM, $=id=>document.getElementById(id), W=1920,H=1080, DUR=46;
const cl=C.clamp, sm=C.smooth, lerp=(a,b,u)=>a+(b-a)*u;
const P=(t,a,d)=>cl((t-a)/d);
const outExpo=u=>u>=1?1:1-Math.pow(2,-10*cl(u));
const outBack=(u,k=1.7)=>{u=cl(u);return 1+(k+1)*Math.pow(u-1,3)+k*Math.pow(u-1,2)};
const inExpo=u=>u<=0?0:Math.pow(2,10*cl(u)-10);
const inOut=u=>C.smoother(u);
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function tf(e,{x=0,y=0,s=1,sx,sy,r=0,rx=0,ry=0,z=0,o=1,po}={}){e.style.transform=`translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${r}deg) scale(${sx??s},${sy??s})`;e.style.opacity=o;e.style.visibility=o<=0.001?'hidden':'visible';if(po)e.style.transformOrigin=po;}
const show=(e,on)=>{e.style.display=on?'':'none'};
const mk=(p,html,css='',cls='')=>{const d=document.createElement('div');d.style.cssText=css;d.className=cls;d.innerHTML=html;p.appendChild(d);return d};

// ---------- ตัวอักษรเปิดทีละบรรทัดจากหลังขอบ ----------
function rise(e,t,a,out=1e9,d=.5){const i=e.firstElementChild;const u=outExpo(P(t,a,d)),v=inExpo(P(t,out,.3));i.style.transform=`translateY(${(1-u)*112-v*112}%)`;e.style.visibility=u<=0||v>=1?'hidden':'visible'}
const line=(p,html,css,ic='')=>mk(p,`<div style="${ic}">${html}</div>`,`position:absolute;overflow:hidden;white-space:nowrap;padding:.34em .06em .22em 0;margin-top:-.26em;${css}`);

// ---------- ป้ายพลิก ----------
function cell(p,x,w,wide){const c=mk(p,'',`left:${x}px;width:${w}px`,'cell '+(wide?'wide':'num'));c.innerHTML='<div class="half t"><i></i></div><div class="half b"><i></i></div><div class="half t ft"><i></i></div><div class="half b fb"><i></i></div>';const h=[...c.children];return{c,h,i:h.map(x=>x.firstChild)}}
const GL='0123456789-ABCSTU';
function flip(c,t,seq,step=.085){ // seq(k) คืนข้อความลำดับที่ k ; k จำกัดโดย seq.n
  let k=t<=0?0:Math.min(seq.n,t/step); const n=Math.floor(k), u=k-n; const a=seq(n), b=seq(Math.min(seq.n,n+1)); const mv=k<seq.n&&t>0;
  const set=(i,v)=>{const [tx,col]=v; if(i.dataset.v!==tx+col){i.dataset.v=tx+col;i.textContent=tx;i.style.color=col||''}};
  set(c.i[0],mv?b:a);set(c.i[1],a);set(c.i[2],a);set(c.i[3],b);
  c.h[2].style.transform=`rotateX(${mv?-cl(u*2)*90:0}deg)`;c.h[3].style.transform=`rotateX(${mv?(1-cl(u*2-1))*90:90}deg)`;
  c.h[2].style.visibility=mv&&u<.5?'visible':'hidden';c.h[3].style.visibility=mv&&u>=.5?'visible':'hidden';
  c.h[2].style.filter=mv?`brightness(${1-.5*cl(u*2)})`:'';
}
const charSeq=(ch,seed,n,col='')=>{const f=k=>k>=n?[ch,col]:k<=0?[' ','']:[GL[Math.floor(rnd(seed*31+k)*GL.length)],'#8fa09a'];f.n=n;return f};

// ---------- คนเดิน (พิกโตแกรม) ----------
function man(ph,col='#101C17',sw=1){const s=Math.sin(ph)*30*sw,s2=Math.sin(ph)*26*sw,kn=a=>Math.max(0,-Math.cos(ph+a))*34*sw;
 const limb=(x,y,a,l1,b,l2,w)=>{const r=Math.PI/180,x1=x+Math.sin(a*r)*l1,y1=y+Math.cos(a*r)*l1,x2=x1+Math.sin((a-b)*r)*l2,y2=y1+Math.cos((a-b)*r)*l2;return `<path d="M${x} ${y}L${x1} ${y1}L${x2} ${y2}" stroke-width="${w}"/>`};
 return `<g fill="none" stroke="${col}" stroke-linecap="round" stroke-linejoin="round"><circle cx="2" cy="-86" r="11.5" fill="${col}" stroke="none"/>${limb(0,-62,-s2,19,-28*sw,17,8)}${limb(0,-62,s2,19,-28*sw,17,8)}<path d="M0 -62L0 -38" stroke-width="19"/>${limb(0,-36,s,20,kn(0),20,10)}${limb(0,-36,-s,20,kn(Math.PI),20,10)}</g>`}

window.B02F={x0:4.0,x1:10.54,z0:-65.84,z1:-63.13,y0:.65,dh:.5815};
// ================= ฉาก A / G : ป้าย =================
const ROWS=[['09:00','15-1203','อาคาร 100 ปี · ชั้น 12'],['11:00','IT803','อาคาร 75 ปี · ชั้น 8'],['13:00','SCC2 201','เรียนรวมวิทย์ · ชั้น 2']];
const GUESS=['หอประชุม?','ศูนย์ภาษา?','ตึกครุ?','ห้องสมุด?','ตึกวิทย์?','ตึกเกษตร?'];
const rows=ROWS.map((r,j)=>{const e=mk($('rows'),'',`top:${158+j*134}px`,'row');return{t:[0,1,2,3,4].map(i=>cell(e,i*62,58)),r:[...Array(8)].map((_,i)=>cell(e,346+i*62,58)),w:cell(e,866,546,true)}});
const Ah=[line($('At'),'รู้เลขห้อง','left:210px;top:712px;font-size:150px;font-weight:900;line-height:1.1'),line($('At'),'แต่ไม่รู้ว่าตึกไหน','left:930px;top:712px;font-size:104px;font-weight:900;line-height:1.1;padding-top:.72em','color:#B92E05')];
// G
const Gh=[line($('G'),'รู้ตึก รู้ชั้น','left:210px;top:712px;font-size:150px;font-weight:900;line-height:1.1'),line($('G'),'ครบทุกคาบ','left:1040px;top:712px;font-size:150px;font-weight:900;line-height:1.1','color:#17452F')];
const g1=line($('G'),'ลองหาห้องของคุณเลย','left:700px;top:560px;font-size:112px;font-weight:900;line-height:1.1');
const g2=line($('G'),'vrusmartmap.github.io','left:704px;top:718px;font-size:62px;font-weight:700;line-height:1.1','color:#B92E05');
const g3=mk($('G'),`<div style="font-size:46px;font-weight:800;line-height:1.35">ใช้แล้วบอกเราหน่อย · แบบประเมิน 2 นาที</div><div style="font-size:36px;font-weight:500;font-family:Sarabun;margin-top:4px;color:#cfe6d8"><b style="color:#fff">มือถือ</b> กดเมนู ☰ &nbsp;&nbsp;·&nbsp;&nbsp; <b style="color:#fff">คอม</b> ปุ่มสีเหลืองมุมซ้ายบน</div>`,'position:absolute;left:0;top:0;width:1010px;height:166px;padding:24px 40px;color:#fff;border-radius:24px;background:#17452F;white-space:nowrap');
const gq=mk($('G'),'<img src="qr2.png" style="width:100%;display:block;border-radius:14px">','position:absolute;left:0;top:0;width:450px;height:450px;padding:48px;border-radius:30px;background:#fff;box-shadow:0 36px 60px -20px rgba(90,48,0,.6)');

function sceneA(t){
  const on=t<5.3||t>=37.2; show($('A'),on); if(!on) return; const G=t>=37.2, tt=G?t-37.2:t;
  $('Abg').style.display=''; 
  // ป้ายหล่นลงมาแล้วแกว่ง
  let drop=G?1:outBack(P(t,.05,.6),1.3), sway=G?0:Math.sin((t-.4)*4.2)*2.6*Math.exp(-(t-.4)*1.25)*(t>.4?1:0);
  const up=G?inOut(P(t,40.3,.7)):0;
  const zoom=G?1:1+inExpo(P(t,4.35,.75))*5.2;
  const b=$('board');
  if(G){ tf(b,{x:0,y:lerp(-900,0,outBack(P(t,37.35,.65),1.1))+up*-18,s:lerp(1,.76,up),po:'50% 0'}); }
  else { tf(b,{y:lerp(-960,0,drop)+Math.sin(t*1.3)*3,r:sway,rx:4*Math.sin(t*1.1),ry:-5+3*Math.sin(t*.9),s:zoom*(1+t*.008),po:zoom>1?'32% 36%':'50% -200px'}); }
  $('clk').textContent=G?(t<39?'08:52':'08:52'):(t<2.6?'08:41':t<3.6?'08:42':'08:43');
  rows.forEach((r,j)=>{const a0=G?-5:.55+j*.28; [...ROWS[j][0]].forEach((c,i)=>flip(r.t[i],G?9:t-a0-i*.03,charSeq(c,i+j*9,4+i)));
    r.r.forEach((c,i)=>{const ch=ROWS[j][1][i]||' ';flip(c,G?9:t-a0-.18-i*.05,charSeq(ch,i+j*17+50,ch===' '?2:6+i,j===0?'#FFB81C':''))});
    if(!G){const f=k=>k>=9?['ตึกไหน?','#FF6A3A']:k<=0?['','']:[GUESS[(k+j*2)%6],'#8fa09a'];f.n=9;flip(r.w,t-1.75-j*.22,f,.15);}
    else {const f=k=>k>=3+j?[ROWS[j][2],'#8BE3AE']:k<=0?['ตึกไหน?','#FF6A3A']:[GUESS[(k+j)%6],'#8fa09a'];f.n=3+j;flip(r.w,t-38.25-j*.25,f,.13);}
  });
  Ah.forEach((e,i)=>rise(e,G?-1:t,[2.0,2.5][i],4.3));
  // เส้นทางวิ่งข้ามด้านล่าง + คนเดิน
  const sv=$('Asvg'); 
  if(!G){const L=lerp(-60,2100,inOut(P(t,.4,4.3))); const y=996; sv.innerHTML=`<rect x="0" y="1016" width="1920" height="64" fill="#E79C00"/><path d="M-40 1012H${L}" stroke="#fff" stroke-width="34" stroke-linecap="round"/><path d="M-40 1012H${L}" stroke="#F0490F" stroke-width="20" stroke-linecap="round"/><g transform="translate(${L},${y}) scale(1.35)">${man(t*11)}</g><g font-family="Prompt" font-weight="900" font-size="72" fill="#101C17">${[0,1].map(i=>{const u=P(t,2.9+i*.25,.3);return `<text x="${L+34+i*36}" y="${y-128-outBack(u)*16-i*18}" opacity="${sm(u)}" transform="rotate(${8+i*14} ${L+34+i*36} ${y-128})">?</text>`}).join('')}</g>`;}
  else {const L=lerp(-80,2050,P(t,37.7,3.1)); sv.innerHTML=`<rect x="0" y="1016" width="1920" height="64" fill="#E79C00"/><path d="M-40 1012H2000" stroke="#fff" stroke-width="34"/><path d="M-40 1012H2000" stroke="#F0490F" stroke-width="20"/><g transform="translate(${L},996) scale(1.35)">${man(t*13)}</g>`;}
  // คำชวน
  $('G').style.display=G?'':'none'; if(G){ Gh.forEach((e,i)=>rise(e,t,[38.5,39.1][i],40.15)); rise(g1,t,40.7); rise(g2,t,41.0);
    const q=outBack(P(t,40.6,.55),1.4); tf(gq,{x:210,y:532,s:q,r:(1-q)*-14-2+Math.sin(t*1.6)*.8,o:t>40.6?1:0,po:'50% 50%'});
    const h=outExpo(P(t,41.4,.5)); tf(g3,{x:700+(1-h)*90,y:826,o:sm(P(t,41.4,.2))}); }
}

// ================= ฉาก B : เลข 15 หลอก =================
const b1=GEOM.blds['15'], b2=GEOM.blds['2'];
const Bd=mk($('bt'),'','position:absolute;left:0;top:0;width:700px;height:130px'); const Bc=[...'15-1203'].map((c,i)=>{const e=mk(Bd,c,`position:absolute;left:${i*94}px;top:0;width:88px;height:128px;border-radius:14px;background:#161C1F;color:${i<2?'#FFB81C':'#FFF7E6'};text-align:center;line-height:128px;font-size:100px`,'mono');return e});
const Bl=[line($('bt'),'เลขห้องขึ้นต้น 15','left:0;top:178px;font-size:66px;font-weight:800;line-height:1.15'),line($('bt'),'ไม่ใช่ตึกหมายเลข 15','left:0;top:262px;font-size:66px;font-weight:900;line-height:1.15','color:#D3210F')];
function sceneB(t,m){ const on=t>=4.6&&t<10.08; show($('B'),on); if(!on) return;
  const out=0;
  Bc.forEach((e,i)=>{const u=outBack(P(t,5.0+i*.045,.4));const hop=i<2&&t>5.6?Math.sin(cl((t-5.6)/.35)*Math.PI)*-22:0;tf(e,{y:(1-u)*-300+hop-out*400,o:u>0?1:0})});
  rise(Bl[0],t,5.5,9.5); rise(Bl[1],t,6.7,9.5);
  const p=m.pt(b1.cx,b1.cy), q=m.pt(b2.cx,b2.cy); const pin=(x,y,u,col,tx,s=1)=>u<=0?'':`<ellipse cx="${x}" cy="${y}" rx="${34*u}" ry="${15*u}" fill="#101C17" opacity=".3"/><g transform="translate(${x},${y-(1-Math.min(1,u))*340}) scale(${s*Math.max(.3,Math.min(1.15,u))})"><path d="M0 0C-14 -34 -58 -58 -58 -106A58 58 0 1 1 58 -106C58 -58 14 -34 0 0Z" fill="${col}" stroke="#fff" stroke-width="7"/><text x="0" y="-86" text-anchor="middle" font-family="IBM Plex Mono" font-weight="700" font-size="58" fill="#fff">${tx}</text></g>`;
  let s=''; const u1=outBack(P(t,5.75,.4)), u2=outBack(P(t,8.1,.4)); 
  const arc=P(t,7.55,.6); if(arc>0){const cx=(p[0]+q[0])/2+250,cy=Math.min(p[1],q[1])-60; const pts=[];for(let i=0;i<=40*inOut(arc);i++){const v=i/40;pts.push([(1-v)*(1-v)*p[0]+2*v*(1-v)*cx+v*v*q[0],(1-v)*(1-v)*p[1]+2*v*(1-v)*cy+v*v*q[1]])} if(pts.length>1){const d='M'+pts.map(a=>a.map(z=>z.toFixed(1)).join(' ')).join('L');s+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F0490F" stroke-width="12" stroke-dasharray="4 24" stroke-linecap="round"/>`}}
  const bad=P(t,7.0,.12), shake=t>7&&t<7.35?Math.sin(t*90)*9:0;
  s+=pin(p[0]+shake,p[1],u1,bad>0?'#8b9791':'#F0490F','15',1.05); s+=pin(q[0],q[1],u2,'#17452F','02',1.25);
  $('Bsvg').innerHTML=s; $('Bsvg').style.opacity=1-out;
  const l1=outExpo(P(t,6.0,.4)); tf($('b15'),{x:p[0]+86+(1-l1)*60,y:p[1]-160,o:sm(P(t,6.0,.15))*(1-out)*(t>8.4?.55:1)});
  const st=P(t,7.0,.22); tf($('bx'),{x:p[0]+120,y:p[1]-30,s:st<1?lerp(2.6,1,st*st):1,r:-7,o:sm(P(t,7.0,.08))*(1-out)*(t>8.4?.6:1)});
  const l2=outExpo(P(t,8.35,.4)); tf($('b02'),{x:q[0]-640-(1-l2)*60,y:q[1]-250,o:sm(P(t,8.35,.15))*(1-out)});
}

// ================= ฉาก C/D : มือถือ =================
const imgs={}; for(const n of ['home','k0','k1','k2','k3','k4','k5','k6','k7','c2','c1','card']){const i=new Image();i.src=`a/m_${n}.jpg`;$('sc').appendChild(i);imgs[n]=i;i.style.opacity=0}
const KS=[['home',0],['k0',14.05],['k1',14.3],['k2',14.5],['k3',14.7],['k4',14.9],['k5',15.1],['k6',15.3],['k7',15.5],['card',16.65]];
const Z=442/390;
const crop=(e,img,b,r)=>{e.style.cssText+=`;left:${14+b[0]*Z}px;top:${14+b[1]*Z}px;width:${b[2]*Z}px;height:${b[3]*Z}px;background-image:url(a/m_${img}.jpg);background-position:${-b[0]*Z}px ${-b[1]*Z}px;border-radius:${r}px;box-shadow:0 30px 50px -12px rgba(8,25,16,.55)`};
crop($('popRow'),'k7',[10,70,370,101],16); crop($('popCard'),'card',[0,603,390,241],34);
const bigNum=(p,n,x,y)=>mk(p,n,`position:absolute;left:${x}px;top:${y}px;width:128px;height:128px;border-radius:26px;background:#FFB81C;color:#101C17;font-weight:900;font-size:88px;line-height:124px;text-align:center`);
const c0=bigNum($('Ct'),'1',900,150), c1=line($('Ct'),'สแกน หรือเปิดลิงก์','left:1056px;top:146px;font-size:92px;font-weight:900;line-height:1.15;color:#fff');
const cq=mk($('Ct'),'<img src="qr2.png" style="width:100%;display:block">','position:absolute;left:0;top:0;width:400px;height:400px;padding:44px;border-radius:26px;background:#fff');
const cqs=mk($('Ct'),'','position:absolute;left:0;top:0;width:460px;height:460px');
const cu=mk($('Ct'),'<span class="mono" id="urlt"></span>','position:absolute;left:0;top:0;width:900px;height:118px;border-radius:60px;background:#fff;font-size:58px;line-height:112px;padding-left:48px;white-space:nowrap;color:#101C17');
const cc=[['ไม่ต้องโหลดแอป',1420,350],['ไม่ต้องสมัคร',1420,470],['มือถือก็ได้ คอมก็ได้',1420,590]].map(([s,x,y])=>mk($('Ct'),s,`left:${x}px;top:${y}px;transform-origin:0 50%`,'chip'));
const d0=bigNum($('Dt'),'2',800,96), d1=line($('Dt'),'พิมพ์เลขห้อง','left:956px;top:88px;font-size:100px;font-weight:900;line-height:1.15;color:#fff');
const dk=[...'15-1203'].map((c,i)=>mk($('Dt'),c,'','key mono'));
const dh=[['พิมพ์แค่ <b style="color:#FFB81C">1203</b> ก็เจอ',800,520],['ค้นบริการก็ได้ เช่น <b style="color:#FFB81C">จ่ายค่าเทอม</b>',800,620]].map(([s,x,y])=>mk($('Dt'),s,`left:${x}px;top:${y}px`,'chip'));
const e0=bigNum($('Dt'),'3',800,96), e1=line($('Dt'),'รู้ทันที','left:956px;top:88px;font-size:100px;font-weight:900;line-height:1.15;color:#fff');
const an=[['ตึก','อาคาร 100 ปี',84,810],['ชั้น','12',150,480],['โซน','ด้านหน้า',84,680]].map(([k,v,fs,w])=>mk($('Dt'),`<u>${k}</u><p style="font-size:${fs}px;line-height:1.1">${v}</p>`,`width:${w}px`,'ans'));
const anl=mk($('Dt'),'','position:absolute;inset:0');
function phoneAt(t){ // ตำแหน่ง/มุมมือถือ
  const u=outBack(P(t,10.0,.75),1.05), k=inOut(P(t,13.5,.8)), c=inOut(P(t,16.45,.7)), z=inOut(P(t,18.1,.6));
  return {x:lerp(300,190,k)+c*0,y:lerp(1200,44,u)+lerp(0,6,k),s:lerp(1,1.03,k)+z*.05,rx:lerp(38,7,u)-k*2+Math.sin(t*1.2)*1.2,ry:lerp(-50,-20,u)+k*42-c*10+Math.sin(t*.9)*2.2,r:lerp(16,2.5,u)-k*4+c*1.5};
}
function sceneCD(t){ const on=t>=9.9&&t<19.0; show($('CD'),on); if(!on) return;
  const a=phoneAt(t); tf($('ph'),{...a,po:'50% 50%'});
  KS.forEach(([n,s],i)=>{imgs[n].style.opacity=t>=s&&(i===KS.length-1||t<KS[i+1][1]+.02)?1:0});
  // ชิ้นส่วนลอยออกจากจอ
  const r=outBack(P(t,15.55,.45))*(1-inOut(P(t,16.5,.2))); $('popRow').style.visibility=t>15.5&&t<16.75?'visible':'hidden'; $('popRow').style.transform=`translate3d(${r*26}px,${r*-6}px,${r*130}px) scale(${1+r*.1})`;
  const k=outBack(P(t,16.65,.6),1.2); $('popCard').style.visibility=t>16.65?'visible':'hidden'; $('popCard').style.transform=`translate3d(${k*30}px,${lerp(300,-10,k)}px,${k*140}px) scale(${1+k*.08})`;
  imgs.card.style.filter=t>16.65?'brightness(.92)':'';
  const T=[[13.9,195,36,90],[16.4,190,135,170],[18.35,135,752,190]]; let tp=null; for(const [s,x,y,zz] of T){const d=t-s;if(d>-.3&&d<.35)tp=[d,x,y,zz]}
  const e=$('tap1'); if(tp){const [d,x,y,zz]=tp;const u=d<0?outExpo((d+.3)/.25):1;e.style.opacity=d<0?u:1-d/.35;e.style.transform=`translate3d(${14+x*Z+(zz>150?26:0)}px,${14+y*Z}px,${zz}px) scale(${d<0?lerp(2,.85,u):.85+d*3})`}else e.style.opacity=0;
  // C ข้อความ
  const cOn=t<14; show($('Ct'),cOn); if(cOn){const o=inExpo(P(t,13.3,.35)); const n=outBack(P(t,10.45,.4)); tf(c0,{s:n,x:o*1200,o:n>0?1:0,po:'50% 50%'}); rise(c1,t,10.55,13.25);
    const q=outBack(P(t,10.8,.5),1.3); tf(cq,{x:930+o*1200,y:330,s:q,o:q>0?1:0,po:'50% 50%'});
    const sc=(t-11.2)%1.1/1.1; const g=8+Math.sin(t*8)*5; cqs.innerHTML=`<svg width="460" height="460" viewBox="0 0 460 460" fill="none" stroke="#FFB81C" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><path d="M${g} 90V${g}H90M370 ${g}H${460-g}V90M${460-g} 370V${460-g}H370M90 ${460-g}H${g}V370"/>${t>11.2&&t<12.3?`<path d="M40 ${60+340*sm(sc)}H420" stroke="#F0490F" stroke-width="9" opacity="${Math.sin(sc*Math.PI)}"/>`:''}</svg>`; tf(cqs,{x:900+o*1200,y:300,o:sm(P(t,11.1,.2))});
    const uu=outExpo(P(t,11.4,.5)); tf(cu,{x:900+(1-uu)*200+o*1200,y:796,o:uu>0?1:0}); const s='vrusmartmap.github.io', kk=Math.floor(cl((t-11.6)/.9)*s.length); $('urlt').innerHTML=s.slice(0,kk)+(Math.floor(t*4)%2||kk<s.length?'<span style="color:#F0490F">|</span>':'');
    cc.forEach((e,i)=>{const u=outBack(P(t,11.7+i*.16,.35));tf(e,{x:(1-u)*80+o*1200,s:u,o:u>0?1:0})}); }
  // D พิมพ์
  const dOn=t>=13.4; show($('Dt'),dOn); if(dOn){const o=inExpo(P(t,16.15,.3)); const n=outBack(P(t,13.75,.35)); tf(d0,{s:n*(1-o),o:n>0&&o<1?1:0,po:'50% 50%'}); rise(d1,t,13.8,16.1);
    dk.forEach((e,i)=>{const s=14.3+i*.2,u=P(t,s-.12,.3),b=outBack(u,2.2);const press=t>s+.1?0:0;tf(e,{x:800+i*146,y:270+(1-b)*-260+o*(500+i*60)*1,r:(1-b)*(i%2?24:-24)+o*(i%2?40:-40),o:u>0&&o<1?1:0});e.style.background=i<2?'#FFB81C':'#FFF7E6'});
    dh.forEach((e,i)=>{const u=outExpo(P(t,15.0+i*.3,.4));tf(e,{x:(1-u)*120-o*100,o:sm(P(t,15.0+i*.3,.2))*(1-o)})});
    const z=inExpo(P(t,18.35,.3)); const n2=outBack(P(t,16.6,.35)); tf(e0,{s:n2,o:n2>0?1-z:0,po:'50% 50%'}); rise(e1,t,16.7,18.3);
    const ys=[270,482,694]; an.forEach((e,i)=>{const u=outExpo(P(t,16.95+i*.22,.45));tf(e,{x:800+(1-u)*260,y:ys[i],o:sm(P(t,16.95+i*.22,.12))*(1-z)});e.style.clipPath=`inset(0 ${(1-u)*60}% 0 0 round 26px)`});
    // เส้นโยงจากการ์ดไปป้าย
    let s=''; ys.forEach((y,i)=>{const u=inOut(P(t,16.8+i*.22,.3)); if(u>0){const x0=700,y0=760+i*36,x1=800,y1=y+88;s+=`<path pathLength="1" d="M${x0} ${y0}C${x0+70} ${y0} ${x1-80} ${y1} ${x1} ${y1}" fill="none" stroke="#FFB81C" stroke-width="7" stroke-dasharray="1" stroke-dashoffset="${1-u}"/>`}}); anl.innerHTML=`<svg width="1920" height="1080" style="opacity:${1-z}">${s}</svg>`; }
}

// ================= ฉาก E : เดินตามเส้น 2D <-> 3D =================
const TAGS=[['1',4.6,0],['2',10.6,1],['12',5.2,0],['13',3.4,0],['11',2.2,0],['10',2.2,0],['101',3,0],['113',1.6,0],['9',2.6,0],['23',2,0]].filter(a=>GEOM.blds[a[0]]).map(([n,h,main])=>{const b=GEOM.blds[n];let nm=b.t.replace(/^\S+\s+/,'').replace(/ \(.*/,'').replace('สมเด็จพระศรีนครินทร์','').replace(/ เจ้าฟ้า.*/,'เจ้าฟ้าฯ').replace(' วไลยอลงกรณ์','').trim();const e=mk($('tags'),`<i style="background:${main?'#fff':b.c}"></i>${nm}`,main?'background:#F0490F;color:#fff':'','tag');if(main)e.classList.add('mainT');return{e,b,h,main}});
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:'.tag.mainT:after{background:#F0490F}'}));
const Eh=[line($('Et'),'กดปุ่มเดียว ทางเดินขึ้นเลย','left:1010px;top:250px;font-size:0px')];
const eBig=mk($('Et'),'<div style="display:flex;gap:26px;align-items:baseline"><b style="font-size:230px;font-weight:900;line-height:1;color:#F0490F" id="eb1">7</b><b style="font-size:84px">นาที</b></div><div style="font-size:60px;font-weight:700;margin-top:6px">490 เมตร จากประตูหน้า</div><div style="font-size:34px;font-family:Sarabun;font-weight:600;color:#55665e;margin-top:6px">เวลาและระยะทางโดยประมาณ</div>','position:absolute;left:0;top:0;width:760px;padding:34px 50px 38px;border-radius:30px;background:#fff;box-shadow:0 40px 70px -26px rgba(16,28,23,.55)');
const eE=[bigNum($('Et'),'4',1180,60),line($('Et'),'เดินตามเส้น','left:1330px;top:52px;font-size:100px;font-weight:900;line-height:1.15')];
const arr1=mk($('Et'),'ถึงแล้ว','position:absolute;left:0;top:0;font-size:168px;font-weight:900;line-height:1.2;padding:4px 54px 26px;border-radius:30px;background:#FFB81C;color:#101C17;white-space:nowrap;box-shadow:0 34px 60px -20px rgba(0,0,0,.5)');
const fl=mk($('Et'),'<span style="font-size:58px;font-weight:800">ชั้น</span><b id="fln" class="mono" style="font-size:170px;line-height:1;margin-left:24px"></b><span id="flr" style="margin-left:36px;font-size:50px;font-weight:700;line-height:1.25"></span>','position:absolute;left:0;top:0;height:210px;display:flex;align-items:center;padding:0 46px;border-radius:28px;background:#F0490F;color:#fff;white-space:nowrap;box-shadow:0 34px 60px -20px rgba(0,0,0,.55)');
const M=490/C.LEN;
const TURN=[[0,'up','เดินตรงเข้าประตูหน้า','30 เมตร'],[45,'left','เลี้ยวซ้ายที่อนุสาวรีย์ฯ','80 เมตร'],[175,'right','เลี้ยวขวาที่ไปรษณีย์ไทย','270 เมตร · ผ่านอาคาร 75 ปี'],[528,'right','เลี้ยวขวาที่ยิมเนเซียม 1','60 เมตร'],[640,'pin','อาคาร 100 ปี','อยู่ทางขวามือ']];
const ARW={up:'<path d="M60 108V22M24 56L60 18L96 56"/>',left:'<path d="M92 108V58Q92 40 74 40H24M52 10L20 40L52 70"/>',right:'<path d="M28 108V58Q28 40 46 40H96M68 10L100 40L68 70"/>',pin:'<path d="M60 108C44 78 26 66 26 44A34 34 0 1 1 94 44C94 66 76 78 60 108Z"/><circle cx="60" cy="44" r="9"/>'};
// ขอบเขต 3D: คืน {mode, p, r} ; p = ตำแหน่งเส้นแบ่ง (3D อยู่ขวา)
function split(t,wx){ const A=-420,Bx=2340; if(t<23) return {k:'2'}; if(t<23.9) return {k:'c',r:inOut(P(t,23,.9))*2300+1};
  if(t<25) return {k:'3'}; if(t<25.45) return {k:'s',p:lerp(A,Bx,inOut(P(t,25,.45)))}; if(t<26.15) return {k:'2'}; if(t<26.6) return {k:'s',p:lerp(Bx,A,inOut(P(t,26.15,.45)))};
  if(t<27.2) return {k:'3'}; if(t<28.95){const u=inOut(P(t,27.2,.5));return {k:'s',p:lerp(A,wx,u)}} if(t<29.4) return {k:'s',p:lerp(wx,A,inOut(P(t,28.95,.45)))}; return {k:'3'} }
let lastF=-1;
async function sceneE(t,m){ const on=t>=18.6&&t<35; $('v3').style.display='none'; show($('hud'),on&&t<34.05); show($('tags'),on&&t<34); if(t>=34){$('ov').innerHTML='';return} $('ov').innerHTML=''; if(!on) return;
  const wk=C.at(C.walkS(t)), wp=m.pt(wk[0],wk[1])||[960,540,30]; const sp=split(t,wp[0]); const v=$('v3'); const SL=150; if(t>=34){await 0;}
  if(sp.k!=='2'&&t<34){ const f=Math.max(687,Math.min(1049,Math.round(t*30))); if(f!==lastF){v.src=`f3/${String(f).padStart(5,'0')}.jpg`;await v.decode();lastF=f} v.style.display='';
    v.style.clipPath=sp.k==='c'?`circle(${sp.r}px at ${wp[0]}px ${wp[1]}px)`:sp.k==='s'?`polygon(${sp.p+SL}px 0,2600px 0,2600px 1080px,${sp.p-SL}px 1080px)`:'none'; v.style.filter='saturate(1.12) contrast(1.05)'; }
  let s=''; if(sp.k==='s') s+=`<path d="M${sp.p+SL} -10L${sp.p-SL} 1090" stroke="#fff" stroke-width="16"/>`; if(sp.k==='c'&&sp.r<2200) s+=`<circle cx="${wp[0]}" cy="${wp[1]}" r="${sp.r}" fill="none" stroke="#fff" stroke-width="16"/>`;
  // ไฮไลต์ชั้น 12 บนตัวตึก
  const fa=P(t,31.35,.95), F=window.B02F; if(t>31.25&&F){ const cur=Math.max(1,Math.round(lerp(1,12,inOut(fa)))); const h0=cur===1?0:F.y0+(cur-2)*F.dh,h1=cur===1?F.y0:h0+F.dh; const c4=[[F.x0,F.z1],[F.x1,F.z1],[F.x1,F.z0],[F.x0,F.z0]]; const cam=C.cam(t),PR=C.proj(cam,W,H); const S=(x,y,z)=>PR.scr(PR.view([x,y,z]));
    for(let i=0;i<4;i++){const a=c4[i],b=c4[(i+1)%4]; const nx=b[1]-a[1],nz=-(b[0]-a[0]); const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2; const outx=mx-(F.x0+F.x1)/2,outz=mz-(F.z0+F.z1)/2; if((cam.pos[0]-mx)*outx+(cam.pos[2]-mz)*outz<=0||Math.abs(outx)<.01&&(cam.pos[2]-mz)*outz<=0) continue; const facing=Math.abs(outx)>Math.abs(outz)?(cam.pos[0]-mx)*outx>0:(cam.pos[2]-mz)*outz>0; if(!facing) continue;
      const q=[S(a[0],h0,a[1]),S(b[0],h0,b[1]),S(b[0],h1,b[1]),S(a[0],h1,a[1])]; s+=`<path d="M${q.map(z=>z.map(n=>n.toFixed(1)).join(' ')).join('L')}Z" fill="#FFB81C" fill-opacity=".9" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`; window.FP=q[1]; }
    const rp=S(F.x1,h0+F.dh/2,F.z1); window.FPT=rp; }
  // คนเดินบนหมุด
  if(t>21.6&&t<31.6){const u=outBack(P(t,21.8,.45)), mv=t>C.W0&&t<C.W1; const bob=mv?Math.abs(Math.sin(t*11))*-7:0, k=u*(1-inOut(P(t,31.2,.3)))*1.0; const nx=C.at(C.walkS(t)+4),np=m.pt(nx[0],nx[1])||wp; const dir=np[0]<wp[0]-.5?-1:1;
    s+=`<ellipse cx="${wp[0]}" cy="${wp[1]}" rx="${Math.max(0,40*k)}" ry="${Math.max(0,17*k)}" fill="#101C17" opacity=".35"/><g transform="translate(${wp[0]},${wp[1]+bob}) scale(${k*1.12})"><path d="M0 0L-26 -34H26Z" fill="#fff"/><circle cx="0" cy="-92" r="72" fill="#fff"/><circle cx="0" cy="-92" r="60" fill="#FFB81C"/><g transform="translate(0,-40) scale(${dir*1.02},1.02)">${man(mv?t*13:0,'#101C17',mv?1:.25)}</g></g>`;}
  // จุดเริ่ม/จบ ในมุมสูง
  if(t>19&&t<22.6){const o=1-inOut(P(t,21.4,.5)); const g=m.pt(411,212),e=m.pt(429,602); const u=outBack(P(t,19.25,.35)),u2=outBack(P(t,20.1,.35)); if(g)s+=`<circle cx="${g[0]}" cy="${g[1]}" r="${Math.max(0,22*u)}" fill="#17452F" stroke="#fff" stroke-width="9" opacity="${o}"/>`; if(e)s+=`<g opacity="${o}" transform="translate(${e[0]},${e[1]}) scale(${u2*1.05})"><path d="M0 0C-10 -24 -40 -40 -40 -74A40 40 0 1 1 40 -74C40 -40 10 -24 0 0Z" fill="#F0490F" stroke="#fff" stroke-width="7"/><circle cx="0" cy="-74" r="14" fill="#fff"/></g>`;}
  $('ov').innerHTML=s;
  // ป้ายชื่ออาคาร
  const h3=x=>sp.k==='2'?0:sp.k==='3'?1:sp.k==='c'?(Math.hypot(x[0]-wp[0],x[1]-wp[1])<sp.r?1:0):(x[0]>sp.p-SL*(x[1]-540)/540?1:0);
  const g=C.at(C.walkS(23.2)); const placed=[];
  for(const T of TAGS){ const a=m.pt(T.b.cx,T.b.cy,0); if(!a||t<20.9){T.e.style.visibility='hidden';continue} const three=h3(a); let grow=1; if(t<24.6&&three){const d=Math.hypot(T.b.cx-g[0],T.b.cy-g[1])*C.K;grow=cl((t-22.95-d*.011)/.55)} const b=m.pt(T.b.cx,T.b.cy,three?T.h*grow:0)||a; const dist=1/a[2]; 
    const o=sm(P(t,21.0,.4))*(T.main?1:cl((a[2]-17)/8))*(t>30.4&&!T.main?1-P(t,30.4,.4):1)*(t>31?1-P(t,31,.3)*(T.main?1:1):1); const w=T.e.offsetWidth; const x=T.main?Math.max(560,Math.min(1880-w,b[0]-w/2)):b[0]-w/2,y=T.main?Math.max(46,b[1]-68):b[1]-68; const off=x<20||x+w>1900||(y<200&&!T.main)||y>770||(x<520&&y<210); const s=T.main?1.15:.98; tf(T.e,{x,y,s,o:off?0:o,po:'50% 100%'}); }
  // HUD
  const hin=outBack(P(t,21.9,.5),1.1), hout=inExpo(P(t,30.75,.35)); const is3=sp.k==='3'||sp.k==='c'?1:sp.k==='s'?(sp.p<960?1:0):0; const both=t>27.4&&t<29.0;
  let th=t<23?0:t<25?outBack(P(t,23,.35)):t<26.15?1-outBack(P(t,25.1,.35)):outBack(P(t,26.2,.35)); let tw=198,tx=14+th*201; if(t>27.2&&t<29.4){const u=inOut(P(t,27.3,.3))*(1-inOut(P(t,29,.3)));tw=lerp(198,402,u);tx=lerp(tx,14,u)} $('thumb').style.left=tx+'px';$('thumb').style.width=tw+'px';
  const dark=(a,b)=>cl(1-Math.max(0,Math.abs((a+100)-(tx+tw/2))-(tw/2-60))/80); $('t2').style.color=dark(14)>.5?'#101C17':'#fff'; $('t3').style.color=dark(215)>.5?'#101C17':'#fff';
  tf($('tog'),{y:(1-outBack(P(t,21.9,.5),1.1))*-260-hout*260});
  tf($('turn'),{y:(1-hin)*300+hout*320}); tf($('odo'),{y:(1-outBack(P(t,22.05,.5),1.1))*300+hout*320});
  const sNow=C.walkS(t); let ti=0; TURN.forEach((x,i)=>{if(sNow>=x[0]-6)ti=i}); $('odn').textContent=Math.round(sNow*M);
  let hh=''; TURN.forEach((x,i)=>{ // เลื่อนขึ้นเมื่อเปลี่ยนคำสั่ง
    const d=i-ti; if(d!==0&&d!==-1) return; const tc=(TURN[ti][4]??(TURN[ti][4]=t)); const u=ti===0?1:outExpo((sNow-(TURN[ti][0]-6))/28); const y=d===0?(1-u)*166:-u*166; hh+=`<div style="position:absolute;left:0;top:0;height:166px;width:1048px;transform:translateY(${y}px);display:flex;align-items:center"><svg width="130" height="130" viewBox="0 0 120 120" style="margin:0 22px 0 26px" fill="none" stroke="#FFB81C" stroke-width="17" stroke-linecap="round" stroke-linejoin="round">${ARW[x[1]]}</svg><div style="white-space:nowrap"><div style="font-size:64px;font-weight:800;line-height:1.2">${x[2]}</div><div style="font-size:42px;font-weight:600;color:#BFE6CC;line-height:1.3">${x[3]}</div></div></div>`}); $('turnin').innerHTML=hh;
  // ข้อความช่วงมุมสูง
  const q=outBack(P(t,19.55,.5),1.2),qo=inExpo(P(t,20.95,.35)); tf(eBig,{x:1090+qo*1000,y:340,s:q,o:q>0&&qo<1?1:0,po:'50% 50%'}); $('eb1').textContent=Math.max(1,Math.round(7*cl((t-19.5)/.6)));
  const n=outBack(P(t,19.2,.35)); const no=inExpo(P(t,20.95,.35)); tf(eE[0],{s:n,x:-90+no*1000,y:60,o:n>0&&no<1?1:0,po:'50% 50%'}); eE[1].style.marginLeft='-90px';eE[1].style.marginTop='34px'; rise(eE[1],t,19.25,20.9);
  // ถึงแล้ว
  const a0=outBack(P(t,30.9,.45),1.5); tf(arr1,{x:1140+inExpo(P(t,33.7,.3))*900,y:64,s:a0,r:(1-a0)*-8-1.5,o:a0>0&&t<34?1:0,po:'0 50%'}); const a=outBack(P(t,31.3,.45),1.2), ao=inExpo(P(t,33.75,.3)); $('fln').textContent=Math.max(1,Math.round(lerp(1,12,inOut(fa)))); $('flr').innerHTML=t>32.2?`<div style="overflow:hidden"><div style="transform:translateY(${(1-outExpo(P(t,32.2,.4)))*110}%)">ห้อง 15-1203<br><span style="color:#FFE3A6">อาคาร 100 ปี</span></div></div>`:''; tf(fl,{x:1140+ao*900,y:344,s:a,o:a>0&&ao<1?1:0,po:'0 50%'});
  if(t>31.3&&window.FPT&&ao<=0){const u=inOut(P(t,31.4,.3));const x1=1140,y1=449,[x0,y0]=window.FPT;$('ov').innerHTML+=`<path d="M${x0} ${y0}L${lerp(x0,x1,u)} ${lerp(y0,y1,u)}" stroke="#F0490F" stroke-width="9"/><circle cx="${x0}" cy="${y0}" r="14" fill="#F0490F" stroke="#fff" stroke-width="5"/>`}
}

// ================= ฉาก F : คอม =================
const f1=line($('Ft'),'คอมก็ใช้ได้','left:90px;top:210px;font-size:100px;font-weight:900;line-height:1.15;color:#fff'), f2=line($('Ft'),'แผนที่เดียวกัน จอใหญ่ขึ้น','left:92px;top:344px;font-size:44px;font-weight:600;line-height:1.2;color:#BFE6CC');
const fk=mk($('Ft'),'<span style="font-size:52px;font-weight:800;font-family:Prompt">Enter</span><span style="font-size:80px;margin-left:16px;line-height:1">↵</span>','width:360px;height:158px','key'); const fk2=mk($('Ft'),'15-1203','width:420px;height:118px;font-size:72px;box-shadow:none;border:6px solid #FFB81C','key mono');
const LX=724,LY=196,LW=1112,LH=LW*9/16;
$('lap').innerHTML=`<div id="lb" style="position:absolute;left:${LX-26}px;top:${LY-26}px;width:${LW+52}px;height:${LH+52}px;background:#0b1310;border-radius:34px;box-shadow:0 0 0 3px #48594f,0 60px 90px -30px rgba(0,0,0,.7)"></div><div id="ls" style="position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden;transform-origin:0 0;background:#0b1310"><img id="l3v" class="full"><img id="l3" src="a/d_3d.jpg" class="full"><img id="l2" src="a/d_card.jpg" class="full"><img id="lt" src="a/d_typed.jpg" class="full"><div id="lbar" style="position:absolute;top:-20px;width:16px;height:1130px;background:#fff"></div></div><div id="lf" style="position:absolute;left:${LX-84}px;top:${LY+LH+26}px;width:${LW+168}px;height:40px;background:linear-gradient(#9fb0a8,#61736a);border-radius:4px 4px 34px 34px"></div>`;
async function sceneF(t){ const on=t>=33.9&&t<38.1; show($('F'),on&&t>=34); $('Fbg').style.display='none'; show($('lap'),on); if(!on) return;
  const u=inOut(P(t,34.0,.7)); const s=lerp(1,LW/1920,u), x=lerp(0,LX,u), y=lerp(0,LY,u); const go=inExpo(P(t,37.2,.4)); const dy=-go*1200;
  $('ls').style.transform=`translate(${x}px,${y+dy}px) scale(${s})`; $('ls').style.borderRadius=(u*16)+'px'; tf($('lb'),{y:dy,o:sm(P(t,34.45,.25))}); tf($('lf'),{y:dy+(1-outBack(P(t,34.5,.4)))*200,o:t>34.5?1:0});
  const f=Math.min(1049,Math.round(t*30)); if(t<35){const v=$('l3v');v.src=`f3/${String(f).padStart(5,'0')}.jpg`;await v.decode();v.style.filter='saturate(1.12) contrast(1.05)'}
  $('l3').style.opacity=sm(P(t,34.6,.3)); // 3D จากหน้าเว็บจริง
  $('lt').style.opacity=t>=35.15&&t<35.95?1:0; const p=t<35.95?-200:t<36.4?-200:lerp(-200,2200,inOut(P(t,36.4,.55)));
  $('l2').style.opacity=t>=35.95?1:0; $('l2').style.clipPath=t<36.4?'none':`polygon(${p+110}px 0,2100px 0,2100px 1080px,${p-110}px 1080px)`; $('lbar').style.left=p+'px'; $('lbar').style.transform='rotate(11.5deg)'; $('lbar').style.opacity=t>36.4&&t<36.95?1:0;
  rise(f1,t,34.35,37.15); rise(f2,t,34.55,37.15); const k=outBack(P(t,35.1,.35)),k2=outBack(P(t,35.45,.35)); const pr=t>35.88&&t<36.05?10:0; tf(fk2,{x:92,y:480-go*1300,s:k,o:k>0?1:0,po:'0 50%'}); tf(fk,{x:92,y:650+pr-go*1300,s:k2,o:k2>0?1:0,po:'0 50%'}); fk.style.boxShadow=pr?'0 2px 0 #cdbf9d':''; }

// ================= เส้นขั้นตอน (รถไฟฟ้า) =================
const ST=[['เปิด',10.4],['พิมพ์',13.7],['รู้ตึก',16.6],['เดิน',19.2]];
function metro(t){ const e=$('metro'); const on=t>=10.2&&t<18.9; if(!on){e.innerHTML='';return} const a=outExpo(P(t,10.3,.6)), o=inExpo(P(t,18.35,.3)); const X=i=>900+i*285, y=1006; let pr=0; ST.forEach((s,i)=>{const u=inOut(P(t,s[1]-.35,.5));if(u>0)pr=Math.max(pr,i-1+u)}); const px=lerp(X(0),X(3),cl(pr/3));
  e.innerHTML=`<svg width="1920" height="1080" style="opacity:${a*(1-o)}"><path d="M${X(0)} ${y}H${X(0)+(X(3)-X(0))*a}" stroke="#2f6649" stroke-width="14"/><path d="M-20 ${y}H${px}" stroke="#F0490F" stroke-width="14" /><g font-family="Prompt" font-weight="700" font-size="34">${ST.map((s,i)=>{const d=t>=s[1]-.05, u=outBack(P(t,s[1]-.05,.35));return `<circle cx="${X(i)}" cy="${y}" r="${d?16+8*u:15}" fill="${d?'#fff':'#17452F'}" stroke="${d?'#F0490F':'#2f6649'}" stroke-width="10"/><text x="${X(i)}" y="${y-44}" text-anchor="middle" fill="${d?'#fff':'#6fa287'}">${s[0]}</text>`}).join('')}</g></svg>`; }

// ================= ตัวเชื่อมฉาก =================
function wipes(t){ let s=''; // วงกลมส้มขยายจากจุดแตะ
  if(t>=18.4&&t<19.25){ const cx=352, cy=962; const r=inExpo(P(t,18.38,.42))*2300, r2=inOut(P(t,18.78,.45))*2300; s+=`<path fill-rule="evenodd" fill="#F0490F" d="M${cx-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z${r2>1?`M${cx-r2} ${cy}a${r2} ${r2} 0 1 0 ${2*r2} 0a${r2} ${r2} 0 1 0 ${-2*r2} 0Z`:''}"/>`; window.IR=[cx,cy,r2]; }
  // แถบเฉียงเข้า C และเข้า G
  const bar=(a,cols,d=.62)=>{const u=P(t,a,d);if(u<=0||u>=1)return'';return cols.map((c,i)=>{const p=lerp(-400,2500,inOut(cl(u*1.3-i*.14)));return `<path d="M-900 -10H${p}L${p-320} 1090H-900Z" fill="${c}"/>`}).join('')};
  s+=bar(9.42,['#FFB81C','#F0490F','#17452F'],.68);
  $('wipe').innerHTML=s; }

const TINT={'m-ground':0,rcase:1,road:2,rline:1,'m-trees':3,shadow:1,bld:4};
const tintC=['#17452F','#1c5138','#22603f','#1a4c34','#27694a'];
window.TAPAT=()=>{const b=$('tap1').getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]};
window.seek=async t=>{
  const ctx=$('map').getContext('2d'); let m={pt:()=>null};
  const bOn=t>=4.6&&t<10.08, cOn=(t>=10.08&&t<19.2)||(t>=34&&t<38.2), eOn=t>=18.7&&t<29.5;
  if(eOn){ const rl=t<20.4?C.LEN*inOut(P(t,19.05,1.15)):C.LEN; m=drawMap(ctx,W,H,C.cam(Math.max(19,t)),{route:rl>3?[0,rl]:null,routeW:lerp(2.1,1,inOut(P(t,20.6,1.6))),color:g=>g[0]==='bld'&&g[4]==='2'&&g[1]!=='#ffffff'?'#F0490F':null}); }
  else if(t>=29.5&&t<35) m={pt:(()=>{const pr=C.proj(C.cam(t),W,H);return (x,y,h=0)=>{const v=pr.view(C.w(x,y,h));return v[2]>.4?[...pr.scr(v),pr.f/v[2]]:null}})()};
  if(cOn&&(t<18.9||t>=34)){ const s=t<20?t-10:t-30; const c=C.mk(C.w(470+s*9,560+s*16),180+22+s*2.2,58,46,40); drawMap(ctx,W,H,c,{color:g=>g[1]==='#dfe9da'||g[1]==='#a3aaa8'?'#123A28':g[1]==='#a3cfe4'?'#123A28':tintC[TINT[g[0]]??0]}); }
  if(bOn){ const bad=t>7; m=drawMap(ctx,W,H,C.cam(t),{color:g=>{if(g[0]!=='bld')return null;const isW=g[1]==='#ffffff'; if(isW)return null; if(g[4]==='15')return bad?'#a9b0ac':(t>5.7?'#F0490F':null); if(g[4]==='2')return t>8.1?'#17452F':null; return null}}); }
  $('map').style.visibility=(bOn||cOn||eOn)?'visible':'hidden'; $('map').style.opacity=cOn&&!eOn&&t<20?sm(P(t,10.08,.5)):1; document.body.style.background=t<4.6||t>=38.2?'#FFB81C':t<9.9?'#dfe9da':t<18.7||t>=34?'#17452F':'#dfe9da';
  // ช่วงซ้อนตอนเปลี่ยน C->E : วงในของสีส้มเผยแผนที่
  sceneB(t,m); sceneCD(t); wipes(t);
  if(t>=18.7&&t<19.0) show($('CD'),false);
  await sceneE(t,m); await sceneF(t); sceneA(t); metro(t);
  // เข้าฉาก B: ป้ายพุ่งจนเต็มจอแล้วเปิดเป็นแผนที่
  const A=$('A'); if(t>=4.6&&t<5.3){const r=inOut(P(t,4.7,.55))*1500;A.style.maskImage=A.style.webkitMaskImage=`radial-gradient(circle at 38% 40%,transparent ${r}px,#000 ${r+2}px)`} else if(t>=37.2&&t<38){const p=lerp(1300,-200,inOut(P(t,37.2,.5)));A.style.maskImage=A.style.webkitMaskImage='none';A.style.clipPath=`polygon(0 ${p+120}px,1920px ${p-120}px,1920px 1400px,0 1400px)`} else {A.style.maskImage=A.style.webkitMaskImage='none';A.style.clipPath='none'}
};
