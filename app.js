"use strict";
const $=s=>document.querySelector(s);
const key="mens-style-atlas:favorites:v1";
let favorites=new Set(),category="全部",visible=[],toastTimer,personal=Storage.empty(),ready=false,activeMatch=null;
try{const arr=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(arr))favorites=new Set(arr.filter(x=>typeof x==="string"));}catch{}
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const allLooks=()=>[...LOOKS,...personal.outfits];
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 4.8a5.4 5.4 0 0 0-7.6 0L12 5.7l-.9-.9a5.4 5.4 0 0 0-7.6 7.6L12 21l8.5-8.6a5.4 5.4 0 0 0 0-7.6Z"/></svg>';
const types=["毛衣","襯衫","丹寧襯衫","帽T","T恤","Polo衫","工裝外套","丹寧外套","西裝外套","大衣","背心","機能外套","短外套","牛仔褲","卡其褲","工裝褲","西裝褲","休閒褲","直筒褲","短褲","白色球鞋","樂福鞋","德比鞋","皮鞋","工裝靴","切爾西靴","登山鞋","運動鞋","其他"];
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
 favorites.has(id)?favorites.delete(id):favorites.add(id);const ok=saveFav();render();
 if($("#detail").open){const b=$("#detail-body [data-save]");if(b&&b.dataset.save===id){b.textContent=favorites.has(id)?"已收藏 · 取消收藏":"收藏這套穿搭";b.setAttribute("aria-pressed",String(favorites.has(id)));}}
 toast(ok?(favorites.has(id)?"已加入我的收藏":"已取消收藏"):"瀏覽器無法保存收藏，本次開啟期間仍可使用。");
}
function seasonMatches(l,s){return !s||l.season==="四季適用"||l.season.includes(s[0]);}
function syncOptions(){
 const list=allLooks(),cats=[...new Set(list.map(l=>l.category))],base=["帽T","毛衣","丹寧","工裝"];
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
 return allLooks().filter(l=>(category==="全部"||l.category===category)&&(!s||l.style===s)&&(!o||l.occasions.includes(o))&&(!c||l.colors.includes(c))&&seasonMatches(l,se)&&(!t||l.items.some(i=>itemMatches(i,t)))&&(!only||favorites.has(l.id))&&q.every(term=>normal([l.title,l.style,l.category,l.season,...l.items,...l.colors,...l.occasions].join(" ")).includes(term)));
}
function card(l){
 const title=esc(l.title),id=esc(l.id),saved=favorites.has(l.id),b=BOARDS[l.board], palette=l.colors.filter(c=>COLOR_MAP[c]).slice(0,4);
 return `<article class="card"><div class="card-visual"><div class="photo-wrap">${photo(l)}<span class="photo-caption">${esc(l.style)}</span><button class="favorite" data-save="${id}" aria-label="${saved?"取消收藏":"收藏"}${title}" aria-pressed="${saved}">${heart}</button></div>${itemThumbnails(l)}</div><div class="card-body"><p class="card-topline">${b?b.en:"PERSONAL"} / ${esc(l.category)}系列</p><h3><button data-detail="${id}">${title}</button></h3><p class="formula">${esc(l.items.join(" ＋ "))}</p><div class="card-bottom"><div class="tags"><span>${esc(l.occasions[0]||"自訂")}</span><span>${esc(l.season)}</span></div><div class="swatches" aria-label="配色：${esc(l.colors.join("、"))}">${palette.map(c=>`<i style="--color:${COLOR_MAP[c]}" title="${esc(c)}"></i>`).join("")}</div></div></div></article>`;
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
function openDetail(id){const l=allLooks().find(x=>x.id===id);if(!l)return;const b=BOARDS[l.board];
 $("#detail-body").innerHTML=`<div class="detail-image">${photo(l,false)}${itemThumbnails(l)}</div><div class="detail-copy"><p class="eyebrow">${b?b.en:"PERSONAL"} / ${esc(l.style)}</p><h2 id="detail-title">${esc(l.title)}</h2><p>${esc(l.colors.join(" × "))}</p><h3>這套怎麼搭</h3><ul>${l.items.map(i=>`<li>${esc(i)}</li>`).join("")}</ul><h3>穿搭重點</h3><p class="detail-notes">${esc(l.note||"尚未新增說明")}</p><div class="detail-tags">${esc(l.occasions.join(" · "))} / ${esc(l.season)}</div><button class="primary" data-save="${esc(id)}" aria-pressed="${favorites.has(id)}">${favorites.has(id)?"已收藏 · 取消收藏":"收藏這套穿搭"}</button><button class="outline studio-from-detail" data-studio-look="${esc(id)}">套用到配置台</button>${b?`<a href="${b.src}" target="_blank" rel="noopener">查看完整原圖</a>`:`<button class="outline" data-edit-look="${esc(id)}">編輯穿搭</button>`}</div>`;
 if(!$("#detail").open)$("#detail").showModal();
}
const idFor=p=>p+"-"+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
const optionHTML=xs=>xs.map(x=>`<option>${esc(x)}</option>`).join("");
function initForms(){
 $("#item-filter").innerHTML='<option value="">所有單品</option>'+optionHTML(types);
 $("#wardrobe-type").innerHTML='<option value="">所有類別</option>'+optionHTML(types);
 $("#occasion-filter").innerHTML='<option value="">所有場合</option>'+optionHTML(occasions);
 $("#garment-form [name=type]").innerHTML=optionHTML(types);
 $("#garment-form [name=color]").innerHTML=optionHTML(colors);
 const checkbox=(name,x)=>`<span><label><input type="checkbox" name="${name}" value="${esc(x)}">${esc(x)}</label></span>`;
 $("#look-occasions").innerHTML=occasions.map(x=>checkbox("occasions",x)).join("");
 $("#look-colors").innerHTML=colors.map(x=>checkbox("colors",x)).join("");
}
function renderWardrobe(){
 const q=words($("#wardrobe-search").value),t=$("#wardrobe-type").value;
 const items=personal.wardrobe.filter(x=>(!t||x.type===t)&&q.every(v=>normal([x.name,x.type,x.color,x.brand,x.size,x.fit].join(" ")).includes(v))).sort((a,b)=>Number(b.frequent)-Number(a.frequent));
 $("#wardrobe-cards").innerHTML=items.map(x=>`<article class="wardrobe-card">${Storage.isImage(x.image)?`<img src="${x.image}" alt="${esc(x.name)}" loading="lazy">`:'<div class="garment-placeholder">尚未上傳照片</div>'}<div class="wardrobe-info"><h3>${esc(x.name)}</h3><p>${esc([x.type,x.color,x.brand,x.size,x.fit].filter(Boolean).join(" · "))}</p><p>${esc(x.season)}${x.frequent?" · 常穿":""}</p><button class="primary" data-match="${esc(x.id)}">找搭配</button><div class="mini-actions"><button class="text-button" data-edit-garment="${esc(x.id)}">編輯</button><button class="text-button" data-delete-garment="${esc(x.id)}">刪除</button></div></div></article>`).join("");
 $("#wardrobe-empty").hidden=items.length>0;
 $("#wardrobe-empty").textContent=personal.wardrobe.length?"沒有符合搜尋的衣服。":"衣櫃還沒有衣服，點選「新增衣服」建立第一件單品。";
 if(activeMatch){const item=personal.wardrobe.find(x=>x.id===activeMatch);if(item)renderMatch(item,false);else{$("#match-results").hidden=true;activeMatch=null;}}
}
function renderCustom(){
 $("#custom-looks").innerHTML=personal.outfits.length?personal.outfits.map(x=>`<article class="custom-row"><button data-detail="${esc(x.id)}"><img src="${x.image}" alt="" loading="lazy"><span><strong>${esc(x.title)}</strong><small>${esc(x.category)} · ${esc(x.season)}</small></span></button><div class="mini-actions"><button class="outline" data-edit-look="${esc(x.id)}">編輯</button><button class="text-button" data-delete-look="${esc(x.id)}">刪除</button></div></article>`).join(""):'<p class="section-note">尚無自訂穿搭。</p>';
}
const colorPairs={"軍綠":["卡其","米白","丹寧藍","棕","灰"],"橄欖綠":["米白","卡其","灰","棕"],"藏藍":["卡其","米白","灰","棕"],"丹寧藍":["米白","卡其","軍綠","棕"],"卡其":["藏藍","軍綠","米白","丹寧藍"],"酒紅":["灰","黑","米白"],"棕":["卡其","米白","藏藍","軍綠"],"黑":["灰","米白","白","丹寧藍"],"灰":["黑","米白","藏藍","酒紅"],"米白":["軍綠","卡其","藏藍","丹寧藍"],"白":["黑","藏藍","軍綠"],"其他":[]};
function rank(g){
 const pair=colorPairs[g.color]||[], name=normal(g.name);
 return allLooks().map(l=>{
 const same=l.items.some(x=>itemMatches(x,g.type)),exact=l.items.some(x=>normal(x).includes(name)),color=l.colors.includes(g.color),compatible=l.colors.some(x=>pair.includes(x)),season=g.season==="四季適用"||l.season==="四季適用"||[...g.season].some(c=>"春夏秋冬".includes(c)&&l.season.includes(c));
 const reasons=[exact?"名稱相符":same?"同類單品":"",color?"含相近色系":compatible?"配色可呼應":"",season?"季節相符":""].filter(Boolean);
 return {l,score:(exact?14:0)+(same?10:0)+(color?5:0)+(compatible?3:0)+(season?2:0),same,exact,reasons};
 }).filter(x=>x.same||x.exact||x.score>=5).sort((a,b)=>b.score-a.score).slice(0,6);
}
function renderMatch(g,scroll=true){
 activeMatch=g.id;const found=rank(g),panel=$("#match-results");panel.hidden=false;
 panel.innerHTML=`<div class="section-heading"><div><h3>${esc(g.name)}｜搭配靈感</h3><p>依同類單品、色系與季節排序；不是照片辨識或 AI 試穿。</p></div><button class="text-button" id="close-match">收起</button></div>${found.length?`<div class="match-grid">${found.map(({l,reasons,same,exact})=>`<article class="match-card">${photo(l)}<button data-detail="${esc(l.id)}" class="text-button">${esc(l.title)}</button><p>${esc(reasons.join(" · "))}</p><small>${same||exact?"可參考同類單品":"配色靈感，需自行確認款式"}</small></article>`).join("")}</div>`:'<p>暫無相近的穿搭，可新增自訂圖鑑。</p>'}`;
 if(scroll)panel.scrollIntoView({behavior:"smooth",block:"start"});
}
function requireReady(){if(!ready){toast("個人資料正在載入或無法使用，請稍後重試。");return false;}return true;}
async function persist(next){await Storage.save(next);personal=next;syncOptions();render();renderWardrobe();renderCustom();document.dispatchEvent(new Event("atlas:personal-updated"));}
function fillForm(form,obj){for(const [k,v] of Object.entries(obj)){const fields=form.querySelectorAll(`[name="${k}"]`);for(const n of fields){if(n.type==="checkbox")n.checked=Array.isArray(v)?v.includes(n.value):Boolean(v);else if(n.type!=="file")n.value=Array.isArray(v)?v.join("\n"):v??"";}}}
function openGarment(id){if(!requireReady())return;const f=$("#garment-form");f.reset();f.elements.id.value="";const x=personal.wardrobe.find(g=>g.id===id);if(x)fillForm(f,x);$("#garment-heading").textContent=x?"編輯衣服":"新增衣服";f.querySelector(".form-error").textContent="";$("#garment-dialog").showModal();}
function openEditor(id){if(!requireReady())return;if($("#detail").open)$("#detail").close();const f=$("#look-form");f.reset();f.elements.id.value="";const x=personal.outfits.find(g=>g.id===id);if(x)fillForm(f,x);$("#look-heading").textContent=x?"編輯穿搭":"新增穿搭";f.querySelector(".form-error").textContent="";$("#look-editor").showModal();}
function textVal(fd,k){return String(fd.get(k)||"").trim();}
async function submitForm(form,fn){const b=form.querySelector('[type="submit"]');b.disabled=true;form.querySelector(".form-error").textContent="";try{await fn(new FormData(form));form.closest("dialog").close();toast("已儲存");}catch(e){form.querySelector(".form-error").textContent=e.message||"儲存失敗，請檢查瀏覽器空間。";}finally{b.disabled=false;}}
$("#garment-form").addEventListener("submit",e=>{e.preventDefault();if(!requireReady())return;submitForm(e.currentTarget,async fd=>{
 const old=personal.wardrobe.find(x=>x.id===textVal(fd,"id")),photo=await Storage.image(fd.get("photo")),name=textVal(fd,"name");if(!name)throw Error("請輸入衣服名稱。");
 const item={id:old?.id||idFor("garment"),name,type:textVal(fd,"type"),color:textVal(fd,"color"),brand:textVal(fd,"brand"),size:textVal(fd,"size"),fit:textVal(fd,"fit"),season:textVal(fd,"season"),frequent:fd.has("frequent"),image:photo||old?.image||""};
 await persist({...personal,wardrobe:[...personal.wardrobe.filter(x=>x.id!==item.id),item]});
});});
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
async function importBackup(file){if(!requireReady()||!file)return;try{if(file.size>100*1024*1024)throw Error("備份檔超過 100 MB，請分批整理。");const b=validateBackup(JSON.parse(await file.text()));if(!confirm("匯入會取代備份中包含的個人資料，原始圖鑑不會受影響。確定繼續？"))return;await persist({...personal,wardrobe:b.wardrobe,outfits:b.outfits,...(b.version===2?{products:b.products,plans:b.plans}:{})});favorites=new Set(b.favorites.filter(id=>allLooks().some(x=>x.id===id)));const ok=saveFav();render();toast(ok?"備份已還原":"衣櫃已還原，但收藏無法保存。");}catch(e){toast(e.message||"匯入失敗");}}
async function removeItem(kind,id){if(!requireReady())return;const prop=kind==="look"?"outfits":"wardrobe",item=personal[prop].find(x=>x.id===id);if(!item||!confirm("確定刪除「"+(item.title||item.name)+"」？"))return;try{await persist({...personal,[prop]:personal[prop].filter(x=>x.id!==id)});if(kind==="look"){favorites.delete(id);saveFav();render();}toast("已刪除");}catch(e){toast("無法刪除資料："+e.message);}}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.itemLook)return openItem(d.itemLook,Number(d.itemIndex));
 if(d.save)return toggle(d.save);
 if(d.detail)return openDetail(d.detail);
 if(d.category)return setCategory(d.category);
 if(d.board){const board=BOARDS[d.board];$("#board-title").textContent=board.title;$("#board-image").src=board.src;$("#board-image").alt=board.title;$("#board-original").href=board.src;$("#board-dialog").showModal();return;}
 if(d.editGarment)return openGarment(d.editGarment);
 if(d.editLook)return openEditor(d.editLook);
 if(d.deleteGarment)return removeItem("garment",d.deleteGarment);
 if(d.deleteLook)return removeItem("look",d.deleteLook);
 if(d.match){const g=personal.wardrobe.find(x=>x.id===d.match);if(g)renderMatch(g);return;}
 if(d.close)return document.getElementById(d.close).close();
 if(b.classList.contains("dialog-close"))return b.closest("dialog").close();
 if(b.id==="close-match"){$("#match-results").hidden=true;activeMatch=null;}
});
$("#search").addEventListener("input",render);["style-filter","occasion-filter","color-filter","season-filter","item-filter","saved-only"].forEach(id=>$("#"+id).addEventListener("change",render));
$("#reset").addEventListener("click",reset);$("#empty-reset").addEventListener("click",reset);
$("#hero-work").addEventListener("click",()=>{reset();setCategory("工裝");$("#catalog").scrollIntoView({behavior:"smooth"});});
["nav-saved","mobile-saved"].forEach(id=>$("#"+id).addEventListener("click",()=>{reset();$("#saved-only").checked=true;render();$("#catalog").scrollIntoView({behavior:"smooth"});}));
$("#surprise").addEventListener("click",()=>{if(visible.length)openDetail(visible[Math.floor(Math.random()*visible.length)].id);});
$("#add-garment").addEventListener("click",()=>openGarment());$("#add-look").addEventListener("click",()=>openEditor());
$("#wardrobe-search").addEventListener("input",renderWardrobe);$("#wardrobe-type").addEventListener("change",renderWardrobe);
$("#export-data").addEventListener("click",exportBackup);$("#import-data").addEventListener("click",()=>$("#backup-file").click());
$("#backup-file").addEventListener("change",async e=>{await importBackup(e.target.files[0]);e.target.value="";});
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
window.addEventListener("storage",e=>{if(e.key===key){try{const v=JSON.parse(e.newValue||"[]");if(Array.isArray(v)){favorites=new Set(v.filter(x=>typeof x==="string"));render();}}catch{}}});
initForms();syncOptions();render();renderWardrobe();renderCustom();
Storage.get().then(p=>{personal=p;ready=true;syncOptions();render();renderWardrobe();renderCustom();document.dispatchEvent(new Event("atlas:personal-updated"));}).catch(()=>{$("#storage-status").textContent="目前瀏覽器無法使用 IndexedDB，原始圖鑑仍可正常瀏覽，個人資料功能暫不可用。";});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
