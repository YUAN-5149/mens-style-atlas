"use strict";
const $=s=>document.querySelector(s);
const key="mens-style-atlas:favorites:v1";
let favorites=new Set(),category="全部",visible=[],toastTimer;
try{const saved=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(saved))favorites=new Set(saved.filter(id=>LOOKS.some(l=>l.id===id)));}catch{}
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 4.8a5.4 5.4 0 0 0-7.6 0L12 5.7l-.9-.9a5.4 5.4 0 0 0-7.6 7.6L12 21l8.5-8.6a5.4 5.4 0 0 0 0-7.6Z"/></svg>';
function photo(look, clickable = true) {
  const image = `<img src="assets/portraits/${look.id}.webp?v=3" alt="${look.title}全身穿搭：${look.items.join('、')}" loading="lazy">`;
  return clickable
    ? `<button class="look-photo" data-detail="${look.id}" aria-label="查看${look.title}">${image}</button>`
    : `<div class="look-photo">${image}</div>`;
}

function itemImage(look, index) {
  return `assets/details/${look.id}-${index}.webp`;
}

function itemThumbnails(look) {
  return `<ul class="item-thumbnails" aria-label="${look.title}的單品">${look.items.map((item, index) => `
    <li><button type="button" data-item-look="${look.id}" data-item-index="${index}" aria-label="放大${item}">
      <img src="${itemImage(look, index)}" alt="" loading="lazy">
      <span>${item}</span>
    </button></li>`).join('')}</ul>`;
}

function openItem(lookId, index) {
  const look = LOOKS.find(entry => entry.id === lookId);
  const item = look?.items[index];
  if (!item) return;
  $('#item-title').textContent = item;
  $('#item-look').textContent = look.title;
  const image = $('#item-image');
  image.src = itemImage(look, index);
  image.alt = item;
  $('#item-dialog').showModal();
}

function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2600);}
function toggle(id){favorites.has(id)?favorites.delete(id):favorites.add(id);let ok=true;try{localStorage.setItem(key,JSON.stringify([...favorites]));}catch{ok=false;}render();if($('#detail').open){const b=$('#detail-body [data-save]');if(b){b.textContent=favorites.has(id)?'已收藏 · 取消收藏':'收藏這套穿搭';b.setAttribute('aria-pressed',String(favorites.has(id)));}}toast(ok?(favorites.has(id)?'已加入我的收藏':'已取消收藏'):'瀏覽器無法保存收藏，本次開啟期間仍可使用。');}
function render(){
const q=$('#search').value.trim().toLowerCase().split(/\s+/).filter(Boolean),s=$('#style-filter').value,o=$('#occasion-filter').value,c=$('#color-filter').value,only=$('#saved-only').checked;
visible=LOOKS.filter(l=>(category==='全部'||l.category===category)&&(!s||l.style===s)&&(!o||l.occasions.includes(o))&&(!c||l.colors.includes(c))&&(!only||favorites.has(l.id))&&q.every(t=>[l.title,l.style,l.category,l.season,...l.items,...l.colors,...l.occasions].join(' ').toLowerCase().includes(t)));
$('#result-count').textContent='共 '+visible.length+' 套穿搭'+(category==='全部'?'':' · '+category+'系列');
$('#saved-count').textContent=favorites.size;
$('#empty').hidden=visible.length>0;
$('#surprise').disabled=!visible.length;
$('#cards').innerHTML=visible.map(l=>'<article class="card"><div class="card-visual"><div class="photo-wrap">'+photo(l)+'<span class="photo-caption">'+l.style+'</span><button class="favorite" data-save="'+l.id+'" aria-label="'+(favorites.has(l.id)?'取消收藏':'收藏')+l.title+'" aria-pressed="'+favorites.has(l.id)+'">'+heart+'</button></div>'+itemThumbnails(l)+'</div><div class="card-body"><p class="card-topline">'+BOARDS[l.board].en+' / '+l.category+'系列</p><h3><button data-detail="'+l.id+'">'+l.title+'</button></h3><p class="formula">'+l.items.join(' ＋ ')+'</p><div class="card-bottom"><div class="tags"><span>'+l.occasions[0]+'</span><span>'+l.season+'</span></div><div class="swatches" aria-label="配色：'+l.colors.join('、')+'">'+l.colors.slice(0,4).map(c=>'<i style="--color:'+COLOR_MAP[c]+'" title="'+c+'"></i>').join('')+'</div></div></div></article>').join('');
document.querySelectorAll('[data-category]').forEach(b=>{const active=b.dataset.category===category;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
}
function reset(){category='全部';$('#search').value='';['style','occasion','color'].forEach(k=>$('#'+k+'-filter').value='');$('#saved-only').checked=false;render();}
function setCategory(c){category=c;render();}
function openDetail(id){const l=LOOKS.find(x=>x.id===id);if(!l)return;
$('#detail-body').innerHTML='<div class="detail-image">'+photo(l,false)+itemThumbnails(l)+'</div><div class="detail-copy"><p class="eyebrow">'+BOARDS[l.board].en+' / '+l.style+'</p><h2 id="detail-title">'+l.title+'</h2><p>'+l.colors.join(' × ')+'</p><h3>這套怎麼搭</h3><ul>'+l.items.map(i=>'<li>'+i+'</li>').join('')+'</ul><h3>穿搭重點</h3><p class="detail-notes">'+l.note+'</p><div class="detail-tags">'+l.occasions.join(' · ')+' / '+l.season+'</div><button class="primary" data-save="'+l.id+'" aria-pressed="'+favorites.has(id)+'">'+(favorites.has(id)?'已收藏 · 取消收藏':'收藏這套穿搭')+'</button><a href="'+BOARDS[l.board].src+'" target="_blank" rel="noopener">查看完整原圖</a></div>';
$('#detail').showModal();
}
document.addEventListener('click',e=>{
const b=e.target.closest('button');if(!b)return;
if(b.dataset.itemLook){openItem(b.dataset.itemLook,Number(b.dataset.itemIndex));return;}
if(b.dataset.save){toggle(b.dataset.save);return;}
if(b.dataset.detail){openDetail(b.dataset.detail);return;}
if(b.dataset.category){setCategory(b.dataset.category);return;}
if(b.dataset.board){const board=BOARDS[b.dataset.board];$('#board-title').textContent=board.title;$('#board-image').src=board.src;$('#board-image').alt=board.title;$('#board-original').href=board.src;$('#board-dialog').showModal();return;}
if(b.classList.contains('dialog-close'))b.closest('dialog').close();
});
$('#search').addEventListener('input',render);
['style-filter','occasion-filter','color-filter','saved-only'].forEach(id=>$('#'+id).addEventListener('change',render));
$('#reset').addEventListener('click',reset);$('#empty-reset').addEventListener('click',reset);
$('#hero-work').addEventListener('click',()=>{reset();setCategory('工裝');$('#catalog').scrollIntoView({behavior:'smooth'});});
$('#nav-saved').addEventListener('click',()=>{reset();$('#saved-only').checked=true;render();$('#catalog').scrollIntoView({behavior:'smooth'});});
$('#surprise').addEventListener('click',()=>{if(visible.length)openDetail(visible[Math.floor(Math.random()*visible.length)].id);});
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
window.addEventListener('storage',e=>{if(e.key===key){try{const values=JSON.parse(e.newValue||'[]');if(Array.isArray(values)){favorites=new Set(values.filter(id=>LOOKS.some(l=>l.id===id)));render();}}catch{}}});
render();