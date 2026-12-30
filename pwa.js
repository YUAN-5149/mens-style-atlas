"use strict";
(()=>{
  const install=document.getElementById("pwa-install");
  const update=document.getElementById("pwa-update");
  const retry=document.getElementById("pwa-retry");
  const status=document.getElementById("pwa-status");
  const dialog=document.getElementById("pwa-dialog");
  const steps=document.getElementById("pwa-install-steps");
  const standalone=window.matchMedia("(display-mode: standalone)");
  let installPrompt=null,registration=null,requestedUpdate=false,checkGeneration=0,offlineReady=false,problem=false,installedInSession=false;
  const appMode=()=>standalone.matches||navigator.standalone===true;
  const serviceWorkerSupported="serviceWorker" in navigator&&window.isSecureContext;
  function refresh(){
    install.hidden=appMode()||installedInSession;
    update.hidden=!registration?.waiting;
    retry.hidden=!serviceWorkerSupported||!problem||!navigator.onLine||!update.hidden;
    if(!navigator.onLine)status.textContent=offlineReady?"目前離線・圖鑑可使用":"目前離線・尚未完成離線準備";
    else if(!update.hidden)status.textContent="新版已備妥，可選擇更新";
    else if(offlineReady)status.textContent="圖鑑已可離線瀏覽";
    else if(!serviceWorkerSupported)status.textContent="此瀏覽器不支援完整離線功能";
    else if(problem)status.textContent="離線準備未完成，請重試";
    else status.textContent="正在準備離線圖鑑…";
  }
  function showInstructions(){
    const ua=navigator.userAgent||"";
    const ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
    let guide;
    if(ios)guide=["使用 Safari 開啟此網站。","點選「分享」按鈕（方框向上箭頭）。","選擇「加入主畫面」，確認開啟網頁 App（如有此選項），再點「新增」。"];
    else if(/Android/i.test(ua))guide=["使用 Chrome 開啟此網站，等待離線準備完成。","點選右上角 ⋮ 選單。","選擇「安裝應用程式」或「加入主畫面」，再確認安裝。"];
    else guide=["使用支援 PWA 的 Chrome 或 Edge 開啟網站。","從網址列的安裝圖示或瀏覽器選單找到「安裝應用程式」。","確認後，即可從桌面或應用程式列表開啟。"];
    steps.replaceChildren(...guide.map(text=>{const li=document.createElement("li");li.textContent=text;return li;}));
    if(!dialog.open)dialog.showModal();
  }
  window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installPrompt=event;refresh();});
  window.addEventListener("appinstalled",()=>{installPrompt=null;installedInSession=true;refresh();});
  const modeChanged=()=>refresh();
  if(standalone.addEventListener)standalone.addEventListener("change",modeChanged);
  else if(standalone.addListener)standalone.addListener(modeChanged);
  install.addEventListener("click",async()=>{
    if(!installPrompt){showInstructions();return;}
    const prompt=installPrompt;
    installPrompt=null;
    install.disabled=true;
    try{await prompt.prompt();const result=await prompt.userChoice;if(result.outcome==="accepted")install.hidden=true;}
    catch{showInstructions();}
    finally{install.disabled=false;}
  });
  document.getElementById("pwa-done").addEventListener("click",()=>dialog.close());

  async function verifyCache(){
    if(!serviceWorkerSupported||!navigator.serviceWorker.controller)return;
    const generation=++checkGeneration;
    const controller=navigator.serviceWorker.controller;
    try{
      const result=await new Promise(resolve=>{
        const channel=new MessageChannel();
        const finish=value=>{clearTimeout(timer);channel.port1.close();resolve(value);};
        const timer=setTimeout(()=>finish(null),3000);
        channel.port1.onmessage=event=>finish(event.data);
        try{controller.postMessage({type:"ATLAS_STATUS"},[channel.port2]);}catch{finish(null);}
      });
      if(generation!==checkGeneration)return;
      offlineReady=Boolean(result?.complete);
      // A previous worker may not support status messages, while its update is still installing.
      problem=Boolean(result&&!result.complete);
    }finally{if(generation===checkGeneration)refresh();}
  }
  function watch(worker){
    if(!worker)return;
    worker.addEventListener("statechange",()=>{
      if(worker.state==="installed")refresh();
      if(worker.state==="redundant"&&!registration?.waiting&&!offlineReady){problem=true;refresh();}
      if(worker.state==="activated")void verifyCache();
    });
  }
  async function prepare(){
    if(!serviceWorkerSupported){refresh();return;}
    retry.disabled=true;
    problem=false;refresh();
    try{
      await verifyCache();
      if(!registration){
        registration=navigator.onLine?await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}):await navigator.serviceWorker.getRegistration("./");
        if(!registration)return;
        registration.addEventListener("updatefound",()=>watch(registration.installing));
        watch(registration.installing);
      }else{
        // If storage was evicted, re-fetch the same built-in files by asking the active worker.
        const active=registration.active;
        if(active&&navigator.serviceWorker.controller===active&&!offlineReady){
          await repairCache(active);
        }
        if(navigator.onLine)await registration.update();
      }
      await verifyCache();
      refresh();
    }catch{await verifyCache();problem=!offlineReady;refresh();}
    finally{retry.disabled=false;}
  }
  function repairCache(worker){
    return new Promise(resolve=>{
      const channel=new MessageChannel();
      const done=()=>{clearTimeout(timer);channel.port1.close();resolve();};
      const timer=setTimeout(done,60000);
      channel.port1.onmessage=done;
      try{worker.postMessage({type:"ATLAS_REPAIR"},[channel.port2]);}catch{done();}
    });
  }
  update.addEventListener("click",()=>{
    if(!registration?.waiting)return;
    requestedUpdate=true;
    update.disabled=true;
    registration.waiting.postMessage({type:"ATLAS_ACTIVATE"});
  });
  retry.addEventListener("click",()=>void prepare());
  window.addEventListener("online",()=>{refresh();void verifyCache();if(!registration)void prepare();else void registration.update().catch(()=>{});});
  window.addEventListener("offline",refresh);
  if(serviceWorkerSupported){
    navigator.serviceWorker.addEventListener("controllerchange",()=>{
      if(requestedUpdate){location.reload();return;}
      void verifyCache();
    });
    if(document.readyState==="complete")void prepare();
    else window.addEventListener("load",()=>void prepare(),{once:true});
  }
  refresh();
})();
