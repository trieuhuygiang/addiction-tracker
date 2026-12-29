// The build inserts config. Only public files in the immutable allow-list are cached.
const namespace='luu-tinh-offline-';
const name=namespace+config.version;
const paths=new Set(config.list);
const base='/offline/';
async function report(done,error=false) {
  const pages=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for (const page of pages) if (new URL(page.url).pathname.startsWith(base))
    page.postMessage({type:'journey-pack',done,total:paths.size,error});
}
async function prepare() {
  const cache=await caches.open(name);
  const existing=new Set((await cache.keys()).map(r=>new URL(r.url).pathname));
  const queue=config.list.filter(url=>!existing.has(url));
  let done=config.list.length-queue.length;
  await report(done);
  async function download() {
    while(queue.length) {
      const url=queue.pop();
      const res=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error'});
      if (!res.ok || (url!==base+'index.html' && res.headers.get('content-type')?.includes('text/html')))
        throw Error('Missing public asset: '+url);
      await cache.put(url,res);
      if (++done%15===0) await report(done);
    }
  }
  try {
    await Promise.all(Array.from({length:6},download));
    await report(done);
    await self.skipWaiting();
  } catch(error) {
    queue.length=0;
    await report(done,true);
    throw error;
  }
}
self.addEventListener('install',event=>event.waitUntil(prepare()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim();
  for (const key of await caches.keys())
    if (key.startsWith(namespace) && key!==name) await caches.delete(key);
})()));
self.addEventListener('message',event=>{
  if(event.data==='check') event.waitUntil((async()=>{
    const cache=await caches.open(name);
    const urls=new Set((await cache.keys()).map(r=>new URL(r.url).pathname));
    const count=config.list.filter(url=>urls.has(url)).length;
    await report(count,count!==paths.size);
  })());
  if(event.data==='repair') event.waitUntil(prepare());
});
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url);
  if (req.method!=='GET'||url.origin!==self.location.origin) return;
  const key=url.pathname===base?base+'index.html':url.pathname;
  if(!paths.has(key)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(name);
    const cached=await cache.match(key);
    if(cached) return cached;
    const response=await fetch(key,{credentials:'omit',redirect:'error'});
    if(response.ok) await cache.put(key,response.clone());
    return response;
  })());
});
