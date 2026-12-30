"use strict";
const $=s=>document.querySelector(s);
const key="mens-style-atlas:favorites:v1";
let favorites=new Set(),category="全部",visible=[],toastTimer,personal=Storage.empty(),ready=false;
try{const arr=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(arr))favorites=new Set(arr.filter(x=>typeof x==="string"));}catch{}
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const allLooks=()=>[...LOOKS,...personal.outfits];
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 4.8a5.4 5.4 0 0 0-7.6 0L12 5.7l-.9-.9a5.4 5.4 0 0 0-7.6 7.6L12 21l8.5-8.6a5.4 5.4 0 0 0 0-7.6Z"/></svg>';
const types=["毛衣","襯衫","丹寧襯衫","帽T","T恤","Polo衫","工裝外套","丹寧外套","西裝外套","大衣","背心","機能外套","短外套","教練外套","短風衣","哈靈頓夾克","針織衫","牛仔褲","卡其褲","工裝褲","西裝褲","休閒褲","直筒褲","短褲","白色球鞋","樂福鞋","德比鞋","皮鞋","工裝靴","切爾西靴","登山鞋","運動鞋","其他"];
const occasions=["日常休閒","上班通勤","約會聚餐","戶外出遊","正式場合","旅行"];
const seasons=["四季適用","春季","夏季","秋季","冬季","春秋","秋冬"];
Object.assign(COLOR_MAP,{"白":"#f8f7f1","橄欖綠":"#525a3f","淺藍":"#b1c3d3","其他":"#bdbdbd"});
const colors=Object.keys(COLOR_MAP);
const normal=v=>String(v??"").normalize("NFKC").toLowerCase().replace(/連帽t/g,"帽t").replace(/素t(恤)?|t恤|長袖t|排汗t/g,"t").replace(/色/g,"").replace(/長褲/g,"褲").replace(/休閒鞋|球鞋|運動鞋/g,"球鞋").replace(/深藍/g,"藏藍").replace(/灰色|炭灰|深灰/g,"灰").replace(/軍綠色/g,"軍綠").replace(/\s+/g,"");
const words=v=>String(v).split(/[\s＋+、,，／/]+/).map(normal).filter(Boolean);
function itemMatches(item,type){
  const s=normal(item), t=normal(type);
  if(type==="T恤") return s.includes("t")&&!s.includes("帽t")&&!s.includes("polo");
  if(type==="襯衫")return s.includes("襯衫");
  if(type==="卡其褲")return s.includes("卡其")&&s.includes("褲");
  if(type==="直筒褲")return s.includes("直筒")&&s.includes("褲");
  if(type==="白色球鞋")return s.includes("白")&&s.includes("球鞋");
  if(type==="運動鞋")return s.includes("球鞋");
  if(type==="其他")return !types.filter(x=>x!=="其他").some(x=>itemMatches(item,x));
  return s.includes(t);
}
function photoURL(l){return l.board==="custom"?(Storage.isImage(l.image)?l.image:""):`assets/portraits/${l.id}.webp?v=3`;}
function photo(l,clickable=true){
 const u=photoURL(l), img=u?`<img src="${u}" alt="${esc(l.title)}全身穿搭：${esc(l.items.join("、"))}" loading="lazy">`:'<div class="photo-placeholder">未提供照片</div>';
 return clickable?`<button class="look-photo" data-detail="${esc(l.id)}" aria-label="查看${esc(l.title)}">${img}</button>`:`<div class="look-photo">${img}</div>`;
}
function itemImage(l,i){return l.board==="custom"?(Storage.isImage(l.thumbnails?.[i])?l.thumbnails[i]:""):`assets/details/${l.id}-${i}.webp`;}
function itemThumbnails(l){
 return `<ul class="item-thumbnails" aria-label="${esc(l.title)}的單品">${l.items.map((item,i)=>{const u=itemImage(l,i);return `<li>${u?`<button type="button" data-item-look="${esc(l.id)}" data-item-index="${i}" aria-label="放大${esc(item)}"><img src="${u}" alt="" loading="lazy"><span>${esc(item)}</span></button>`:`<span class="item-label">${esc(item)}</span>`}</li>`;}).join("")}</ul>`;
}
function openItem(id,i){const l=allLooks().find(x=>x.id===id),u=l&&itemImage(l,i);if(!u)return;$("#item-title").textContent=l.items[i];$("#item-look").textContent=l.title;$("#item-image").src=u;$("#item-image").alt=l.items[i];$("#item-dialog").showModal();}
function toast(msg){$("#toast").textContent=msg;$("#toast").classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#toast").classList.remove("visible"),3000);}
function saveFav(){try{localStorage.setItem(key,JSON.stringify([...favorites]));return true;}catch{return false;}}
function toggle(id){
 favorites.has(id)?favorites.delete(id):favorites.add(id);const ok=saveFav();render();document.dispatchEvent(new Event("atlas:favorites-updated"));
 if($("#detail").open){const b=$("#detail-body [data-save]");if(b&&b.dataset.save===id){b.textContent=favorites.has(id)?"已收藏 · 取消收藏":"收藏這套穿搭";b.setAttribute("aria-pressed",String(favorites.has(id)));}}
 toast(ok?(favorites.has(id)?"已加入我的收藏":"已取消收藏"):"瀏覽器無法保存收藏，本次開啟期間仍可使用。");
}
function colorMatches(l,c){return !c||l.colors.includes(c)||(c==="灰"&&l.colors.includes("銀灰"));}
function seasonMatches(l,s){return !s||l.season==="四季適用"||l.season.includes(s[0]);}
function syncOptions(){
 const list=allLooks(),cats=[...new Set(list.map(l=>l.category))],base=["帽T","毛衣","丹寧","工裝","夏日清爽","日系城市","輕熟紳士","銀灰色西裝外套"];
 const allCats=["全部",...base,...cats.filter(x=>!base.includes(x))];
 if(!allCats.includes(category))category="全部";
 const tabs=$(".category-tabs");tabs.innerHTML=allCats.map(c=>`<button data-category="${esc(c)}" class="${c===category?"active":""}" aria-pressed="${c===category}">${esc(c==="全部"?"全部穿搭":c+"系列")} <span>${c==="全部"?list.length:list.filter(l=>l.category===c).length}</span></button>`).join("");
 $("#total-looks").textContent=list.length;
 const sf=$("#style-filter"),prev=sf.value;sf.innerHTML='<option value="">所有風格</option>'+[...new Set(list.map(l=>l.style))].map(s=>`<option>${esc(s)}</option>`).join("");sf.value=prev;
 const cf=$("#color-filter"),pc=cf.value;cf.innerHTML='<option value="">所有色系</option>'+colors.map(s=>`<option>${esc(s)}</option>`).join("");cf.value=pc;
 $("#category-list").innerHTML=cats.map(s=>`<option value="${esc(s)}"></option>`).join("");
 $("#style-list").innerHTML=[...new Set(list.map(l=>l.style))].map(s=>`<option value="${esc(s)}"></option>`).join("");
}
function filtered(){
 const q=words($("#search").value),s=$("#style-filter").value,o=$("#occasion-filter").value,c=$("#color-filter").value,se=$("#season-filter").value,t=$("#item-filter").value,only=$("#saved-only").checked;
 return allLooks().filter(l=>(category==="全部"||l.category===category)&&(!s||l.style===s)&&(!o||l.occasions.includes(o))&&colorMatches(l,c)&&seasonMatches(l,se)&&(!t||l.items.some(i=>itemMatches(i,t)))&&(!only||favorites.has(l.id))&&q.every(term=>normal([l.title,l.style,l.category,l.season,...l.items,...l.colors,...l.occasions].join(" ")).includes(term)));
}
function card(l){
 const title=esc(l.title),id=esc(l.id),saved=favorites.has(l.id),b=BOARDS[l.board], palette=l.colors.filter(c=>COLOR_MAP[c]).slice(0,4);
 return `<article class="card"><div class="card-visual"><div class="photo-wrap">${photo(l)}<button class="favorite" data-save="${id}" aria-label="${saved?"取消收藏":"收藏"}${title}" aria-pressed="${saved}">${heart}</button></div>${itemThumbnails(l)}</div><div class="card-body"><p class="card-topline">${esc(l.style)} · ${esc(l.category)}系列</p><h3><button data-detail="${id}">${title}</button></h3><p class="formula">${esc(l.note||l.items.join(" ＋ "))}</p><div class="card-bottom"><div class="tags"><span>${esc(l.occasions[0]||"自訂")}</span><span>${esc(l.season)}</span></div><div class="swatches" aria-label="配色：${esc(l.colors.join("、"))}">${palette.map(c=>`<i style="--color:${COLOR_MAP[c]}" title="${esc(c)}"></i>`).join("")}</div></div></div></article>`;
}
function render(){
 visible=filtered();
 $("#result-count").textContent="共 "+visible.length+" 套穿搭"+(category==="全部"?"":" · "+category+"系列");
 $("#saved-count").textContent=allLooks().filter(x=>favorites.has(x.id)).length;
 $("#empty").hidden=visible.length>0;$("#surprise").disabled=!visible.length;
 $("#cards").innerHTML=visible.map(card).join("");
 document.querySelectorAll("[data-category]").forEach(b=>{const a=b.dataset.category===category;b.classList.toggle("active",a);b.setAttribute("aria-pressed",String(a));});
}
function reset(){category="全部";$("#search").value="";["style","occasion","color","season","item"].forEach(k=>$("#"+k+"-filter").value="");$("#saved-only").checked=false;render();}
function setCategory(c){category=c;render();}
function relatedLooks(l){
 return allLooks().filter(x=>x.id!==l.id).map(x=>({x,score:(x.style===l.style?6:0)+(x.category===l.category?4:0)+x.colors.filter(c=>l.colors.includes(c)).length*2+x.occasions.filter(o=>l.occasions.includes(o)).length})).sort((a,b)=>b.score-a.score).slice(0,3).map(r=>r.x);
}
function openDetail(id){const l=allLooks().find(x=>x.id===id);if(!l)return;const b=BOARDS[l.board],related=relatedLooks(l);
 $("#detail-body").innerHTML=`<div class="detail-image">${photo(l,false)}${itemThumbnails(l)}</div><div class="detail-copy"><p class="eyebrow">${esc(l.category)}系列 / ${esc(l.style)}</p><h2 id="detail-title">${esc(l.title)}</h2><div class="detail-palette">${l.colors.filter(c=>COLOR_MAP[c]).map(c=>`<span><i style="--color:${COLOR_MAP[c]}"></i>${esc(c)}</span>`).join("")}</div><h3>照著這樣穿</h3><ul class="outfit-formula">${l.items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul><h3>仿搭重點</h3><p class="detail-notes">${esc(l.note||"尚未新增說明")}</p><div class="detail-tags">${esc(l.occasions.join(" · "))} / ${esc(l.season)}</div><div class="detail-actions"><button class="primary" data-save="${esc(id)}" aria-pressed="${favorites.has(id)}">${favorites.has(id)?"已收藏 · 取消收藏":"收藏這套穿搭"}</button><button class="outline" data-copy-look="${esc(id)}">複製仿搭清單</button></div>${b?`<a href="${b.src}" target="_blank" rel="noopener">查看完整原圖</a>`:`<button class="outline" data-edit-look="${esc(id)}">編輯穿搭</button>`}</div><section class="detail-related"><h3>相近的完整造型</h3><div class="related-grid">${related.map(x=>`<button class="related-look" data-detail="${esc(x.id)}"><img src="${photoURL(x)}" alt="${esc(x.title)}全身穿搭" loading="lazy"><strong>${esc(x.title)}</strong><small>${esc(x.style)}</small></button>`).join("")}</div></section>`;
 if(!$("#detail").open)$("#detail").showModal();
 $("#detail").scrollTop=0;
}
async function copyLook(id){
 const l=allLooks().find(x=>x.id===id);if(!l)return;
 const value=[l.title,l.style,"配色："+l.colors.join("、"),"照著穿：",...l.items.map(x=>"・"+x),"仿搭重點："+(l.note||"")].join("\n");
 try{await navigator.clipboard.writeText(value);toast("已複製仿搭清單");}catch{toast("瀏覽器不允許複製，請直接參考圖鑑清單。");}
}
const idFor=p=>p+"-"+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
const optionHTML=xs=>xs.map(x=>`<option>${esc(x)}</option>`).join("");
function initForms(){
 $("#item-filter").innerHTML='<option value="">所有單品</option>'+optionHTML(types);
 $("#occasion-filter").innerHTML='<option value="">所有場合</option>'+optionHTML(occasions);
 const checkbox=(name,x)=>`<span><label><input type="checkbox" name="${name}" value="${esc(x)}">${esc(x)}</label></span>`;
 $("#look-occasions").innerHTML=occasions.map(x=>checkbox("occasions",x)).join("");
 $("#look-colors").innerHTML=colors.map(x=>checkbox("colors",x)).join("");
}
function renderCustom(){
 $("#custom-looks").innerHTML=personal.outfits.length?personal.outfits.map(x=>`<article class="custom-row"><button data-detail="${esc(x.id)}"><img src="${x.image}" alt="" loading="lazy"><span><strong>${esc(x.title)}</strong><small>${esc(x.category)} · ${esc(x.season)}</small></span></button><div class="mini-actions"><button class="outline" data-edit-look="${esc(x.id)}">編輯</button><button class="text-button" data-delete-look="${esc(x.id)}">刪除</button></div></article>`).join(""):'<p class="section-note">尚無自訂穿搭。</p>';
}
function requireReady(){if(!ready){toast("個人資料正在載入或無法使用，請稍後重試。");return false;}return true;}
async function persist(next){await Storage.save(next);personal=next;syncOptions();render();renderCustom();document.dispatchEvent(new Event("atlas:personal-updated"));}
function fillForm(form,obj){for(const [k,v] of Object.entries(obj)){const fields=form.querySelectorAll(`[name="${k}"]`);for(const n of fields){if(n.type==="checkbox")n.checked=Array.isArray(v)?v.includes(n.value):Boolean(v);else if(n.type!=="file")n.value=Array.isArray(v)?v.join("\n"):v??"";}}}
function openEditor(id){if(!requireReady())return;if($("#detail").open)$("#detail").close();const f=$("#look-form");f.reset();f.elements.id.value="";const x=personal.outfits.find(g=>g.id===id);if(x)fillForm(f,x);$("#look-heading").textContent=x?"編輯穿搭":"新增穿搭";f.querySelector(".form-error").textContent="";$("#look-editor").showModal();}
function textVal(fd,k){return String(fd.get(k)||"").trim();}
async function submitForm(form,fn){const b=form.querySelector('[type="submit"]');b.disabled=true;form.querySelector(".form-error").textContent="";try{await fn(new FormData(form));form.closest("dialog").close();toast("已儲存");}catch(e){form.querySelector(".form-error").textContent=e.message||"儲存失敗，請檢查瀏覽器空間。";}finally{b.disabled=false;}}
$("#look-form").addEventListener("submit",e=>{e.preventDefault();if(!requireReady())return;submitForm(e.currentTarget,async fd=>{
 const old=personal.outfits.find(x=>x.id===textVal(fd,"id")),photo=await Storage.image(fd.get("photo")),items=textVal(fd,"items").split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const files=fd.getAll("thumbnails").filter(f=>f.size);if(!items.length||items.length>12)throw Error("請輸入 1 至 12 件搭配單品。");if(files.length>items.length)throw Error("單品照片數量不可超過單品數量。");if(!photo&&!old?.image)throw Error("新增穿搭需提供全身照片。");
 const title=textVal(fd,"title"),cat=textVal(fd,"category"),style=textVal(fd,"style");if(!title||!cat||cat==="全部"||!style)throw Error("請填寫名稱、有效的系列及風格。");
 const thumbnails=files.length?await Promise.all(files.map(f=>Storage.image(f,420))):(old?.items.join("\n")===items.join("\n")?old.thumbnails:[]);
 const item={id:old?.id||idFor("custom"),board:"custom",title,category:cat,style,season:textVal(fd,"season"),occasions:fd.getAll("occasions"),colors:fd.getAll("colors"),items,note:textVal(fd,"note"),image:photo||old.image,thumbnails};
 await persist({...personal,outfits:[...personal.outfits.filter(x=>x.id!==item.id),item]});
});});
function exportBackup(){if(!requireReady())return;const a=document.createElement("a"),url=URL.createObjectURL(new Blob([JSON.stringify({format:"style-atlas",version:2,favorites:[...favorites],...personal},null,2)],{type:"application/json"}));a.href=url;a.download="mens-style-atlas-backup-"+new Date().toISOString().slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("已準備備份檔。");}
function validateBackup(b){
 const str=(x,n=100)=>typeof x==="string"&&x.length<=n, arr=(x,n=100)=>Array.isArray(x)&&x.length<=n, validId=(x,p)=>str(x,90)&&new RegExp("^(?:"+p+")-[a-zA-Z0-9-]+$").test(x),strList=(x,n,m)=>arr(x,n)&&x.every(v=>str(v,m)),optImage=x=>x===""||Storage.isImage(x), unique=a=>new Set(a.map(x=>x.id)).size===a.length;
 if(!b||b.format!=="style-atlas"||![1,2].includes(b.version)||!arr(b.wardrobe,500)||!arr(b.outfits,300)||!arr(b.favorites,1000))throw Error("不是有效的穿搭圖鑑備份。");
 if(!b.wardrobe.every(x=>x&&validId(x.id,"garment")&&str(x.name,80)&&x.name.trim()&&types.includes(x.type)&&colors.includes(x.color)&&str(x.brand,60)&&str(x.size,25)&&str(x.fit,40)&&seasons.includes(x.season)&&typeof x.frequent==="boolean"&&optImage(x.image))||!unique(b.wardrobe))throw Error("衣櫃資料格式不正確。");
 if(!b.outfits.every(x=>x&&validId(x.id,"custom")&&x.board==="custom"&&str(x.title,80)&&x.title.trim()&&str(x.category,35)&&x.category.trim()&&x.category!=="全部"&&str(x.style,35)&&x.style.trim()&&seasons.includes(x.season)&&strList(x.items,12,800)&&x.items.length&&x.items.every(i=>i.trim())&&str(x.note,1000)&&arr(x.colors,colors.length)&&x.colors.every(c=>colors.includes(c))&&arr(x.occasions,occasions.length)&&x.occasions.every(o=>occasions.includes(o))&&Storage.isImage(x.image)&&arr(x.thumbnails,12)&&x.thumbnails.every(optImage))||!unique(b.outfits))throw Error("自訂穿搭格式不正確。");
 if(!b.favorites.every(x=>str(x,90)))throw Error("收藏格式不正確。");if(b.version===2)Studio.validateBackup(b);return b;
}
async function importBackup(file){if(!requireReady()||!file)return;try{if(file.size>100*1024*1024)throw Error("備份檔超過 100 MB，請分批整理。");const b=validateBackup(JSON.parse(await file.text()));if(!confirm("匯入會取代備份中包含的個人資料，原始圖鑑不會受影響。確定繼續？"))return;await persist({...personal,wardrobe:b.wardrobe,outfits:b.outfits,...(b.version===2?{products:b.products,plans:b.plans}:{})});favorites=new Set(b.favorites.filter(id=>allLooks().some(x=>x.id===id)));const ok=saveFav();render();document.dispatchEvent(new Event("atlas:favorites-updated"));toast(ok?"備份已還原":"個人資料已還原，但收藏無法保存。");}catch(e){toast(e.message||"匯入失敗");}}
async function removeItem(kind,id){if(!requireReady())return;const prop="outfits",item=personal[prop].find(x=>x.id===id);if(!item||!confirm("確定刪除「"+(item.title||item.name)+"」？"))return;try{await persist({...personal,[prop]:personal[prop].filter(x=>x.id!==id)});if(kind==="look"){favorites.delete(id);saveFav();render();}toast("已刪除");}catch(e){toast("無法刪除資料："+e.message);}}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.itemLook)return openItem(d.itemLook,Number(d.itemIndex));
 if(d.save)return toggle(d.save);
 if(d.detail)return openDetail(d.detail);
 if(d.copyLook)return copyLook(d.copyLook);
 if(d.category){if(b.classList.contains("series-card"))reset();setCategory(d.category);if(b.classList.contains("series-card"))$(".category-tabs").scrollIntoView({behavior:"smooth",block:"start"});return;}
 if(d.board){const board=BOARDS[d.board];$("#board-title").textContent=board.title;$("#board-image").src=board.src;$("#board-image").alt=board.title;$("#board-original").href=board.src;$("#board-dialog").showModal();return;}
 if(d.editLook)return openEditor(d.editLook);
 if(d.deleteLook)return removeItem("look",d.deleteLook);
 if(d.close)return document.getElementById(d.close).close();
 if(b.classList.contains("dialog-close"))return b.closest("dialog").close();
});
$("#search").addEventListener("input",render);["style-filter","occasion-filter","color-filter","season-filter","item-filter","saved-only"].forEach(id=>$("#"+id).addEventListener("change",render));
$("#reset").addEventListener("click",reset);$("#empty-reset").addEventListener("click",reset);
$("#hero-work").addEventListener("click",()=>{reset();setCategory("工裝");$("#catalog").scrollIntoView({behavior:"smooth"});});
["nav-saved","mobile-saved"].forEach(id=>$("#"+id).addEventListener("click",()=>{reset();$("#saved-only").checked=true;render();$("#catalog").scrollIntoView({behavior:"smooth"});}));
$("#surprise").addEventListener("click",()=>{if(visible.length)openDetail(visible[Math.floor(Math.random()*visible.length)].id);});
$("#add-look").addEventListener("click",()=>openEditor());
$("#export-data").addEventListener("click",exportBackup);$("#import-data").addEventListener("click",()=>$("#backup-file").click());
$("#backup-file").addEventListener("change",async e=>{await importBackup(e.target.files[0]);e.target.value="";});
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
window.addEventListener("storage",e=>{if(e.key===key){try{const v=JSON.parse(e.newValue||"[]");if(Array.isArray(v)){favorites=new Set(v.filter(x=>typeof x==="string"));render();document.dispatchEvent(new Event("atlas:favorites-updated"));}}catch{}}});
$("#open-personal-tools").addEventListener("click",()=>{$("#personal-tools").open=true;});
function expandPersonal(){if(["#personal-tools","#management"].includes(location.hash))$("#personal-tools").open=true;}
window.addEventListener("hashchange",expandPersonal);expandPersonal();
initForms();syncOptions();render();renderCustom();
Storage.get().then(p=>{personal=p;ready=true;syncOptions();render();renderCustom();document.dispatchEvent(new Event("atlas:personal-updated"));}).catch(()=>{$("#storage-status").textContent="目前瀏覽器無法使用 IndexedDB，原始圖鑑仍可正常瀏覽，個人資料功能暫不可用。";});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
