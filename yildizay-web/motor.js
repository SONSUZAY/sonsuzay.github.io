/* YıldızAY V20 preview browser integration. User and external text is always rendered as text. */
(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const chat=$("chat-container"), input=$("user-input"), send=$("send-btn"), mic=$("mic-btn"), overlay=$("welcome-overlay");
  const get=k=>{try{return localStorage.getItem(k);}catch{return null;}};
  const set=(k,v)=>{try{localStorage.setItem(k,v);}catch{}};
  const remove=k=>{try{localStorage.removeItem(k);}catch{}};
  let profile={};
  try{profile=JSON.parse(get("yildizay-v19-profile")||"{}")||{};}catch{}
  if(typeof profile!=="object"||Array.isArray(profile))profile={};
  if(!profile.name)profile.name=get("yildizay-user")||"";
  const engine=createYildizEngine(profile);
  const lexical=createLexicalLayer();
  let pitch=Number(get("yildizay-pitch")||1.2), rate=Number(get("yildizay-rate")||1.2), battery=null, busy=false;
  pitch=Number.isFinite(pitch)?Math.max(.5,Math.min(2,pitch)):1.2;
  rate=Number.isFinite(rate)?Math.max(.5,Math.min(2,rate)):1.2;
  const speech=window.speechSynthesis;
  function speak(text){
    if(!speech||typeof SpeechSynthesisUtterance!=="function")return;
    const u=new SpeechSynthesisUtterance(String(text).replace(/\*\*/g,""));
    u.lang="tr-TR";u.pitch=pitch;u.rate=rate;
    try{speech.cancel();speech.speak(u);}catch{}
  }
  function message(text,bot=true,link=null,voice=true){
    const div=document.createElement("div");div.className="message "+(bot?"bot-msg":"user-msg");
    const tag=document.createElement("span");tag.className="name-tag "+(bot?"bot-tag":"user-tag");tag.textContent=bot?"YıldızAY":"Siz";
    const body=document.createElement("span");body.className="message-text";body.textContent=String(text);body.style.whiteSpace="pre-wrap";body.style.overflowWrap="anywhere";
    div.append(tag,body);
    if(link){
      try{
        const url=new URL(link.url,location.href);
        if(url.protocol==="https:"||url.protocol==="tel:"||(url.origin===location.origin&&url.protocol===location.protocol)){
          const a=document.createElement("a");a.className="message-action";a.textContent=link.label;a.href=url.href;
          if(url.protocol==="https:"&&url.origin!==location.origin){a.target="_blank";a.rel="noopener noreferrer";}
          div.append(a);
        }
      }catch{}
    }
    chat.append(div);while(chat.children.length>100)chat.firstElementChild.remove();
    chat.scrollTop=chat.scrollHeight;if(bot&&voice)speak(text);
  }
  function store(reset){
    if(reset){remove("yildizay-v19-profile");remove("yildizay-user");remove("yildizay-son-mesaj");}
    else set("yildizay-v19-profile",JSON.stringify(engine.profile()));
  }
  async function json(url){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
    try{const res=await fetch(url,{signal:controller.signal});if(!res.ok)throw Error("HTTP "+res.status);return await res.json();}
    finally{clearTimeout(timer);}
  }
  const weatherCodes={0:"açık",1:"çoğunlukla açık",2:"parçalı bulutlu",3:"kapalı",45:"sisli",48:"kırağılı sis",51:"hafif çisenti",53:"çisenti",55:"yoğun çisenti",56:"donan çisenti",57:"donan çisenti",61:"hafif yağmur",63:"yağmur",65:"şiddetli yağmur",66:"donan yağmur",67:"donan yağmur",71:"hafif kar",73:"kar",75:"yoğun kar",77:"kar taneleri",80:"hafif sağanak",81:"sağanak",82:"şiddetli sağanak",85:"kar sağanağı",86:"yoğun kar sağanağı",95:"gök gürültülü fırtına",96:"dolu olasılıklı fırtına",99:"dolu olasılıklı şiddetli fırtına"};
  async function weather(query,day){
    const geo=new URL("https://geocoding-api.open-meteo.com/v1/search");
    geo.search=new URLSearchParams({name:query,count:"5",language:"tr",format:"json"});
    const g=await json(geo);const places=g.results||[];
    if(!places.length)return {text:"Bu konumu bulamadım. Şehir veya ilçe adını daha açık yazabilirsin."};
    const p=places.find(x=>x.country_code==="TR")||places[0];
    const endpoint=new URL("https://api.open-meteo.com/v1/forecast");
    endpoint.search=new URLSearchParams({latitude:String(p.latitude),longitude:String(p.longitude),current:"temperature_2m,weather_code,wind_speed_10m",daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",timezone:"auto",forecast_days:"2"});
    const data=await json(endpoint);const label=[p.name,p.admin1,p.country].filter((x,i,a)=>x&&a.indexOf(x)===i).join(", ");
    if(day==="tomorrow"){
      const d=data.daily;if(!d||!Number.isFinite(d.temperature_2m_max?.[1]))throw Error("forecast missing");
      return {text:label+" için yarın ("+d.time[1]+") tahmini: "+(weatherCodes[d.weather_code[1]]||"durum belirsiz")+". En düşük "+d.temperature_2m_min[1]+" °C, en yüksek "+d.temperature_2m_max[1]+" °C. "+(Number.isFinite(d.precipitation_probability_max?.[1])?"Yağış olasılığı en fazla %"+d.precipitation_probability_max[1]+". ":"")+"Kaynak: Open-Meteo."};
    }
    const c=data.current;if(!c||!Number.isFinite(c.temperature_2m))throw Error("weather missing");
    return {text:label+" için şu an "+c.temperature_2m+" °C, hava "+(weatherCodes[c.weather_code]||"durum belirsiz")+". Rüzgâr "+c.wind_speed_10m+" km/sa. Kaynak: Open-Meteo."};
  }
  async function research(query){
    const search=new URL("https://tr.wikipedia.org/w/api.php");
    search.search=new URLSearchParams({action:"query",generator:"search",gsrsearch:query,gsrnamespace:"0",gsrlimit:"3",prop:"extracts|info",inprop:"url",exintro:"1",explaintext:"1",exchars:"1100",format:"json",formatversion:"2",origin:"*"});
    const data=await json(search),pages=(data.query?.pages||[]).filter(x=>typeof x.extract==="string"&&x.extract.trim()).sort((a,b)=>(a.index||99)-(b.index||99));
    if(!pages.length)return {text:"Wikipedia'da uygun bir özet bulamadım. Konunun başka bir adını deneyebilirsin."};
    const page=pages[0], url="https://tr.wikipedia.org/?curid="+encodeURIComponent(page.pageid);
    return {text:page.title+"\n\n"+page.extract+"\n\nKaynak: Türkçe Wikipedia (CC BY-SA; ayrıntılar kaynak sayfada).",link:{label:"Kaynağı aç",url}};
  }
  async function dictionary(query){
    const endpoint=new URL("https://tr.wiktionary.org/w/api.php");
    const params={action:"parse",page:query,format:"json",formatversion:"2",origin:"*",redirects:"1"};
    endpoint.search=new URLSearchParams({...params,prop:"sections"});
    const sections=await json(endpoint);
    const section=sections.parse?.sections?.find(s=>s.line==="Türkçe");
    const url="https://tr.wiktionary.org/wiki/"+encodeURIComponent(query);
    if(!section)return {text:"Vikisözlük'te bu sözcük için Türkçe bir bölüm bulamadım.",link:{label:"Vikisözlük sayfasını aç",url}};
    endpoint.search=new URLSearchParams({...params,prop:"text",section:section.index});
    const data=await json(endpoint);
    const markup=data.parse?.text;
    if(typeof markup!=="string")return {text:"Sözlük metni alınamadı.",link:{label:"Vikisözlük sayfasını aç",url}};
    const doc=new DOMParser().parseFromString(markup,"text/html");
    const defs=[];
    for(const li of doc.querySelectorAll("ol > li")){
      if(li.closest("li li, table, .references, .mw-references-wrap"))continue;
      const clone=li.cloneNode(true);
      clone.querySelectorAll("ul,ol,dl,table,sup,.reference,.mw-editsection").forEach(n=>n.remove());
      const line=(clone.textContent||"").replace(/\s+/g," ").trim();
      if(line.length>=3&&line.length<=500&&!defs.includes(line))defs.push(line);
      if(defs.length===3)break;
    }
    if(!defs.length)return {text:"Türkçe maddeyi buldum ancak anlamları güvenilir biçimde ayıramadım. Kaynak sayfayı açabilirsin.",link:{label:"Vikisözlük sayfasını aç",url}};
    const rev=data.parse?.revid;
    const source=rev?"https://tr.wiktionary.org/w/index.php?oldid="+encodeURIComponent(rev):url;
    return {text:query+" — Vikisözlük'teki anlamlar:\n"+defs.map((x,i)=>(i+1)+". "+x).join("\n")+"\n\nKaynak: Türkçe Vikisözlük, katkıda bulunanlar (CC BY-SA; kaynakta geçmiş ve lisans).",link:{label:"Kaynak ve katkıda bulunanlar",url:source}};
  }
  async function submit(){
    if(busy)return;const text=input.value.trim();if(!text)return;
    input.value="";message(text,false,null,false);busy=true;send.disabled=true;mic.disabled=true;
    try{
      const core=engine.answer(text,{battery});
      const semantic=lexical.answer(text);
      const explicitDictionary=semantic&&(semantic.tool==="dictionary"||semantic.source==="Yerel kavram sözlüğü"||semantic.source==="Yerel örnek cümle");
      const protectedCore=core.reset||core.link||/112'yi ara/.test(core.text);
      const answer=protectedCore?core:explicitDictionary?semantic:core.tool?core:semantic||core;
      store(answer.reset);
      if(answer.reset){chat.replaceChildren();}
      if(answer.tool){
        message(answer.text,true,null,false);
        try{const r=answer.tool==="weather"?await weather(answer.query,answer.day):answer.tool==="dictionary"?await dictionary(answer.query):await research(answer.query);message(r.text,true,r.link);}
        catch{message("Bilgi servisine şu anda bağlanamadım. İnternet bağlantını kontrol edip tekrar deneyebilirsin.");}
      }else message(answer.text+(answer.source?"\n\nKaynak: "+answer.source:""),true,answer.link);
    }catch{message("İsteğini işlerken bir sorun oluştu. Tekrar deneyebilirsin.");}
    finally{busy=false;send.disabled=false;mic.disabled=!recognition;}
  }
  if(navigator.getBattery)navigator.getBattery().then(b=>{const update=()=>{battery=Math.round(b.level*100);};update();b.addEventListener("levelchange",update);}).catch(()=>{});
  const pitchEl=$("pitch-range"),rateEl=$("rate-range");
  pitchEl.value=pitch;rateEl.value=rate;$("p-val").textContent=pitch;$("r-val").textContent=rate;
  pitchEl.addEventListener("input",()=>{pitch=Number(pitchEl.value);$("p-val").textContent=pitch;set("yildizay-pitch",pitch);});
  rateEl.addEventListener("input",()=>{rate=Number(rateEl.value);$("r-val").textContent=rate;set("yildizay-rate",rate);});
  $("settings-btn").addEventListener("click",()=>{const p=$("settings-panel");p.style.display=p.style.display==="block"?"none":"block";});
  overlay.addEventListener("click",()=>{overlay.style.display="none";message(engine.state.name?"Tekrar hoş geldin, "+engine.state.name+"! Bugün ne yapıyoruz?":"Merhaba! Ben YıldızAY V20 ön izleme. Sohbet edebilir, hesaplayabilir ve araştırabilirim.");},{once:true});
  let recognition=null;
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(Recognition){try{recognition=new Recognition();recognition.lang="tr-TR";recognition.onresult=e=>{input.value=e.results[0][0].transcript;submit();};recognition.onend=()=>mic.classList.remove("listening");recognition.onerror=()=>mic.classList.remove("listening");mic.addEventListener("click",()=>{if(busy)return;try{recognition.start();mic.classList.add("listening");}catch{}});}catch{recognition=null;}}
  if(!recognition){mic.disabled=true;mic.title="Bu tarayıcı ses tanımayı desteklemiyor.";}
  send.addEventListener("click",submit);input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing)submit();});
  if(false&&"serviceWorker" in navigator&&location.protocol==="https:"){
    let hadController=Boolean(navigator.serviceWorker.controller),notified=false;
    navigator.serviceWorker.addEventListener("controllerchange",()=>{
      if(hadController&&!notified){
        notified=true;
        message("Yeni bir sürüm hazır. Sohbetini bitirdikten sonra sayfayı yenileyebilirsin.",true,null,false);
      }
      hadController=true;
    });
    navigator.serviceWorker.register("../sw.js").catch(()=>{});
  }
  const updateHeight=()=>document.documentElement.style.setProperty("--app-height",window.innerHeight+"px");
  window.addEventListener("resize",updateHeight);updateHeight();
})();