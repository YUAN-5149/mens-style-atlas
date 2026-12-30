"use strict";
const Studio=(()=>{
 const slots=[["outer","外套"],["top","上衣"],["inner","內搭"],["pants","褲款"],["shoes","鞋款"],["accessory","配件"]];
 const slotNames=Object.fromEntries(slots),slotIds=slots.map(x=>x[0]);
 const studioStyles=[...new Set([...LOOKS.map(l=>l.style),"復古工裝","戶外機能"])];
 const itemTypes=[...new Set([...types,"外套","短靴","配件"])];
 const fitTypes=["未設定","合身","微寬鬆","直筒","寬鬆","其他"];
 const profileNames=["style","occasion","season","fit","size","color","source","height","shoulder","chest","waist"];
 let refs=[],lookMap={},selected={},pickerSlot="top",productLimit=24,activePlan="",alternateIndex=0,lastApplied="",lastStatus="",pendingPickSlot="";
 const el=id=>document.getElementById(id);
 const attr=esc;
 function detectSlot(look,index){
   const n=look.items[index],first=look.items[0]||"";
   if(/鞋|靴/.test(n))return "shoes";
   if(/褲/.test(n))return "pants";
   if(/皮帶|背包|包袋|圍巾|帽子|手錶|配件/.test(n))return "accessory";
   if(/外套|夾克|大衣|背心|風衣|羽絨/.test(n))return "outer";
   if(index===0&&/襯衫/.test(n)&&look.items.slice(1).some(x=>/T|恤|毛衣|襯衫|上衣/.test(x)&&!/褲|鞋|靴/.test(x)))return "outer";
   if(index>0&&!/外套|夾克|大衣|背心|風衣/.test(first)&&!/褲|鞋|靴/.test(first)&&!(/襯衫/.test(first)&&look.items.slice(1).some(x=>/T|恤|毛衣|襯衫/.test(x))))return "inner";
   return "top";
 }
 function inferType(n){
   const order=["丹寧外套","丹寧襯衫","工裝外套","西裝外套","機能外套","短外套","大衣","背心","帽T","Polo衫","毛衣","襯衫","T恤","工裝褲","牛仔褲","西裝褲","卡其褲","休閒褲","直筒褲","短褲","工裝靴","切爾西靴","短靴","樂福鞋","德比鞋","皮鞋","登山鞋","白色球鞋","運動鞋","外套","配件"];
   return order.find(x=>itemMatches(n,x))||(/帽子|皮帶|包袋|手錶|圍巾|配件/.test(n)?"配件":"其他");
 }
 function inferColor(n,look,index){
   const checked={"knit-1-1":"淺藍","knit-3-3":"棕","denim-4-2":"卡其"};
   if(checked[look.id+"-"+index])return checked[look.id+"-"+index];
   if(/米白|米色|燕麥/.test(n))return "米白";
   if(/藏藍|深藍/.test(n))return "藏藍";
   if(/淺藍/.test(n)&&!/丹寧/.test(n))return "淺藍";
   if(/淺藍|中藍|水洗丹寧|丹寧/.test(n))return "丹寧藍";
   if(/橄欖/.test(n))return "橄欖綠";
   for(const c of ["軍綠","酒紅","卡其","灰","黑","棕","白"])if(n.includes(c))return c;
   return "其他";
 }
 function refImage(path){return typeof path==="string"&&/^assets\/details\/[a-z]+-\d+-\d+\.webp$/.test(path);}
 function validImage(path){return path===""||Storage.isImage(path)||refImage(path);}
 function collectRefs(looks=allLooks()){
   const products=[],seen=new Map(),mapping={};
   for(const l of looks){
     mapping[l.id]={};
     l.items.forEach((n,i)=>{
       let slot=detectSlot(l,i);
       if(mapping[l.id][slot]){
         if(slot==="top"&&!mapping[l.id].inner)slot="inner";
         else if(slot==="inner"&&!mapping[l.id].top)slot="top";
         else return;
       }
       const type=inferType(n),color=inferColor(n,l,i), k=normal(n)+"|"+type+"|"+color;
       const image=itemImage(l,i);
       let p=seen.get(k);
       if(!p){
         const id="ref-"+l.id+"-"+i;
         p={id,name:n,sku:"",slot,allows:[slot],type,color,fit:n.includes("直筒")?"直筒":"未設定",style:l.style,season:l.season,brand:"",material:"",image:validImage(image)?image:"",note:"",source:"ref",reference:id,looks:[l.id]};
         if(["襯衫","丹寧襯衫"].includes(type))p.allows=[...new Set([...p.allows,"outer","top","inner"])];
         else if(["T恤","毛衣","帽T","Polo衫"].includes(type))p.allows=[...new Set([...p.allows,"top","inner"])];
         seen.set(k,p);products.push(p);
       }else{
         if(!p.allows.includes(slot))p.allows.push(slot);
         if(!p.looks.includes(l.id))p.looks.push(l.id);
         if(!p.image&&validImage(image))p.image=image;
       }
       mapping[l.id][slot]=p.id;
     });
   }
   return {products,mapping};
 }
 function refreshRefs(){const r=collectRefs();refs=r.products;lookMap=r.mapping;}
 function storeProducts(){return personal.products||[];}
 function plans(){return personal.plans||[];}
 function products(){return [...storeProducts(),...refs];}
 function getProduct(id){return products().find(x=>x.id===id);}
 function canSlot(p,s){return p.slot===s||p.allows?.includes(s)||(p.slot==="top"&&s==="inner")||(p.slot==="inner"&&s==="top");}
 function styleMatches(a,b){return !b||a===b||(["復古工裝","戶外機能","戶外工裝"].includes(a)&&["復古工裝","戶外機能","戶外工裝"].includes(b));}
 function readProfile(){return Object.fromEntries(profileNames.map(n=>[n,el("studio-"+n).value]));}
 function applyProfile(p={}){for(const n of profileNames){const node=el("studio-"+n);node.value=p[n]??(n==="source"?"all":"");if(n==="source"&&!node.value)node.value="all";}}
 function measureValid(profile){const bounds={height:[100,230],shoulder:[25,80],chest:[45,180],waist:[40,180]};return Object.entries(bounds).every(([k,[min,max]])=>!profile[k]||(Number.isFinite(Number(profile[k]))&&Number(profile[k])>=min&&Number(profile[k])<=max));}
 function preferenceScore(l,profile){
   let score=0,matched=0,total=0;
   for(const [chosen,ok,weight] of [[profile.style,styleMatches(l.style,profile.style),8],[profile.occasion,l.occasions.includes(profile.occasion),5],[profile.season,seasonMatches(l,profile.season),5],[profile.color,(l.colors.includes(profile.color)||l.items.some((n,i)=>inferColor(n,l,i)===profile.color)),4],[profile.fit,normal(l.note).includes(normal(profile.fit)),2]]){
     if(chosen){total++;if(ok){score+=weight;matched++;}}
   }
   return {score,matched,total};
 }
 function rankedLooks(profile,lookList=allLooks()){
   return lookList.map(l=>({l,...preferenceScore(l,profile)})).sort((a,b)=>b.score-a.score||a.l.id.localeCompare(b.l.id));
 }
 function storeAlternative(ref,slot,profile,used){
   return storeProducts().filter(p=>canSlot(p,slot)&&!used.has(p.id))
   .map(p=>({p,score:(p.reference===ref.id?18:0)+(normal(p.name)===normal(ref.name)?13:0)+(p.type===ref.type?8:0)+(p.color===ref.color?5:0)+(profile.fit&&p.fit===profile.fit?3:0)+(profile.style&&styleMatches(p.style,profile.style)?2:0)}))
   .filter(x=>x.score>=8).sort((a,b)=>b.score-a.score||a.p.name.localeCompare(b.p.name))[0]?.p;
 }
 function selectionFor(l,profile){
   const mapping=lookMap[l.id]||{},result={},used=new Set();
   for(const [slot,refId] of Object.entries(mapping)){
     const ref=getProduct(refId);if(!ref)continue;
     let p=profile.source==="ref"?ref:storeAlternative(ref,slot,profile,used);
     if(!p&&profile.source!=="store")p=ref;
     if(p){used.add(p.id);result[slot]={product:p};}
   }
   return result;
 }
 function currentProduct(entry){return entry&&(getProduct(entry.product.id)||entry.product);}
 function sourceLabel(p){return p.source==="ref"?"圖鑑參考":"店內單品";}
 function safePic(p){return validImage(p.image)&&p.image?'<img src="'+attr(p.image)+'" alt="'+attr(p.name)+'" loading="lazy">':'<div class="studio-no-photo">未提供照片</div>';}
 function selectionCount(){return Object.keys(selected).length;}
 function referenceForSelection(){
   const entries=Object.entries(selected);if(!entries.length)return null;
   let best;
   for(const l of allLooks()){
     const mapping=lookMap[l.id]||{};let exact=0,related=0,score=0;
     for(const [slot,e] of entries){const p=currentProduct(e),ref=getProduct(mapping[slot]);if(!ref)continue;
       if(p.id===ref.id||p.reference===ref.id||normal(p.name)===normal(ref.name)){exact++;score+=14;}
       else if(p.type===ref.type){related++;score+=5;if(p.color===ref.color)score+=3;}
       else if(p.color===ref.color){related++;score+=2;}
     }
     if(!best||score>best.score)best={l,score,exact,related,total:Object.keys(mapping).length};
   }
   return best?.score>0?best:null;
 }
 function studioFeedback(msg){lastStatus=msg;el("studio-feedback").textContent=msg;}
 function drawSlots(){
   el("studio-slots").innerHTML=slots.map(([slot,label])=>{
     const e=selected[slot],p=currentProduct(e),removed=p?.source==="store"&&!getProduct(p.id);
     return '<article class="studio-slot '+(p?"filled":"")+'" data-slot="'+slot+'"><div class="slot-title"><strong>'+label+'</strong>'+(p?'<button class="text-button slot-remove" data-studio-remove="'+slot+'" aria-label="移除'+label+'">移除</button>':'')+'</div>'+
     (p?'<button class="slot-image" data-studio-pick="'+slot+'" aria-label="更換'+label+'">' +safePic(p).replace('loading="lazy"','loading="eager"')+'</button><div class="slot-info"><strong>'+esc(p.name)+'</strong><small>'+esc(sourceLabel(p))+' · '+esc(p.color)+'</small>'+(removed?'<small class="removed-product">單品已移除，保留原方案資料</small>':'')+'<button class="outline slot-button" data-studio-pick="'+slot+'">更換'+label+'</button></div>':
     '<button class="slot-empty" data-studio-pick="'+slot+'"><span>＋</span>選擇'+label+'</button>')+'</article>';
   }).join("");
   ["studio-save","studio-copy","studio-print"].forEach(id=>el(id).disabled=!selectionCount());
 }
 function drawReference(){
   const best=referenceForSelection();
   if(best){const same=Object.keys(selected).length===best.total&&best.exact===best.total;el("studio-reference").innerHTML='<div class="reference-photo"><button class="look-photo" data-detail="'+esc(best.l.id)+'"><img src="'+esc(photoURL(best.l))+'" alt="'+esc(best.l.title)+'的原始全身穿搭"></button><div><h4>'+esc(best.l.title)+'</h4><p>'+ (same?"原始圖鑑整套參考":"相近風格參考："+best.exact+" 件相同或對應單品")+'</p><small>此圖不是即時試穿合成。</small><button class="outline" data-studio-look="'+esc(best.l.id)+'">套用此套</button></div></div>';}
   else el("studio-reference").innerHTML='<div class="reference-empty">選擇單品後，這裡會顯示相近的原始穿搭。</div>';
   const profile=readProfile();
   const r=rankedLooks(profile).map(a=>{
     let overlap=0;
     for(const [s,e] of Object.entries(selected)){const ref=getProduct(lookMap[a.l.id]?.[s]),p=currentProduct(e);if(ref&&(p.id===ref.id||p.reference===ref.id||normal(p.name)===normal(ref.name)||p.type===ref.type&&p.color===ref.color))overlap++;}
     return {...a,overlap,sort:a.score+overlap*12};
   }).filter(a=>a.l.id!==best?.l.id).sort((a,b)=>b.sort-a.sort).slice(0,3);
   el("studio-alternatives").innerHTML='<h4>其他搭配靈感</h4><div class="reference-alternatives">'+r.map(({l,overlap})=>'<article><button class="reference-mini" data-detail="'+esc(l.id)+'"><img src="'+esc(photoURL(l))+'" alt="'+esc(l.title)+'" loading="lazy"></button><div><strong>'+esc(l.title)+'</strong><small>'+esc(l.style)+(overlap?" · "+overlap+" 件相近":"")+'</small><button class="text-button" data-studio-look="'+esc(l.id)+'">套用整套</button></div></article>').join("")+'</div>';
 }
 function renderStudio(){drawSlots();drawReference();}
 function applyLook(id,scroll=true){
   const l=allLooks().find(x=>x.id===id);if(!l)return;
   const profile=readProfile();if(!measureValid(profile)){toast("量身資料超出合理範圍，請檢查。");return;}
   selected=selectionFor(l,profile);lastApplied=id;activePlan="";
   const expected=Object.keys(lookMap[l.id]||{}).length,actual=selectionCount(),usedStore=Object.values(selected).filter(e=>e.product.source==="store").length;
   const missing=expected-actual;
   studioFeedback(actual?(profile.source==="store"?(missing?"已配到 "+actual+" 件店內單品；仍缺 "+missing+" 個位置，請新增單品或手動挑選。":"已以店內單品組合 "+actual+" 件。"):"已套用「"+l.title+"」"+(usedStore?"，其中 "+usedStore+" 件為店內單品。":"的圖鑑單品。")):"目前沒有符合的店內單品，請先新增單品或改用圖鑑參考。");
   renderStudio();if(el("detail").open)el("detail").close();if(scroll)el("studio").scrollIntoView({behavior:"smooth"});
 }
 function recommend(next=false){
   const p=readProfile();if(!measureValid(p))return toast("量身資料超出合理範圍，請檢查。");
   const ranked=rankedLooks(p);if(!ranked.length)return;
   if(next)alternateIndex=(alternateIndex+1)%ranked.length;else alternateIndex=0;
   const r=ranked[alternateIndex];applyLook(r.l.id,false);lastApplied=r.l.id;
   if(r.total&&r.matched<r.total)studioFeedback(lastStatus+" 原始圖鑑符合 "+r.matched+"/"+r.total+" 項需求，屬最接近的搭配建議。");
 }
 function productCard(p,mode){
   const pick=mode==="picker",label=sourceLabel(p);
   return '<article class="product-card"><div class="product-photo">'+safePic(p)+'</div><div class="product-content"><span class="product-source">'+esc(label)+'</span><h3>'+esc(p.name)+'</h3><p>'+esc([slotNames[p.slot],p.color,p.type,p.sku].filter(Boolean).join(" · "))+'</p>'+
    (pick?'<button class="primary" data-picker-choose="'+esc(p.id)+'">選用單品</button>':'<div class="product-actions"><button class="primary" data-product-use="'+esc(p.id)+'">加入搭配</button>'+(p.source==="ref"?'<button class="text-button" data-product-copy="'+esc(p.id)+'">轉入店內</button>':'<button class="text-button" data-product-edit="'+esc(p.id)+'">編輯</button><button class="text-button" data-product-delete="'+esc(p.id)+'">刪除</button>')+'</div>')+'</div></article>';
 }
 function matchesQuery(p,q){const text=normal([p.name,p.sku,p.type,p.color,p.brand,p.material,p.style,p.note].join(" "));return words(q).every(w=>text.includes(w));}
 function filterProducts({query="",source="all",slot="",color="",}={}){
   return products().filter(p=>(source==="all"||p.source===source)&&(!slot||canSlot(p,slot))&&(!color||p.color===color)&&matchesQuery(p,query));
 }
 function renderProducts(){
   const found=filterProducts({query:el("product-search").value,source:el("product-source").value,slot:el("product-slot").value,color:el("product-color").value});
   el("product-count").textContent="共 "+found.length+" 件符合條件 · "+storeProducts().length+" 件店內單品";
   el("product-grid").innerHTML=found.length?found.slice(0,productLimit).map(p=>productCard(p,"list")).join(""):'<p class="studio-empty">找不到符合條件的單品。請修改篩選或新增單品。</p>';
   el("product-more").hidden=found.length<=productLimit;
 }
 function renderPicker(){
   const found=filterProducts({query:el("picker-search").value,source:el("picker-source").value,slot:pickerSlot});
   found.sort((a,b)=>Number(b.source==="store")-Number(a.source==="store"));
   el("picker-count").textContent=found.length+" 件可選配。";
   el("picker-grid").innerHTML=found.length?found.map(p=>productCard(p,"picker")).join(""):'<div class="studio-empty">目前無符合條件的單品。<br><button class="primary" data-picker-create="'+pickerSlot+'">新增'+slotNames[pickerSlot]+'單品</button></div>';
 }
 function openPicker(slot){
   pickerSlot=slot;el("picker-heading").textContent="選擇"+slotNames[slot];el("picker-search").value="";el("picker-source").value=readProfile().source;renderPicker();el("picker-dialog").showModal();
 }
 function choose(p,slot){
   if(!p||!canSlot(p,slot)){toast("此單品不適用於此位置。");return;}
   for(const k of Object.keys(selected))if(k!==slot&&selected[k].product.id===p.id)delete selected[k];selected[slot]={product:p};lastApplied="";
   studioFeedback("已加入 "+p.name+(p.source==="ref"?"（圖鑑參考）。":"。"));
   renderStudio();
 }
 function addFromLibrary(id){const p=getProduct(id);if(!p)return;let slot=p.slot;if(selected[slot]&&slot==="top"&&canSlot(p,"inner")&&!selected.inner)slot="inner";choose(p,slot);el("studio").scrollIntoView({behavior:"smooth"});}
 function resetStudio(){
   selected={};activePlan="";lastApplied="";alternateIndex=0;applyProfile({});studioFeedback("可依客人需求推薦一整套，或直接選擇任一單品位置。");renderStudio();
 }
 function openProduct(id,copy=false,createSlot=""){
   if(!requireReady())return;pendingPickSlot=createSlot;
   const f=el("product-form"),p=id?getProduct(id):null;f.reset();f.elements.id.value="";f.elements.reference.value="";el("product-heading").textContent=p?(copy?"轉入店內單品":"編輯店內單品"):"新增店內單品";
   if(p){fillForm(f,{...p,id:copy?"":p.id,reference:copy?p.id:p.reference||"",sku:copy?"":p.sku,slot:p.slot});}
   if(!p)f.elements.color.value="其他";
   if(createSlot){f.elements.slot.value=createSlot;if(createSlot==="accessory")f.elements.type.value="配件";}
   el("product-photo-note").textContent=p?.image?"保留目前照片；上傳新檔可替換。":"可上傳單品照片，僅儲存在本機。";
   f.querySelector(".form-error").textContent="";el("product-dialog").showModal();
 }
 function submitProduct(e){
   e.preventDefault();if(!requireReady())return;
   submitForm(e.currentTarget,async fd=>{
     const name=textVal(fd,"name"),sku=textVal(fd,"sku"),id=textVal(fd,"id"),reference=textVal(fd,"reference");
     const old=storeProducts().find(p=>p.id===id),ref=refs.find(p=>p.id===reference);
     if(!name)throw Error("請輸入單品名稱。");if(sku&&storeProducts().some(p=>p.id!==id&&p.sku.toLowerCase()===sku.toLowerCase()))throw Error("單品編號已存在。");
     const image=await Storage.image(fd.get("photo"),900),slot=textVal(fd,"slot"),type=textVal(fd,"type"),allows=[slot];
     if(["襯衫","丹寧襯衫"].includes(type))allows.push("outer","top","inner");else if(["T恤","帽T","毛衣","Polo衫"].includes(type))allows.push("top","inner");
     const p={id:old?.id||idFor("product"),source:"store",reference:old?.reference||ref?.id||"",name,sku,slot,allows:[...new Set(allows)],type,color:textVal(fd,"color"),fit:textVal(fd,"fit"),style:textVal(fd,"style"),season:textVal(fd,"season"),brand:textVal(fd,"brand"),material:textVal(fd,"material"),image:image||old?.image||ref?.image||"",note:textVal(fd,"note")};
     await persist({...personal,products:[...storeProducts().filter(x=>x.id!==p.id),p]});el("product-source").value="store";productLimit=24;renderProducts();if(pendingPickSlot){choose(p,pendingPickSlot);pendingPickSlot="";el("studio").scrollIntoView({behavior:"smooth"});}
   });
 }
 function snapshotSelection(){
   return Object.fromEntries(Object.entries(selected).map(([slot,e])=>[slot,{product:{...currentProduct(e)}}]));
 }
 function currentPlanInfo(){
   const p=plans().find(x=>x.id===activePlan);
   return {title:p?.title||((allLooks().find(x=>x.id===lastApplied)?.title||"自訂穿搭")+"方案"),client:p?.client||"",note:p?.note||"",profile:readProfile(),selection:snapshotSelection(),reference:referenceForSelection()?.l.id||""};
 }
 function openPlan(){if(!requireReady()||!selectionCount())return;const f=el("plan-form"),x=currentPlanInfo();f.reset();fillForm(f,x);el("plan-heading").textContent=activePlan?"編輯搭配方案":"儲存搭配方案";f.querySelector(".form-error").textContent="";el("plan-dialog").showModal();}
 function submitPlan(e){
   e.preventDefault();if(!requireReady()||!selectionCount())return;
   submitForm(e.currentTarget,async fd=>{
     const title=textVal(fd,"title"),profile=readProfile();if(!title)throw Error("請輸入方案名稱。");if(!measureValid(profile))throw Error("量身資料超出合理範圍。");
     const p={...currentPlanInfo(),id:activePlan||idFor("plan"),title,client:textVal(fd,"client"),note:textVal(fd,"note"),updated:new Date().toISOString()};
     await persist({...personal,plans:[...plans().filter(x=>x.id!==p.id),p]});activePlan=p.id;studioFeedback("方案「"+p.title+"」已儲存。");
   });
 }
 function planCard(p){
   const list=Object.entries(p.selection);
   return '<article class="plan-card"><div class="plan-previews">'+list.slice(0,4).map(([s,e])=>'<div>'+safePic(e.product)+'</div>').join("")+'</div><div class="plan-card-body"><h3>'+esc(p.title)+'</h3><p>'+esc([p.client,p.profile.style,p.profile.occasion,p.profile.season].filter(Boolean).join(" · ")||"自訂搭配")+'</p><p>'+list.length+' 件單品 · '+esc(new Date(p.updated).toLocaleDateString("zh-TW"))+'</p><div class="product-actions"><button class="primary" data-plan-load="'+attr(p.id)+'">載入搭配</button><button class="outline" data-plan-print="'+attr(p.id)+'">列印</button><button class="text-button" data-plan-copy="'+attr(p.id)+'">複製清單</button><button class="text-button" data-plan-delete="'+attr(p.id)+'">刪除</button></div></div></article>';
 }
 function renderPlans(){
   const list=[...plans()].sort((a,b)=>b.updated.localeCompare(a.updated));
   el("plan-list").innerHTML=list.length?list.map(planCard).join(""):'<div class="studio-empty">尚未儲存搭配方案。完成配置後，點「儲存方案」。</div>';
 }
 function loadPlan(id){
   const p=plans().find(x=>x.id===id);if(!p)return;activePlan=p.id;selected=structuredClone(p.selection);applyProfile(p.profile);lastApplied=p.reference;
   studioFeedback("已載入「"+p.title+"」。已移除的單品會保留原方案資料。");renderStudio();el("studio").scrollIntoView({behavior:"smooth"});
 }
 async function deleteRecord(kind,id){
   if(!requireReady())return;const list=kind==="plan"?plans():storeProducts(),x=list.find(z=>z.id===id);if(!x)return;
   if(!confirm("確定刪除「"+(x.title||x.name)+"」？"))return;
   try{await persist({...personal,[kind==="plan"?"plans":"products"]:list.filter(z=>z.id!==id)});if(kind==="plan"&&activePlan===id)activePlan="";toast("已刪除");}catch(e){toast("刪除失敗："+e.message);}
 }
 function planText(p){
   const lines=[p.title,p.client?"客人："+p.client:"",["style","occasion","season","fit","size"].map(k=>p.profile[k]).filter(Boolean).join(" · "),...Object.entries(p.selection).map(([s,e])=>slotNames[s]+"："+e.product.name+(e.product.sku?" / "+e.product.sku:"")),p.note?"備註："+p.note:""];
   return lines.filter(Boolean).join("\n");
 }
 async function copyPlan(p){
   try{await navigator.clipboard.writeText(planText(p));toast("已複製搭配清單。");}catch{toast("瀏覽器未允許複製，請改用列印搭配卡。");}
 }
 async function printPlan(p){
   const ref=allLooks().find(l=>l.id===p.reference),list=Object.entries(p.selection);
   el("print-sheet").innerHTML='<div class="print-header"><div><p>STYLE ATLAS</p><h1>'+esc(p.title)+'</h1><p>'+esc([p.client,p.profile.style,p.profile.occasion,p.profile.season,p.profile.fit,p.profile.size].filter(Boolean).join(" · "))+'</p></div></div><div class="print-layout">'+(ref?'<div class="print-ref"><img src="'+esc(photoURL(ref))+'" alt="原圖參考"><p>原圖參考（非即時試穿）</p></div>':'')+'<div class="print-items">'+list.map(([s,e])=>'<article>'+safePic(e.product)+'<div><small>'+slotNames[s]+'</small><strong>'+esc(e.product.name)+'</strong><p>'+esc([e.product.color,e.product.sku].filter(Boolean).join(" · "))+'</p></div></article>').join("")+'</div></div>'+(p.note?'<p>備註：'+esc(p.note)+'</p>':'');
   document.body.classList.add("printing-plan");const imgs=[...el("print-sheet").querySelectorAll("img")];for(const img of imgs)img.loading="eager";await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));window.print();
 }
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
 function init(){
   const setOptions=(id,values)=>{el(id).innerHTML+=optionHTML(values);};
   setOptions("studio-style",studioStyles);setOptions("studio-occasion",occasions);setOptions("studio-color",colors);setOptions("product-color",colors);
   const slotOptions=slots.map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join("");el("product-slot").innerHTML+=slotOptions;
   const f=el("product-form");f.elements.slot.innerHTML=slotOptions;f.elements.color.innerHTML=optionHTML(colors);f.elements.type.innerHTML='<option value="">選擇類型</option>'+optionHTML(itemTypes);f.elements.style.innerHTML+=optionHTML(studioStyles);
   el("studio-auto").addEventListener("click",()=>recommend(false));el("studio-another").addEventListener("click",()=>recommend(true));el("studio-reset").addEventListener("click",resetStudio);
   el("studio-save").addEventListener("click",openPlan);el("studio-copy").addEventListener("click",()=>copyPlan(currentPlanInfo()));el("studio-print").addEventListener("click",()=>printPlan(currentPlanInfo()));
   for(const k of profileNames)el("studio-"+k).addEventListener("change",()=>{alternateIndex=0;drawReference();});
   ["product-source","product-slot","product-color"].forEach(id=>el(id).addEventListener("change",()=>{productLimit=24;renderProducts();}));
   el("product-search").addEventListener("input",()=>{productLimit=24;renderProducts();});
   el("product-reset").addEventListener("click",()=>{el("product-search").value="";el("product-source").value="all";["product-slot","product-color"].forEach(id=>el(id).value="");productLimit=24;renderProducts();});
   el("product-more").addEventListener("click",()=>{productLimit+=24;renderProducts();});
   el("picker-search").addEventListener("input",renderPicker);el("picker-source").addEventListener("change",renderPicker);
   el("add-product").addEventListener("click",()=>openProduct());el("product-form").addEventListener("submit",submitProduct);el("plan-form").addEventListener("submit",submitPlan);
   document.addEventListener("click",e=>{
     const b=e.target.closest("button");if(!b)return;const d=b.dataset;
     if(d.studioPick)return openPicker(d.studioPick);
     if(d.studioRemove){delete selected[d.studioRemove];lastApplied="";studioFeedback("已移除"+slotNames[d.studioRemove]+"。");renderStudio();return;}
     if(d.studioLook)return applyLook(d.studioLook);
     if(d.pickerCreate){el("picker-dialog").close();return openProduct(undefined,false,d.pickerCreate);}
     if(d.pickerChoose){choose(getProduct(d.pickerChoose),pickerSlot);el("picker-dialog").close();return;}
     if(d.productUse)return addFromLibrary(d.productUse);
     if(d.productCopy)return openProduct(d.productCopy,true);
     if(d.productEdit)return openProduct(d.productEdit);
     if(d.productDelete)return deleteRecord("product",d.productDelete);
     if(d.planLoad)return loadPlan(d.planLoad);
     if(d.planDelete)return deleteRecord("plan",d.planDelete);
     if(d.planCopy){const p=plans().find(x=>x.id===d.planCopy);if(p)copyPlan(p);}
     if(d.planPrint){const p=plans().find(x=>x.id===d.planPrint);if(p)printPlan(p);}
   });
   document.addEventListener("atlas:personal-updated",()=>{refreshRefs();renderStudio();renderProducts();renderPlans();});
   window.addEventListener("afterprint",()=>document.body.classList.remove("printing-plan"));
   refreshRefs();resetStudio();renderProducts();renderPlans();
 }
 return {init,validateBackup,collectRefs,detectSlot,inferType,inferColor,preferenceScore,rankedLooks,filterProducts,refreshRefs,selectionFor,styles:studioStyles,slotNames};
})();
Studio.init();
