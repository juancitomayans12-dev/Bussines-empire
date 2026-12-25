// node render.js <id> [--from n --to n --out f]  -> video mudo;  node render.js --stills <id> -> hoja de una imagen por escena
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{chromium}=require('playwright');
const FPS=30,ar=process.argv.slice(2),opt=(k,d)=>{const i=ar.indexOf('--'+k);return i<0?d:ar[i+1]};
const MIME={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'};
(async()=>{
 const sv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(__dirname)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');
 await new Promise(r=>sv.on('listening',r));
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const st=ar[0]==='--stills',id=st?ar[1]:ar[0],p=await b.newPage();let bad=0;p.on('pageerror',e=>{bad=1;console.error('ERR',e.message)});p.on('console',m=>m.type()==='error'&&console.error(m.text()));
 await p.goto(`http://127.0.0.1:${sv.address().port}/page.html?gw=${st?360:opt('gw',720)}`);await p.waitForFunction('window.ready',null,{timeout:20000});
 const tl=JSON.parse(fs.readFileSync(`work/${id}.json`));await p.evaluate(([i,t])=>window.load(i,t),[id,tl]);
 const get=async t=>Buffer.from((await p.evaluate(t=>window.frame(t),t)).split(',')[1],'base64');
 if(st){fs.mkdirSync(`work/st${id}`,{recursive:true});for(let i=0;i<tl.scenes.length;i++){const s=tl.scenes[i];fs.writeFileSync(`work/st${id}/${String(i).padStart(2,'0')}.jpg`,await get(s.start+s.dur*.62))}
  await new Promise(r=>spawn('ffmpeg',['-v','error','-y','-i',`work/st${id}/%02d.jpg`,'-vf','scale=270:-1,tile=8x2','-frames:v','1',`work/sheet${id}.jpg`],{stdio:'inherit'}).on('close',r))}
 else{const N=Math.round(tl.total*FPS),a=+opt('from',0),z=Math.min(N,+opt('to',N)),o=opt('out',`work/${id}.mp4`);
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-threads','1',o],{stdio:['pipe','inherit','inherit']});const t0=Date.now();
  for(let i=a;i<z;i++){if(!ff.stdin.write(await get(i/FPS)))await new Promise(r=>ff.stdin.once('drain',r))}
  ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code)bad=1;console.log(id,z-a,'cuadros',((Date.now()-t0)/(z-a)).toFixed(0),'ms/cuadro')}
 await b.close();sv.close();process.exit(bad)})();
