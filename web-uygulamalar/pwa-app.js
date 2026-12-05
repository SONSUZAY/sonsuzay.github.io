/* Shared install UX; each app registers its own worker and version. */
(() => {
 const meta=n=>document.querySelector('meta[name="'+n+'"]')?.content;
 const version=meta("say-app-version"),worker=meta("say-app-worker"),scope=meta("say-app-scope");
 if(!version||!worker||!scope)return;
 let prompt=null,installed=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 const requested=new URLSearchParams(location.search).get("install")==="1";
 const panel=document.createElement("section");
 panel.setAttribute("aria-label","Uygulama yükleme ve sürüm bilgisi");
 Object.assign(panel.style,{position:"fixed",top:"max(8px, env(safe-area-inset-top))",left:"50%",transform:"translateX(-50%)",width:"min(420px, calc(100% - 24px))",zIndex:"10000",background:"#172640",color:"#f2f6ff",border:"1px solid #6884b7",borderRadius:"14px",padding:"12px",boxShadow:"0 8px 32px #0008",font:"14px system-ui,sans-serif",textAlign:"left"});
 panel.hidden=true;
 const title=document.createElement("strong");title.textContent="Web uygulaması · v"+version;
 const hint=document.createElement("p");hint.style.margin="8px 0";hint.style.lineHeight="1.45";
 const actions=document.createElement("div");Object.assign(actions.style,{display:"flex",gap:"8px",flexWrap:"wrap"});
 function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;Object.assign(b.style,{background:"#c2d2ff",color:"#10213f",font:"600 14px system-ui",padding:"10px 13px",border:"0",borderRadius:"8px",cursor:"pointer",minHeight:"44px"});b.addEventListener("click",fn);actions.append(b);return b;}
 const install=button("Yükle",async()=>{if(!prompt){hint.textContent="Tarayıcı menüsünde Uygulamayı yükle / Ana ekrana ekle seçeneğini kullan. iPhone: Safari → Paylaş → Ana Ekrana Ekle.";return;}const p=prompt;prompt=null;install.disabled=true;try{await p.prompt();const choice=await p.userChoice;hint.textContent=choice.outcome==="accepted"?"Yükleme onaylandı.":"Yükleme iptal edildi.";if(choice.outcome==="accepted")install.hidden=true;}catch{hint.textContent="Tarayıcı menüsünden yüklemeyi deneyebilirsin.";}finally{install.disabled=false;}});
 const refresh=button("Yenile",()=>location.reload());refresh.hidden=true;
 button("Kapat",()=>{panel.hidden=true;});
 panel.append(title,hint,actions);document.body.append(panel);
 const show=(msg)=>{hint.textContent=msg;panel.hidden=false;};
 if(requested){if(installed){install.hidden=true;show("Uygulama zaten bağımsız pencerede çalışıyor.");}else show("Cihazına ayrı simgeyle ekleyebilirsin. Yükleme desteklenmiyorsa tarayıcı menüsünü kullan.");}
 window.addEventListener("beforeinstallprompt",e=>{if(!requested)return;e.preventDefault();prompt=e;if(!installed)show("Uygulamayı ana ekranına eklemek için Yükle'ye dokun.");});
 window.addEventListener("appinstalled",()=>{installed=true;prompt=null;install.hidden=true;show("Uygulama yüklendi.");});
 if("serviceWorker" in navigator&&location.protocol==="https:"){
   let previous=navigator.serviceWorker.controller?.scriptURL||"",notified=false;
   navigator.serviceWorker.addEventListener("controllerchange",()=>{const now=navigator.serviceWorker.controller?.scriptURL||"";if(previous===now&&now&&now.endsWith(worker)&&!notified){notified=true;install.hidden=true;refresh.hidden=false;show("Yeni sürüm hazır. Uygun olduğunda yenileyebilirsin.");}previous=now;});
   navigator.serviceWorker.register(worker,{scope}).catch(()=>{if(requested)hint.textContent="Çevrimdışı hazırlık tamamlanamadı. İnternet bağlantısını kontrol edip tekrar dene.";});
 }
})();