"""Genera la voz de cada escena y work/<id>.json con los tiempos de cada palabra."""
import asyncio, json, os, re, subprocess, sys, ssl, unicodedata
import edge_tts, edge_tts.communicate as ec
if os.environ.get("SSL_CERT_FILE"):
    ec.SSL_CTX = ssl.create_default_context(cafile=os.environ["SSL_CERT_FILE"])
V = {'n':('es-MX-JorgeNeural','+14%','+0Hz'),'nilo':('es-US-PalomaNeural','+8%','+28Hz'),'vera':('es-MX-DaliaNeural','+8%','+22Hz'),
 'tito':('es-US-PalomaNeural','+0%','+45Hz'),'anselmo':('es-CO-GonzaloNeural','+8%','-8Hz'),'pura':('es-PE-CamilaNeural','-4%','-22Hz'),'raro':('es-MX-JorgeNeural','-14%','-38Hz')}
norm=lambda s:re.sub(r'\W','',unicodedata.normalize('NFD',s.lower()))
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
async def one(st,i,c,sem):
    f=f"work/{st['id']}_{i:02d}"
    async with sem:
        for k in range(5):
            try:
                v,r,p=V[c['v']]; b=[]; au=b''
                async for ch in edge_tts.Communicate(c['s'],v,rate=r,pitch=p,boundary='WordBoundary').stream():
                    if ch['type']=='audio': au+=ch['data']
                    elif ch['type']=='WordBoundary': b.append([ch['offset']/1e7,ch['duration']/1e7,ch['text']])
                break
            except Exception as e:
                print('retry',f,type(e).__name__); await asyncio.sleep(2+3*k)
        else: raise SystemExit('TTS falló '+f)
    open(f+'.mp3','wb').write(au)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.mp3','-ar','44100','-ac','1',f+'.wav'],check=True)
    toks=[t for t in c['s'].split() if norm(t)]
    if len(toks)==len(b): b=[[o,d,t] for (o,d,_),t in zip(b,toks)]
    else: print('desalineado',f,len(toks),len(b))
    return b, (b[-1][0]+b[-1][1] if b else dur(f+'.wav'))
async def main():
    os.makedirs('work',exist_ok=True)
    S=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./stories.js')))"]))
    want=sys.argv[1:]; sem=asyncio.Semaphore(3)
    for st in S:
        if want and st['id'] not in want: continue
        R=await asyncio.gather(*[one(st,i,c,sem) for i,c in enumerate(st['scenes'])])
        t=0; T=[]
        for i,(w,e) in enumerate(R):
            lead=.12; d=round((lead+e+(.9 if i==len(R)-1 else .28))*30)/30
            T.append(dict(start=round(t,4),dur=round(d,4),lead=lead,words=w)); t+=d
        json.dump(dict(total=t,scenes=T),open(f"work/{st['id']}.json",'w'),ensure_ascii=False)
        print(st['id'],round(t,1),'s',flush=True)
asyncio.run(main())
