const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.join(__dirname,'..');
const read = file => fs.readFileSync(file,'utf8');
const publicDir = path.join(root,'public');
const client = path.join(__dirname,'client');
const prefix = '/offline/';
const pages = ['dashboard','calendar','summary','entries','history','books','ranks','mountain','valley'];
const partials = ['digits','footer','header','kilns','language','list','metrics','timer','world-colors','world-picker'];

// Precompile the three EJS tag types used by the trusted project templates.
// Notes, form fields and imported data are always runtime values, never source.
function template(file) {
  let code = 'function(ctx,include,escape){let out="";with(ctx){\n';
  let i = 0;
  const source = read(file);
  for (const match of source.matchAll(/<%([=-]?)([\s\S]*?)%>/g)) {
    code += 'out+=' + JSON.stringify(source.slice(i, match.index)) + ';\n';
    const [,type,body] = match;
    code += type === '=' ? 'out+=escape(' + body + ');\n'
      : type === '-' ? 'out+=(' + body + ');\n' : body + '\n';
    i = match.index + match[0].length;
  }
  return code+'return out+'+JSON.stringify(source.slice(i))+';}}';
}
function bundle() {
  // The browser has access only to pure logic and public artwork catalogues.
  const files = ['offline/model','utils/dateUtils','utils/progressMath','utils/rewards',
    'sect/gallery','sect/texts','sect/choices','config/brand','landscapes','themes','i18n',
    'ranks.json','living.json','en.json','frames.json','kilns.json','legendary.json','digit-fonts.json'];
  const modules = files.map(id => {
    const json = id.endsWith('.json');
    const source = read(path.join(root, json?id:id+'.js'));
    const body = json ? 'module.exports='+source : source.replace(/require\('([^']+)'\)/g,(_,request)=>{
      const dep = path.posix.join(path.posix.dirname(id),request);
      if (!files.includes(dep)) throw Error('Not a browser module: '+dep);
      return 'load('+JSON.stringify(dep)+')';
    });
    return JSON.stringify(id)+':function(module,load){\n'+body+'\n}';
  });
  const views = [...pages,...partials.map(name=>'partials/'+name)].map(id=>
    JSON.stringify(id)+':'+template(path.join(root,'views',id+'.ejs')));
  return 'window.journeyApp = (function(){\nconst modules={'+modules.join(',\n')+
    '},views={'+views.join(',\n')+'};\n'+read(path.join(__dirname,'render.js'))+'\n})();';
}
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.webmanifest':'application/manifest+json','.css':'text/css','.svg':'image/svg+xml',
  '.webp':'image/webp','.png':'image/png','.bin':'application/octet-stream',
  '.woff2':'font/woff2','.json':'application/json'};

function build() {
  const assets = new Map(), generated = new Map();
  for (const f of fs.readdirSync(publicDir,{recursive:true})) {
    if (types[path.extname(f)]) assets.set('/'+f.replaceAll('\\','/'),path.join(publicDir,f));
  }
  for (const f of fs.readdirSync(client)) assets.set(prefix+f,path.join(client,f));
  for (const [,url,font] of read(path.join(publicDir,'css/style.css')).matchAll(/url\((\/fonts\/([^/]+)\/[^)]+\.woff2)\)/g)) {
    const file = path.join(root,'../node_modules/@fontsource',font,'files',path.basename(url));
    if (fs.existsSync(file)) assets.set(url,file);
  }
  generated.set(prefix+'app.js',bundle());
  const list = [...assets.keys(),...generated.keys()].sort();
  const hash = crypto.createHash('sha256');
  const worker = read(path.join(__dirname,'worker.js'));
  hash.update(worker);
  let bytes=0;
  for(const url of list) {
    const content = generated.has(url)?Buffer.from(generated.get(url)):fs.readFileSync(assets.get(url));
    hash.update(url).update(content);
    bytes+=content.length;
  }
  const config = {version:hash.digest('hex').slice(0,16),list,bytes};
  generated.set(prefix+'sw.js','const config='+JSON.stringify(config)+';\n'+worker);
  return {assets,generated,config};
}
let current;
function serve(req,res,next,standalone) {
  const url = req.url.split('?')[0];
  if (url==='' || (standalone && (url==='/' || url==='/offline'))) {
    res.writeHead(302,{Location:prefix}); res.end();return;
  }
  const key = (standalone?'':'/offline')+url;
  const id = key===prefix?prefix+'index.html':key;
  const {assets,generated}=current??=build();
  const file = assets.get(id), data = generated.get(id);
  if ((!file && !data) || !['GET','HEAD'].includes(req.method)) {
    res.writeHead(404);res.end();return;
  }
  res.setHeader('Content-Type',types[path.extname(id)]);
  res.setHeader('Cache-Control','no-cache');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Content-Type-Options','nosniff');
  if (req.method==='HEAD') res.end();
  else if(file) fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  else res.end(data);
}
function middleware(req,res,next) {
  if (req.originalUrl.split('?')[0] === '/offline') return res.redirect(prefix);
  serve(req,res,next,false);
}
module.exports={middleware,build};
if (require.main===module) {
  current=build();
  if (process.argv.includes('--build')) {
    const out=path.join(root,'../dist/mobile');
    for (const [url,file] of [...current.assets,...current.generated]) {
      const dest=path.join(out,url);
      fs.mkdirSync(path.dirname(dest),{recursive:true});
      if (current.assets.has(url)) fs.copyFileSync(file,dest);
      else fs.writeFileSync(dest,file);
    }
    fs.writeFileSync(path.join(out,'index.html'),'<meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/offline/">');
    console.log(out);
  } else {
    const port=Number(process.env.OFFLINE_PORT||4173);
    require('node:http').createServer((req,res)=>serve(req,res,null,true))
      .listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+prefix));
  }
}
