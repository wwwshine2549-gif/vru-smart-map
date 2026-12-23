// node render.js <i> <n> : เรนเดอร์ช่วงที่ i จาก n · 4 เฟรมย่อยต่อเฟรม (ชัตเตอร์ 180°)
const S=require('./still.js'); const {spawn}=require('child_process'); const i=+process.argv[2],n=+process.argv[3],F=1380,SUB=4;
(async()=>{ const {b,p}=await S.page(); const a=Math.floor(F*i/n),z=Math.floor(F*(i+1)/n);
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',String(30*SUB),'-i','-','-vf',`tmix=frames=${SUB},select='eq(mod(n\\,${SUB})\\,${SUB-1})',setpts=N/30/TB,format=yuv420p`,'-r','30','-c:v','libx264','-preset','veryfast','-crf','12','-threads','1',`mg2/seg${i}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let f=a;f<z;f++){ for(let k=0;k<SUB;k++){ await p.evaluate(t=>seek(t),f/30+k/(60*SUB)); const u=await p.screenshot({type:'jpeg',quality:94}); if(!ff.stdin.write(u)) await new Promise(r=>ff.stdin.once('drain',r)); } if(f%60===0) console.log(i,f-a,'/',z-a); }
 ff.stdin.end(); await new Promise(r=>ff.on('close',r)); console.log('done',i); await b.close(); })().catch(e=>{console.log('FAIL',i,String(e).slice(0,400));process.exit(1)});
