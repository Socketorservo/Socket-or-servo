var C="socketorservo-gh1";
var F=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(F.map(function(u){return c.add(u).catch(function(){})}))}));self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}));self.clients.claim()});
self.addEventListener("fetch",function(e){var u=new URL(e.request.url);var ok=u.origin===location.origin||u.hostname==="cdnjs.cloudflare.com";if(!ok||e.request.method!=="GET")return;
e.respondWith(fetch(e.request).then(function(r){var y=r.clone();if(r.ok)caches.open(C).then(function(c){c.put(e.request,y)});return r}).catch(function(){return caches.match(e.request)}))});
