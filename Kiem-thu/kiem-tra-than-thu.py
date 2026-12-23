"""Optional browser regression check. Requires Playwright for Python and Chromium.
Serve only the static site on a temporary loopback port. The server holds back
the second half of each image after its dimensions become available.
"""
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
import threading, time,sys
import os
project=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(project/'src'/'public'),**kw)
 def log_message(self,*a):pass
 def copyfile(self,src,dst):
  if '/beast' in self.path:
   dst.write(src.read(16384));dst.flush();time.sleep(.16)
  super().copyfile(src,dst)
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':740,'height':360})
 page.on('console',lambda m:print(m.text[:230]) if 'GPU stall' not in m.text else None)
 page.goto('http://127.0.0.1:%d/return/'%server.server_port)
 page.on('pageerror',lambda e:print('Unexpected error',e))
 result=page.evaluate('''async ()=>{
 const {spirit,texture}=await import('/return/spirit.js?v=9.3.0');
 const gl=WebGLRenderingContext.prototype,up=gl.texImage2D,draw=gl.drawElements;
 let early=0,errors=0,frames=0,uploads=0;
 gl.texImage2D=function(...args){if(!args[5]?.complete)early++;uploads++;return up.apply(this,args)};
 gl.drawElements=function(...args){frames++;return draw.apply(this,args)};
 const cvs=document.createElement('canvas');cvs.width=360;cvs.height=360;
 const ctx=cvs.getContext('2d',{willReadFrequently:true});
 function paint(i,f,t){ctx.clearRect(0,0,360,360);spirit(ctx,i,f,180,180,265,t)}
 function metrics(){
 const bytes=ctx.getImageData(0,0,360,360).data;let black=0,lit=0,change=0;
 for(let j=0;j<bytes.length;j+=4)if(bytes[j+3]>155){
  const col=bytes[j]+bytes[j+1]+bytes[j+2];
  if(col<30)black++;if(col>120)lit++;
  change=(change+(j%691)*col)>>>0;
 }return {black,lit,change};
 }
 let minLit=Infinity,maxBlack=0,checked=0;
 for(const i of [8,1,0,2,3,4,5,6,7,9,10,11,12,13,14,15])for(let f=0;f<3;f++){
  const id='beast'+i+'-'+f;
  const start=performance.now();
  while(!texture(id)){
   if(performance.now()-start>4500)throw Error('load timed out '+id);
   paint(i,f,.2);await new Promise(r=>setTimeout(r,12));
  }
  let prev;
  for (const at of [0,.65,1.34,1.76,2.21,2.65,3.23,4.07,5.45,7.8,9.525,14.168]) {
   const before=frames;
   paint(i,f,at);
   const {lit,black,change}=metrics();
   if(lit<1400 || black>lit*.21 || change===prev || before===frames)throw Error(JSON.stringify({i,f,at,lit,black,prev,change,before,frames}));
   minLit=Math.min(minLit,lit);maxBlack=Math.max(maxBlack,black);
   checked++;prev=change;
  }
 }
 return {early,uploads,frames,checked,minLit,maxBlack}
 }''')
 print('Progressive network · 48 appearances:',result)
 assert result['early']==0 and result['uploads']==48 and result['checked']==576
 b.close()
server.shutdown()
