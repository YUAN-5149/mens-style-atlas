"use strict";
// Full outfit recommendations. Legacy records are validated for backup only.
const Studio=(()=>{
 const el=id=>document.getElementById(id);
 const slotIds=["outer","top","inner","pants","shoes","accessory"];
 const itemTypes=[...new Set([...types,"外套","短靴","配件"])];
 const fitTypes=["未設定","合身","微寬鬆","直筒","寬鬆","其他"];
 const profileNames=["style","occasion","season","fit","size","color","source","height","shoulder","chest","waist"];
 function refImage(path){return typeof path==="string"&&/^assets\/details\/[a-z]+-\d+-\d+\.webp$/.test(path);}
 function validImage(path){return path===""||Storage.isImage(path)||refImage(path);}
 function measureValid(profile){const bounds={height:[100,230],shoulder:[25,80],chest:[45,180],waist:[40,180]};return Object.entries(bounds).every(([k,[min,max]])=>!profile[k]||(Number.isFinite(Number(profile[k]))&&Number(profile[k])>=min&&Number(profile[k])<=max));}
 function validateBackup(b){
   const str=(x,n)=>typeof x==="string"&&x.length<=n,arr=(x,n)=>Array.isArray(x)&&x.length<=n;
   const id=(x,p)=>str(x,120)&&new RegExp("^"+p+"-[a-zA-Z0-9-]+$").test(x);
   function validProduct(p,storeOnly=false){return p&&((p.source==="store"&&id(p.id,"product"))||(!storeOnly&&p.source==="ref"&&id(p.id,"ref")))&&str(p.name,p.source==="ref"?800:80)&&p.name.trim()&&str(p.sku,50)&&slotIds.includes(p.slot)&&arr(p.allows,6)&&p.allows.every(s=>slotIds.includes(s))&&itemTypes.includes(p.type)&&colors.includes(p.color)&&fitTypes.includes(p.fit)&&str(p.style,80)&&seasons.includes(p.season)&&str(p.brand,60)&&str(p.material,80)&&str(p.note,500)&&validImage(p.image)&&str(p.reference,120);}
   function validProfile(p){return p&&profileNames.every(k=>str(p[k],80))&&["all","ref","store"].includes(p.source)&&measureValid(p);}
   const goodPlan=p=>p&&id(p.id,"plan")&&str(p.title,80)&&p.title.trim()&&str(p.client,40)&&str(p.note,500)&&str(p.updated,40)&&!Number.isNaN(Date.parse(p.updated))&&str(p.reference,120)&&validProfile(p.profile)&&p.selection&&typeof p.selection==="object"&&!Array.isArray(p.selection)&&Object.entries(p.selection).length>0&&Object.entries(p.selection).every(([s,e])=>slotIds.includes(s)&&e&&validProduct(e.product));
   if(!arr(b.products,1000)||!b.products.every(p=>validProduct(p,true))||new Set(b.products.map(x=>x.id)).size!==b.products.length)throw Error("店內單品資料格式不正確。");
   if(!arr(b.plans,500)||!b.plans.every(goodPlan)||new Set(b.plans.map(x=>x.id)).size!==b.plans.length)throw Error("搭配方案資料格式不正確。");
   return true;
 }
 const filters=["style","occasion","season","color","fit"];
 let offset=0;
 function fitMatches(l,fit){
   const text=[l.note,...l.items].join(" ");
   if(fit==="寬鬆")return text.replace(/微寬鬆/g,"").includes("寬鬆");
   return text.includes(fit);
 }
 function rank(l,p){
   const checks=[
    [p.style,()=>l.style===p.style],
    [p.occasion,()=>l.occasions.includes(p.occasion)],
    [p.season,()=>seasonMatches(l,p.season)],
    [p.color,()=>colorMatches(l,p.color)],
    [p.fit,()=>fitMatches(l,p.fit)]
   ].filter(([v])=>Boolean(v));
   return {l,score:checks.filter(([,test])=>test()).length,total:checks.length};
 }
 function choose(looks,p,from=0){
   const latest=["americana","japan","silver","summer","cityboy","tailored"];
   const preferred=filters.some(k=>Boolean(p[k]))?looks:[...latest.map(b=>looks.find(l=>l.board===b&&l.col===0)).filter(Boolean),...looks.filter(l=>!(latest.includes(l.board)&&l.col===0))];
   const ranked=preferred.map(l=>rank(l,p)).sort((a,b)=>b.score-a.score);
   const exact=ranked.filter(x=>x.score===x.total);
   const pool=exact.length?exact:ranked.filter(x=>x.score===ranked[0]?.score);
   const start=pool.length?from%pool.length:0;
   return {exact:exact.length>0,filtered:filters.some(k=>Boolean(p[k])),pool:pool.length,looks:pool.slice(start,start+3).map(x=>x.l),offset:start};
 }
 function render(){
   const p=Object.fromEntries(filters.map(k=>[k,el("inspire-"+k).value]));
   const found=choose(allLooks(),p,offset);
   offset=found.offset;
   el("inspire-status").textContent=found.filtered?(found.exact?"找到 "+found.pool+" 套符合條件的完整穿搭":"沒有完全符合的造型，以下為最相近的完整穿搭（請參考實際單品與版型）"):"今日穿搭靈感";
   el("inspire-results").innerHTML=found.looks.map(card).join("");
   el("inspire-next").disabled=found.pool<=3;
 }
 function options(){
   for(const [key,values] of [["style",[...new Set(allLooks().map(l=>l.style))]],["occasion",occasions],["color",colors]]){
     const node=el("inspire-"+key),v=node.value,first=node.options[0].textContent;
     node.innerHTML='<option value="">'+esc(first)+'</option>'+optionHTML(values);node.value=values.includes(v)?v:"";
   }
 }
 function init(){
   options();render();
   for(const k of filters)el("inspire-"+k).addEventListener("change",()=>{offset=0;render();});
   el("inspire-reset").addEventListener("click",()=>{filters.forEach(k=>el("inspire-"+k).value="");offset=0;render();});
   el("inspire-next").addEventListener("click",()=>{offset+=3;render();});
   document.addEventListener("atlas:personal-updated",()=>{options();offset=0;render();});
   document.addEventListener("atlas:favorites-updated",render);
 }
 return {init,rank,choose,validateBackup};
})();
Studio.init();
