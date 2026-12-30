"use strict";
const cacheName="style-atlas-v9";
const resources=["./studio.css?v=8","./studio.js?v=8","./assets/icons/icon-192.png","./assets/icons/icon-512.png","./","./index.html","./style.css?v=9","./data.js?v=4","./storage.js?v=5","./app.js?v=9","./manifest.webmanifest","./favicon.svg","./assets/workwear.png","./assets/knit.webp","./assets/denim.webp","./assets/hoodie.webp","./assets/portraits/knit-3.webp?v=3","./assets/portraits/hoodie-0.webp?v=3","./assets/portraits/denim-2.webp?v=3","./assets/portraits/hoodie-1.webp?v=3","./assets/portraits/hoodie-3.webp?v=3","./assets/portraits/denim-1.webp?v=3","./assets/portraits/knit-4.webp?v=3","./assets/portraits/denim-3.webp?v=3","./assets/portraits/knit-2.webp?v=3","./assets/portraits/knit-0.webp?v=3","./assets/portraits/workwear-1.webp?v=3","./assets/portraits/hoodie-2.webp?v=3","./assets/portraits/workwear-4.webp?v=3","./assets/portraits/workwear-3.webp?v=3","./assets/portraits/hoodie-4.webp?v=3","./assets/portraits/denim-4.webp?v=3","./assets/portraits/knit-1.webp?v=3","./assets/portraits/workwear-2.webp?v=3","./assets/portraits/denim-0.webp?v=3","./assets/portraits/workwear-0.webp?v=3","./assets/details/workwear-4-1.webp","./assets/details/knit-1-2.webp","./assets/details/workwear-2-0.webp","./assets/details/denim-4-0.webp","./assets/details/knit-0-0.webp","./assets/details/knit-3-3.webp","./assets/details/hoodie-2-0.webp","./assets/details/hoodie-0-1.webp","./assets/details/denim-1-0.webp","./assets/details/workwear-3-0.webp","./assets/details/knit-0-1.webp","./assets/details/knit-2-2.webp","./assets/details/denim-1-3.webp","./assets/details/knit-1-0.webp","./assets/details/knit-4-1.webp","./assets/details/workwear-0-0.webp","./assets/details/workwear-1-2.webp","./assets/details/hoodie-2-3.webp","./assets/details/denim-3-2.webp","./assets/details/knit-2-3.webp","./assets/details/knit-2-0.webp","./assets/details/hoodie-3-0.webp","./assets/details/denim-4-1.webp","./assets/details/knit-1-1.webp","./assets/details/hoodie-1-2.webp","./assets/details/knit-1-3.webp","./assets/details/workwear-0-2.webp","./assets/details/hoodie-0-2.webp","./assets/details/workwear-4-3.webp","./assets/details/hoodie-1-0.webp","./assets/details/denim-1-1.webp","./assets/details/knit-2-1.webp","./assets/details/workwear-2-3.webp","./assets/details/hoodie-1-1.webp","./assets/details/hoodie-4-2.webp","./assets/details/knit-0-2.webp","./assets/details/knit-3-2.webp","./assets/details/hoodie-3-2.webp","./assets/details/knit-4-2.webp","./assets/details/hoodie-4-3.webp","./assets/details/workwear-3-2.webp","./assets/details/hoodie-0-0.webp","./assets/details/hoodie-4-1.webp","./assets/details/denim-0-1.webp","./assets/details/workwear-4-0.webp","./assets/details/hoodie-4-0.webp","./assets/details/denim-0-2.webp","./assets/details/workwear-4-2.webp","./assets/details/denim-0-0.webp","./assets/details/workwear-0-3.webp","./assets/details/workwear-2-2.webp","./assets/details/denim-3-0.webp","./assets/details/workwear-1-1.webp","./assets/details/hoodie-2-1.webp","./assets/details/workwear-3-3.webp","./assets/details/denim-2-0.webp","./assets/details/knit-4-0.webp","./assets/details/workwear-3-1.webp","./assets/details/hoodie-3-1.webp","./assets/details/workwear-2-1.webp","./assets/details/hoodie-1-3.webp","./assets/details/knit-3-1.webp","./assets/details/workwear-0-1.webp","./assets/details/knit-3-0.webp","./assets/details/denim-3-1.webp","./assets/details/denim-2-1.webp","./assets/details/workwear-1-0.webp","./assets/details/knit-0-3.webp","./assets/details/workwear-1-3.webp","./assets/details/denim-1-2.webp","./assets/details/denim-2-2.webp","./assets/details/denim-4-2.webp","./assets/details/hoodie-2-2.webp","./assets/summer.webp","./assets/portraits/summer-0.webp?v=3","./assets/portraits/summer-1.webp?v=3","./assets/portraits/summer-2.webp?v=3","./assets/portraits/summer-3.webp?v=3","./assets/details/summer-0-0.webp","./assets/details/summer-0-1.webp","./assets/details/summer-0-2.webp","./assets/details/summer-1-0.webp","./assets/details/summer-1-1.webp","./assets/details/summer-1-2.webp","./assets/details/summer-2-0.webp","./assets/details/summer-2-1.webp","./assets/details/summer-2-2.webp","./assets/details/summer-3-0.webp","./assets/details/summer-3-1.webp","./assets/details/summer-3-2.webp","./assets/cityboy.webp","./assets/portraits/cityboy-0.webp?v=3","./assets/portraits/cityboy-1.webp?v=3","./assets/portraits/cityboy-2.webp?v=3","./assets/portraits/cityboy-3.webp?v=3","./assets/details/cityboy-0-0.webp","./assets/details/cityboy-0-1.webp","./assets/details/cityboy-0-2.webp","./assets/details/cityboy-0-3.webp","./assets/details/cityboy-1-0.webp","./assets/details/cityboy-1-1.webp","./assets/details/cityboy-1-2.webp","./assets/details/cityboy-1-3.webp","./assets/details/cityboy-2-0.webp","./assets/details/cityboy-2-1.webp","./assets/details/cityboy-2-2.webp","./assets/details/cityboy-2-3.webp","./assets/details/cityboy-3-0.webp","./assets/details/cityboy-3-1.webp","./assets/details/cityboy-3-2.webp","./assets/details/cityboy-3-3.webp","./assets/tailored.webp","./assets/portraits/tailored-0.webp?v=3","./assets/portraits/tailored-1.webp?v=3","./assets/portraits/tailored-2.webp?v=3","./assets/portraits/tailored-3.webp?v=3","./assets/details/tailored-0-0.webp","./assets/details/tailored-0-1.webp","./assets/details/tailored-0-2.webp","./assets/details/tailored-0-3.webp","./assets/details/tailored-1-0.webp","./assets/details/tailored-1-1.webp","./assets/details/tailored-1-2.webp","./assets/details/tailored-1-3.webp","./assets/details/tailored-2-0.webp","./assets/details/tailored-2-1.webp","./assets/details/tailored-2-2.webp","./assets/details/tailored-2-3.webp","./assets/details/tailored-3-0.webp","./assets/details/tailored-3-1.webp","./assets/details/tailored-3-2.webp","./assets/details/tailored-3-3.webp","./assets/silver.webp","./assets/portraits/silver-0.webp?v=3","./assets/portraits/silver-1.webp?v=3","./assets/portraits/silver-2.webp?v=3","./assets/portraits/silver-3.webp?v=3","./assets/details/silver-0-0.webp","./assets/details/silver-0-1.webp","./assets/details/silver-0-2.webp","./assets/details/silver-0-3.webp","./assets/details/silver-1-0.webp","./assets/details/silver-1-1.webp","./assets/details/silver-1-2.webp","./assets/details/silver-1-3.webp","./assets/details/silver-2-0.webp","./assets/details/silver-2-1.webp","./assets/details/silver-2-2.webp","./assets/details/silver-2-3.webp","./assets/details/silver-3-0.webp","./assets/details/silver-3-1.webp","./assets/details/silver-3-2.webp","./assets/details/silver-3-3.webp","./pwa.js?v=1"];
const scope=new URL(self.registration.scope);
const urls=resources.map(path=>new URL(path,scope).href);
const scopeIndex=new URL("index.html",scope);

