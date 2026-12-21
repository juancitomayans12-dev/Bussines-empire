// Graba los cuadros de render.html en paralelo y genera un MP4 por tramo.
// Uso: node capture.js <carpeta_trabajo> <workers>
const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const [,,W,NW='4']=process.argv;const FPS=30;
(async()=>{
  const total=+fs.readFileSync(W+'/timeline.js','utf8').match(/"total": ?([\d.]+)/)[1];
  const N=Math.ceil(total*FPS),n=+NW,per=Math.ceil(N/n);
  await Promise.all([...Array(n)].map(async(_,w)=>{
    const a=w*per,b=Math.min(N,a+per);
    const br=await chromium.launch();const p=await br.newPage({viewport:{width:960,height:540},deviceScaleFactor:2});
    await p.goto('file://'+W+'/render.html');await p.evaluate(()=>document.fonts.ready);
    const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-tune','animation','-crf','21','-pix_fmt','yuv420p',`${W}/seg${w}.mp4`],{stdio:['pipe','inherit','inherit']});
    for(let f=a;f<b;f++){
      await p.evaluate(t=>render(t),f/FPS);
      const buf=await p.screenshot({type:'jpeg',quality:92});
      if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
      if(f%300===0)fs.writeFileSync(`${W}/prog${w}.txt`,`${f-a}/${b-a}`);
    }
    ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.writeFileSync(`${W}/prog${w}.txt`,'done');await br.close();
  }));
  console.log('frames',N);
})();
