// Graba un short vertical (1080×1920, 30 fps).  Uso: node capture.js <carpeta_trabajo>
const {chromium}=require('playwright');const {spawn}=require('child_process');const W=process.argv[2],FPS=30;
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
  const err=[];p.on('pageerror',e=>err.push(e.message));
  await p.goto('file://'+W+'/render.html');await p.evaluate(()=>document.fonts.ready);
  const N=Math.ceil(await p.evaluate(()=>TL.total)*FPS);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-i',W+'/mezcla.wav','-c:v','libx264','-preset','medium','-tune','animation','-crf','20','-pix_fmt','yuv420p','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',W+'/short.mp4'],{stdio:['pipe','inherit','inherit']});
  for(let f=0;f<N;f++){await p.evaluate(t=>render(t),f/FPS);const b=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r))}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await br.close();console.log(W.split('/').pop(),N,'cuadros',err.length?err:'sin errores');
})();
