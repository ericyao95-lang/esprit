/* En ligne : toujours la version récente. Hors ligne ou réseau lent : la copie en cache. */
var CACHE='esprit-cognition-1';
var FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-180.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES.map(function(f){return new Request(f,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k.indexOf('esprit-')===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  var font=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!font))return;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(e.request,{ignoreSearch:!font}).then(function(hit){
      var net=fetch(font?e.request:new Request(e.request.url,{cache:'no-cache'})).then(function(r){
        if(r.ok||r.type==='opaque')c.put(e.request,r.clone());
        return r;
      });
      if(!hit)return net;
      e.waitUntil(net.catch(function(){}));
      if(font)return hit;
      var lent=new Promise(function(ok){setTimeout(function(){ok(hit);},4000);});
      return Promise.race([net.then(function(r){return r.ok?r:hit;},function(){return hit;}),lent]);
    });
  }));
});
