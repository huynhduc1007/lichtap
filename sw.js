/* Sổ Tập service worker: mở được khi mất mạng ở phòng tập.
   Trang chính: mạng trước, lỗi mạng thì dùng bản đã lưu (luôn lấy bản mới nhất khi có mạng).
   Ảnh: lưu đệm trước, để ở kho riêng nên lên bản app mới không phải tải lại. Trang chính tự tải sẵn hình cơ vào kho này.
   Đổi nội dung một ảnh thì đổi tên file, hoặc tăng IMG ở đây và IMG_CACHE trong index.html.
   Chỉ đọc đúng kho của bản đang chạy, để lúc mất mạng không lấy nhầm trang của bản cũ.
   Dữ liệu người dùng vẫn ở localStorage, không đi qua đây. */
const C='sotap-v5', IMG='sotap-img-2';
const CORE=['./','index.html','stage3d.js','manifest.webmanifest','img/icon-2027-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==IMG).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url); if(u.origin!==location.origin) return;
  if(r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res;}).catch(()=>caches.open(C).then(c=>c.match(r).then(m=>m||c.match('index.html')))));
    return;
  }
  const store=/\/img\/(?!icon-).+\.(webp|jpg|png|gz)$/.test(u.pathname)?IMG:C;
  e.respondWith(caches.open(store).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res;}))));
});
