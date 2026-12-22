/* Player V1.1.2 — read-only directory selection and optional local handle storage. */
(function(root){
"use strict";
const audioExt=/\.(mp3|m4a|aac|flac|ogg|oga|opus|wav|wave|webm|aif|aiff|wma|amr|mp4|mka)$/i;
function isAudio(file){const type=file.type||"";return /^audio\//i.test(type)||(!/^video\//i.test(type)&&audioExt.test(file.name||""));}
const filePaths=new WeakMap();
function identity(file){return {path:filePaths.get(file)||file.webkitRelativePath||file.name,size:file.size,modified:file.lastModified};}
function sameTrack(file,ref){if(!ref)return false;const a=identity(file);return a.path===ref.path&&a.size===ref.size&&a.modified===ref.modified;}
async function collect(handle,valid=()=>true){
 const files=[],stack=[{dir:handle,depth:0,path:""}];let entries=0,skipped=0;
 while(stack.length){const {dir,depth,path}=stack.pop();for await(const item of dir.values()){
   if(!valid())throw Error("Tarama iptal edildi.");
   if(++entries>30000)throw Error("Klasör çok büyük (30.000 öğe sınırı). Daha küçük bir klasör seç.");
   if(item.kind==="directory"){if(depth>=32){skipped++;continue;}stack.push({dir:item,depth:depth+1,path:path+item.name+"/"});}
   else if(item.kind==="file"){try{const file=await item.getFile();if(isAudio(file)){if(files.length>=10000)throw Object.assign(Error("10.000 müzik sınırı aşıldı. Daha küçük bir klasör seç."),{limit:true});filePaths.set(file,path+file.name);files.push(file);}}catch(e){if(e.limit)throw e;skipped++;}}
 }}
 return {files,skipped};
}
function stored(action,handle,token){return new Promise((resolve,reject)=>{
 if(!root.indexedDB){reject(Error("Yerel depolama desteklenmiyor."));return;}
 let blocked=false;const req=root.indexedDB.open("sonsuzay-player-webapk-test-folders",1);
 req.onupgradeneeded=()=>req.result.createObjectStore("folders");
 req.onerror=()=>reject(req.error);req.onblocked=()=>{blocked=true;reject(Error("Depolama başka bir pencerede açık."));};
 req.onsuccess=()=>{const db=req.result;if(blocked){db.close();return;}let tx;try{tx=db.transaction("folders",(action==="get"||action==="record")?"readonly":"readwrite");const store=tx.objectStore("folders");const read=action==="get"||action==="record";const r=read?store.get("music"):action==="put"?store.put(handle,"music"):store.delete("music");const t=action==="record"?store.get("musicToken"):action==="put"?store.put(token||"legacy","musicToken"):action==="delete"?store.delete("musicToken"):null;tx.oncomplete=()=>{db.close();resolve(action==="record"?{handle:r.result,token:typeof t.result==="string"?t.result:"legacy"}:r.result);};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error||Error("Depolama işlemi başarısız."));};}catch(e){db.close();reject(e);}};
 });}
function pick(){return root.showDirectoryPicker({startIn:"music",mode:"read"});}
root.SayPlayerFolders={isAudio,collect,stored,pick,identity,sameTrack};
})(window);
