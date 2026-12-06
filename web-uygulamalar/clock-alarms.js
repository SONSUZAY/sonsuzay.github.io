/* Zaman Araçları V1.1.0 — local wall-clock alarms, no background service. */
(function(root){"use strict";
const KEY="sonsuzay-clock-alarms-v1",MAX=30,GRACE=90000;
function validTime(s){return typeof s==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);}
function nextAt(time,now=Date.now()){
 if(!validTime(time)||!Number.isFinite(now))return null;
 const [h,m]=time.split(":").map(Number),d=new Date(now);d.setHours(h,m,0,0);
 if(d.getTime()<=now){d.setDate(d.getDate()+1);d.setHours(h,m,0,0);}
 return d.getTime();
}
function normalize(rows){if(!Array.isArray(rows))return [];const seen=new Set();return rows.filter(a=>a&&typeof a.id==="string"&&a.id.length>0&&a.id.length<=100&&validTime(a.time)&&!seen.has(a.id)&&(seen.add(a.id),true)).slice(0,MAX).map(a=>({id:a.id,time:a.time,label:typeof a.label==="string"?a.label.slice(0,60):"",daily:a.daily===true,enabled:a.enabled===true,at:Number.isFinite(a.at)&&a.at>0?a.at:null}));}
function load(){try{return {rows:normalize(JSON.parse(root.localStorage.getItem(KEY)||"[]")),ok:true};}catch{return {rows:[],ok:false};}}
function save(rows){try{root.localStorage.setItem(KEY,JSON.stringify(normalize(rows)));return true;}catch{return false;}}
function advance(rows,now=Date.now()){
 const due=[],missed=[];let changed=false;
 const next=rows.map(a=>{
  if(!a.enabled)return a;
  if(!Number.isFinite(a.at)){changed=true;return {...a,at:nextAt(a.time,now)};}
  if(a.at>now)return a;
  (now-a.at<=GRACE?due:missed).push(a);changed=true;
  return {...a,enabled:a.daily,at:a.daily?nextAt(a.time,now):null};
 });
 return {rows:next,due,missed,changed};
}
root.SayClockAlarms={KEY,MAX,GRACE,validTime,nextAt,normalize,load,save,advance};
})(window);