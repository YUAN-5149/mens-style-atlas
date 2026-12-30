"use strict";
const Storage = (() => {
  let promise;
  const empty = () => ({wardrobe:[], outfits:[], products:[], plans:[]});
  function db() {
    if (!promise) promise = new Promise((resolve, reject) => {
      const req = indexedDB.open("mens-style-atlas-personal", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("state");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return promise;
  }
  async function get() {
    const conn = await db();
    return new Promise((resolve, reject) => {
      const req = conn.transaction("state").objectStore("state").get("personal");
      req.onsuccess = () => resolve({...empty(),...(req.result || {})});
      req.onerror = () => reject(req.error);
    });
  }
  async function save(state) {
    const conn = await db();
    return new Promise((resolve, reject) => {
      const tx = conn.transaction("state", "readwrite");
      tx.objectStore("state").put(state,"personal");
      tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error);
    });
  }
  async function image(file, max=1200) {
    if (!file || !file.size) return "";
    if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 20*1024*1024) throw Error("請選擇 20 MB 以下的 JPG、PNG 或 WebP 照片。");
    const bitmap = await createImageBitmap(file);
    try {
      const ratio = Math.min(1,max/Math.max(bitmap.width,bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1,Math.round(bitmap.width*ratio));
      canvas.height = Math.max(1,Math.round(bitmap.height*ratio));
      canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
      return canvas.toDataURL("image/webp",.85);
    } finally { bitmap.close(); }
  }
  const isImage = value => typeof value==="string" && value.length<=4_000_000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value);
  return {get,save,image,isImage,empty};
})();
