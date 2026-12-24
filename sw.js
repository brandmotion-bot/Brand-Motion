const C='bm-v1',V='brand_motion_final.mp4';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html',V])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('bm-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
async function video(req){
  const hit=await caches.match(V);
  if(!hit)return fetch(req);
  const range=req.headers.get('range');
  if(!range)return hit;
  const blob=await hit.blob();
  const [,a,b]=/bytes=(\d*)-(\d*)/.exec(range);
  const start=a?+a:blob.size-+b;
  const end=a&&b?Math.min(+b,blob.size-1):blob.size-1;
  return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':`bytes ${start}-${end}/${blob.size}`,'Content-Length':end-start+1,'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.endsWith(V))return e.respondWith(video(e.request));
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
});
