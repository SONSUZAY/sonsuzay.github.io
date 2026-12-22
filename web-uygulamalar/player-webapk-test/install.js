/* Isolated WebAPK test installation choices. */
(() => {
  let deferred=null;
  const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  const trigger=document.getElementById("openInstall");
  const panel=document.createElement("section");
  panel.hidden=true;
  panel.setAttribute("role","dialog");
  panel.setAttribute("aria-label","Kurulum seçenekleri");
  Object.assign(panel.style,{position:"fixed",top:"max(16px, env(safe-area-inset-top))",left:"50%",transform:"translateX(-50%)",width:"min(420px, calc(100% - 28px))",zIndex:"10000",background:"#172640",color:"#f2f6ff",border:"1px solid #6884b7",borderRadius:"16px",padding:"16px",boxShadow:"0 8px 32px #0008",font:"14px system-ui,sans-serif",textAlign:"left"});
  const title=document.createElement("strong");title.textContent="Media Player · Kurulum seçenekleri";
  const hint=document.createElement("p");hint.style.lineHeight="1.5";hint.setAttribute("role","status");
  const actions=document.createElement("div");Object.assign(actions.style,{display:"grid",gap:"8px"});
  function button(label,handler){
    const b=document.createElement("button");b.type="button";b.textContent=label;
    Object.assign(b.style,{background:"#c2d2ff",color:"#10213f",font:"600 14px system-ui",padding:"10px 12px",border:"0",borderRadius:"8px",cursor:"pointer",minHeight:"44px"});
    b.addEventListener("click",handler);actions.append(b);return b;
  }
  const install=button("WebAPK olarak yükle",async()=>{
    if(!deferred){hint.textContent="Chrome menüsü (⋮) → Yükle ve kısayol oluştur → Yükle. Android paketi oluşturulabilmesi tarayıcı ve cihaza bağlıdır.";return;}
    const p=deferred;deferred=null;install.disabled=true;
    try{await p.prompt();const result=await p.userChoice;
      hint.textContent=result.outcome==="accepted"?"Yükleme onaylandı. Android Ayarlar → Uygulamalar listesinde Player Test'i kontrol et.":"Yükleme iptal edildi.";
    }catch{hint.textContent="Chrome menüsünden yüklemeyi deneyebilirsin.";}
    finally{install.disabled=standalone();}
  });
  const shortcut=button("Web kısayolu olarak ekle",()=>{
    hint.textContent="Chrome menüsü (⋮) → Yükle ve kısayol oluştur → Kısayol oluştur → Ekle. Kısayol tarayıcıda açılır.";
  });
  button("Kapat",()=>{panel.hidden=true;trigger?.focus();});
  panel.append(title,hint,actions);document.body.append(panel);
  function show(){
    const isInstalled=standalone();install.hidden=isInstalled;shortcut.hidden=isInstalled;
    hint.textContent=isInstalled?"Bağımsız uygulama görünümünde çalışıyor. WebAPK olduğunu Android Ayarlar → Uygulamalar bölümünden doğrulayabilirsin.":"WebAPK gerçek bir Android paketi olarak kurulabilir; kısayol ise tarayıcıda açılır. Tarayıcı kurulumu yönetir.";
    panel.hidden=false;
  }
  trigger?.addEventListener("click",show);
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;});
  window.addEventListener("appinstalled",()=>{deferred=null;install.hidden=true;hint.textContent="Kurulum bildirimi alındı. Android Ayarlar → Uygulamalar bölümünden kontrol et.";});
  if(new URLSearchParams(location.search).get("install")==="1")show();
  if("serviceWorker" in navigator&&location.protocol==="https:"){
    navigator.serviceWorker.register("/web-uygulamalar/player-webapk-test/sw.js",{scope:"/web-uygulamalar/player-webapk-test/"}).catch(()=>{if(!panel.hidden)hint.textContent="Çevrimdışı hazırlık tamamlanamadı. Bağlantını kontrol et.";});
  }
})();