self.addEventListener("install",event=>{
  // The update is not offered until all built-in looks and their images are available offline.
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:"reload"})))));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("style-atlas-")&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("message",event=>{
  if(event.data?.type==="ATLAS_ACTIVATE"){event.waitUntil(self.skipWaiting());return;}
  if(event.data?.type==="ATLAS_REPAIR"&&event.ports[0]){
    event.waitUntil(caches.open(cacheName).then(async cache=>{
      const have=new Set((await cache.keys()).map(request=>request.url));
      const missing=urls.filter(url=>!have.has(url));
      if(missing.length)await cache.addAll(missing.map(url=>new Request(url,{cache:"reload"})));
      event.ports[0].postMessage({complete:true});
    }).catch(()=>event.ports[0].postMessage({complete:false})));
    return;
  }
  if(event.data?.type!=="ATLAS_STATUS"||!event.ports[0])return;
  event.waitUntil(caches.open(cacheName).then(cache=>cache.keys()).then(keys=>{
    const cached=new Set(keys.map(request=>request.url));
    event.ports[0].postMessage({version:cacheName,complete:urls.every(url=>cached.has(url))});
  }).catch(()=>event.ports[0].postMessage({version:cacheName,complete:false})));
});
self.addEventListener("fetch",event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=="GET"||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  // Use one version of the app shell, even as a new deployment is downloading.
  // Direct image links remain images, not HTML, when viewed offline.
  const shell=request.mode==="navigate"&&(url.pathname===scope.pathname||url.pathname===scopeIndex.pathname);
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const key=shell?scopeIndex.href:request;
    const cached=await cache.match(key);
    if(cached)return cached;
    const response=await fetch(request);
    // Repair an evicted built-in asset on a successful network request.
    const assetKey=shell?scopeIndex.href:request.url;
    if(response.ok&&urls.includes(assetKey))await cache.put(assetKey,response.clone()).catch(()=>{});
    return response;
  })());
});
