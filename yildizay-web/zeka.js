/* YıldızAY V19 — deterministic contextual Turkish dialogue, no model API. */
function createYildizEngine(initial={}){
 const norm=s=>String(s??"").toLocaleLowerCase("tr-TR").normalize("NFD").replace(/\p{M}/gu,"").replace(/ı/g,"i").replace(/[’‘`]/g,"'").replace(/\s+/g," ").trim();
 const words=s=>norm(s).match(/[a-z0-9]+/g)||[];
 const state={name:String(initial.name||"").slice(0,60),city:String(initial.city||"").slice(0,80),likes:Array.isArray(initial.likes)?initial.likes.filter(x=>typeof x==="string").slice(-12):[],pending:"",topic:"",last:"",previous:"",weatherDay:"today"};
 const seen=new Map();
 const out=(text,extra={})=>({text,...extra});
 function say(k,...v){let n=seen.get(k)||0;seen.set(k,n+1);return v[n%v.length];}
 function dist(a,b){if(Math.abs(a.length-b.length)>1)return 2;let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}return row[b.length];}
 function score(t,p){const a=words(t),b=words(p);let max=0;for(let i=0;i<=a.length-b.length;i++){let s=0;for(let j=0;j<b.length;j++){if(a[i+j]===b[j])s+=1;else if(b[j].length>=5&&dist(a[i+j],b[j])===1)s+=.65;else{s=-100;break;}}if(s>=b.length-.36)max=Math.max(max,s+b.length*.15);}return max;}
 const rules=[
 ["identity",["adin ne","ismin ne","kimsin","sen nesin","yapay zeka misin"]],
 ["abilities",["neler yapabilirsin","ne yapabilirsin","ne ise yararsin","yeteneklerin"]],
 ["thanks",["tesekkur ederim","tesekkur","sag ol","sagol","eyvallah"]],
 ["bye",["gorusuruz","hosca kal","iyi geceler"]],
 ["tired",["cok yoruldum","yoruldum","yorgunum","bitkinim"]],
 ["sad",["canim sikkin","uzgunum","mutsuzum","moralim bozuk","kendimi kotu hissediyorum"]],
 ["bored",["canim sikildi","sikildim"]],
 ["coding",["kod yaziyorum","kod yazmaktan","programlama","yazilim gelistiriyorum","kodda hata","hata aliyorum","kod calismiyor"]],
 ["happy",["cok mutluyum","keyfim yerinde","harikayim","sevindim"]],
 ["how",["nasilsin","naber","ne haber","ne yapiyorsun","napiyorsun"]],
 ["good",["iyiyim","ben de iyiyim","iyim","fena degilim"]],
 ["joke",["fikra anlat","espri yap","saka yap","komik bir sey","fikra"]],
 ["film",["film oner","film tavsiyesi","ne izlesem"]],
 ["music",["muzik oner","sarki oner","ne dinlesem"]],
 ["greet",["merhaba","selam","selamun aleykum","gunaydin","iyi aksamlar"]]];
 const links={oyun:["Oyun Galerisi","../oyunlar-web/index.html"],hikaye:["Hikâyeler","../hikayeler/index.html"],muzik:["Müzik çalar","../web-uygulamalar/player.html"],saat:["Saat","../web-uygulamalar/saat.html"],youtube:["YouTube","https://www.youtube.com/"],whatsapp:["WhatsApp","https://www.whatsapp.com/"],instagram:["Instagram","https://www.instagram.com/"],tiktok:["TikTok","https://www.tiktok.com/"],spotify:["Spotify","https://open.spotify.com/"],netflix:["Netflix","https://www.netflix.com/"],telegram:["Telegram","https://web.telegram.org/"],facebook:["Facebook","https://www.facebook.com/"],twitter:["X","https://x.com/"],google:["Google","https://www.google.com/"],harita:["Haritalar","https://maps.google.com/"]};
 function math(raw){let t=norm(raw).replace(/(?:hesapla|hesaplar misin|kac eder|kac yapar|sonucu nedir|sonuc|nedir|kactir)/g,"").replace(/(\d)\s*[x×]\s*(?=\d)/g,"$1*").replace(/carpi|kere/g,"*").replace(/arti/g,"+").replace(/eksi/g,"-").replace(/bolu|÷/g,"/").replace(/,/g,".").replace(/[=?\s]/g,"");if(!/^[\d.+*/()-]+$/.test(t)||t.length>180||!/[+*/%-]/.test(t.replace(/^-/,"")))return null;const a=t.match(/\d+(?:\.\d+)?|\.\d+|[()+*/%-]/g)||[];if(a.join("")!==t||a.length>90)return null;let i=0;const atom=()=>{let x=a[i++];if(x==="+"||x==="-")return(x==="-"?-1:1)*atom();if(x==="("){let n=expr();if(a[i++]!==")")throw Error();return n;}if(!x||!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(x))throw Error();return Number(x);};const term=()=>{let n=atom();while(["*","/","%"].includes(a[i])){let op=a[i++],v=atom();n=op==="*"?n*v:op==="/"?n/v:n%v;}return n;};const expr=()=>{let n=term();while(["+","-"].includes(a[i])){let op=a[i++],v=term();n=op==="+"?n+v:n-v;}return n;};try{let n=expr();if(i!==a.length)return null;return Number.isFinite(n)?`${t} = ${Number(n.toPrecision(12)).toLocaleString("tr-TR",{maximumFractionDigits:12})}`:"Bu işlemin sonlu bir sonucu yok (örneğin sıfıra bölme).";}catch{return null;}}
 function answer(raw,env={}){
 raw=String(raw??"").trim().slice(0,1500);const t=norm(raw).replace(/[?!.,]+$/g,"").trim(),plain=words(t).join(" ");if(!t)return out("Bir şey yazabilir misin?");state.previous=state.last;state.last=raw;const old=state.topic;
 if(/^(hafizami|hafizayi|bilgilerimi|beni) (sil|unut|temizle)$/.test(t)){Object.assign(state,{name:"",city:"",likes:[],pending:"",topic:"",last:"",previous:"",weatherDay:"today"});return out("Bu tarayıcıdaki profilini ve konuşma bağlamını sildim.",{reset:true});}
 if(/^(?:benim )?(?:adim|ismim) (?:ne|nedir|neydi)$/.test(t))return out(state.name?`Adın ${state.name}.`:"Henüz adını bilmiyorum. “Adım …” yazabilirsin.");
 let name=raw.match(/^(?:adım|ismim|benim adım)\s+([\p{L}][\p{L} .'-]{0,59})[.!]?$/iu);if(name&&!/\b(ne|nedir|neydi|degil)\b/.test(norm(name[1]))){state.name=name[1].trim().replace(/\.$/,"");return out(`Memnun oldum, ${state.name}! Sana nasıl yardımcı olayım?`);}
 if(/^(nerede kaldik|en son ne konustuk|ne konusuyorduk)$/.test(t))return out(state.previous?`Bir önceki mesajında “${state.previous.slice(0,160)}” demiştin.`:"Henüz bir konu belirlemedik.");
 if(/^(neleri seviyorum|ben neyi seviyorum|favorilerim neler)$/.test(t))return out(state.likes.length?`Bana söylediklerine göre şunları seviyorsun: ${state.likes.join(", ")}.`:"Henüz kayıtlı bir tercihin yok.");
 if(/\b(kendimi oldur|intihar|kendime zarar|yasamak istemiyorum)\w*/.test(t)){state.pending="";return out("Bunu ciddiye alıyorum. Kendine zarar verme tehliken varsa Türkiye'de 112'yi ara veya en yakın acile git. Güvendiğin birine ulaşabilir misin? Şu an güvende misin?");}
 if(/^(iptal|vazgec)$/.test(t)){state.pending="";return out("Tamam, isteği iptal ettim.");}
 let like=raw.match(/^(.{2,80}?)\s+(?:seviyorum|çok severim|beğeniyorum)[.!]?$/iu);if(like&&!/\b(sevmiyorum|degil|eskiden|ama)\b/.test(t)){let v=like[1].trim();if(!state.likes.includes(v))state.likes.push(v);state.likes=state.likes.slice(-12);return out(`${v} ile ilgilenmeni not ettim. İstersen bu konu üzerine konuşabiliriz.`);}
 let cmd=t.match(/^(?:bana )?(oyun(?:lar| galerisi)?|hikaye(?:ler)?|muzik(?: calar)?|saat|youtube|whatsapp|vatsap|instagram|tiktok|spotify|netflix|telegram|facebook|twitter|x|google|harita(?:lar)?) (?:ac|acabilir misin|acar misin)(?: lutfen)?$/);if(cmd){let k=cmd[1].replace(/^oyun.*$/,"oyun").replace(/^hikaye.*$/,"hikaye").replace(/^muzik.*$/,"muzik").replace(/^harita.*$/,"harita").replace(/^vatsap$/,"whatsapp").replace(/^x$/,"twitter");let a=links[k];if(a)return out(`${a[0]} için bağlantıyı hazırladım.`,{link:{label:a[0]+" aç",url:a[1]}});}
 let phone=raw.match(/^(?:ara|telefon et)\s+(\+?\d[\d ()-]{5,19})$/i)||raw.match(/^(\+?\d[\d ()-]{5,19})\s*(?:numarasını )?ara[.!]?$/i);if(phone){let n=phone[1].replace(/[ ()-]/g,"");if(/^\+?\d{6,15}$/.test(n))return out("Telefon bağlantısı hazır. Aramayı cihazından sen başlatabilirsin.",{link:{label:n+" numarasını ara",url:"tel:"+n}});}
 if((/\b(yakit|benzin|lpg|mazot|dizel)\b/.test(t)&&/\b(kac|maliyet\w*|tutar|harcar|hesapla)\b/.test(t))||(state.pending==="fuel"&&/\bkm\b/.test(t))){
 let km=t.match(/(\d+(?:[.,]\d+)?)\s*km\b/),rate=t.match(/(\d+(?:[.,]\d+)?)\s*(?:l|lt|litre)\s*(?:\/\s*100\s*km|yak\w*|tuket\w*)/),price=t.match(/(\d+(?:[.,]\d+)?)\s*(?:tl|lira)\b/);
 if(km&&rate&&price){state.pending="";const n=x=>Number(x[1].replace(",","."));let l=n(km)*n(rate)/100;return out(`${n(km)} km yol için ${l.toLocaleString("tr-TR",{maximumFractionDigits:2})} litre gerekir. Tahmini maliyet ${(l*n(price)).toLocaleString("tr-TR",{maximumFractionDigits:2})} TL.`);}
 state.pending="fuel";return out("Mesafeyi, 100 km'deki tüketimi ve litre fiyatını birlikte yaz. Örnek: 250 km, 7 litre/100 km, 45 TL.");}
 if(/^(saat kac|saati soyle|su an saat kac|saat nedir)$/.test(t))return out("Şu an saat "+new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})+".");
 if(/^(tarih|bugun ayin kaci|hangi gundeyiz|bugun hangi gun|bugunun tarihi|bugun tarih ne)$/.test(t))return out("Bugün "+new Date().toLocaleDateString("tr-TR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+".");
 if(/^(?:(?:pil|sarj)(?:im|in|i| seviyesi| durumu)?(?: kac| ne kadar)?|batarya durumu)$/.test(t))return out(env.battery==null?"Tarayıcın pil bilgisine erişim sağlamıyor.":`Cihazının pil seviyesi %${env.battery}.`);
 const weather=/\b(hava durumu|hava nasil|hava kac derece|sicaklik kac|yagmur yagacak mi|kar yagacak mi|hava soguk mu)\b/.test(t),day=/\byarin\b/.test(t)?"tomorrow":/\bbugun\b/.test(t)?"today":state.pending==="weather"?state.weatherDay:"today";
 if(weather||(state.pending==="weather"&&/^[\p{L} .'-]{2,80}$/u.test(raw))||(old==="weather"&&/^(?:peki )?(?:yarin|bugun)(?: nasil| ne olacak| ne kadar)?$/.test(t))){
 let city="";if(state.pending==="weather"&&!weather)city=raw;else if(weather)city=raw.replace(/hava durumu|hava nasıl|hava kaç derece|sıcaklık kaç|yağmur yağacak mı|kar yağacak mı|hava soğuk mu|bugün|yarın|nasıl|nedir|kaç derece|söyler misin|öğren|lütfen|peki/giu," ").replace(/[?!.,]/g," ").trim().replace(/['’](?:da|de|ta|te)$/iu,"").trim();city=city||state.city;if(!city||city.length>80||!/^[\p{L} .'-]+$/u.test(city)){state.pending="weather";state.weatherDay=day;return out("Hangi şehir veya ilçenin hava durumuna bakayım?");}state.city=city;state.topic="weather";state.pending="";state.weatherDay=day;return out(`${city} için hava durumuna bakıyorum.`,{tool:"weather",query:city,day});}

 const number=x=>Number(x.replace(",","."));
 const percent=t.match(/^(\d+(?:[.,]\d+)?)\s*(?:nin|nun|in|un|'nin|'nun|'in|'un)?\s*%\s*(\d+(?:[.,]\d+)?)(?:\s*(?:i|si|u|su|kac|kac eder))?$/);
 if(percent)return out("%"+percent[2]+" × "+percent[1]+" = "+(number(percent[1])*number(percent[2])/100).toLocaleString("tr-TR",{maximumFractionDigits:8}));
 const distance=t.match(/(\d+(?:[.,]\d+)?)\s*(?:km|kilometre)\s*(?:yol|mesafe)\b/),speed=t.match(/(\d+(?:[.,]\d+)?)\s*(?:km\s*\/\s*(?:saat|sa|h)|km\s+hiz|kilometre\s+hiz)/);
 if(distance&&speed&&/\b(kac|sure|zaman)\b/.test(t)){const d=number(distance[1]),v=number(speed[1]);if(v<=0)return out("Hız sıfırdan büyük olmalı.");const minutes=Math.round(d/v*60);return out("Süre = mesafe ÷ hız. "+d+" km yolu "+v+" km/sa sabit hızla yaklaşık "+Math.floor(minutes/60)+" saat "+minutes%60+" dakikada gidersin; molalar dahil değil.");}
 const times=[...t.matchAll(/(\d+(?:[.,]\d+)?)\s*saat\b/g)].map(x=>number(x[1]));
 if(/\bhavuz\w*\b/.test(t)&&/\bmusluk\w*\b/.test(t)&&/\b(birlikte|ikisi)\b/.test(t)&&times.length===2&&times.every(x=>x>0)&&!/\b(bosalt\w*|akar\w*)\b/.test(t)){const minutes=Math.round(60/(1/times[0]+1/times[1]));return out("Her iki musluk sabit hızla dolduruyorsa yaklaşık "+Math.floor(minutes/60)+" saat "+minutes%60+" dakika sürer.");}
 const ages=[...t.matchAll(/(\d+)\s*yas(?:inda)?\b/g)].map(x=>Number(x[1]));
 if(ages.length===2&&/\b(fark|farki|aramizda|aralarinda)\b/.test(t)&&!/\b(buyuk|kucuk)\b/.test(t))return out("Yaş farkı "+Math.abs(ages[0]-ages[1])+" yıldır.");
 if(/\b(dunya|dunyanin)\b.*\b(yuvarlak|sekli)\b/.test(t))return out("Dünya yaklaşık küreseldir; dönmesi nedeniyle kutuplardan hafif basıktır.");
 if(/\bturkiye\b.*\bkac bolge\b/.test(t))return out("Türkiye 7 coğrafi bölgeye ayrılır.");
 if(/\bataturk\b.*\bnereli\b/.test(t))return out("Mustafa Kemal Atatürk, 1881 yılında Selanik'te doğdu.");
 if(/\b(en hizli kara hayvani|en hizli kosan hayvan)\b/.test(t))return out("En hızlı kara hayvanı çitadır.");

 let calc=math(raw);if(calc)return out(calc);
 if(/\b(su|suyun)\b.*\bkaynar\b/.test(t))return out("Saf su, deniz seviyesindeki standart atmosfer basıncında yaklaşık 100 °C'de kaynar.");
 if(/\bbaskent\w*/.test(t)){let capitals={turkiye:["Türkiye","Ankara"],fransa:["Fransa","Paris"],almanya:["Almanya","Berlin"],italya:["İtalya","Roma"],japonya:["Japonya","Tokyo"],ingiltere:["İngiltere","Londra"],azerbaycan:["Azerbaycan","Bakü"],abd:["ABD","Washington, DC"],rusya:["Rusya","Moskova"]};let k=words(t).find(w=>Object.hasOwn(capitals,w));if(k)return out(`${capitals[k][0]} — başkent: ${capitals[k][1]}.`);}
 if(/\bistanbul\b.*\b(feth\w*|fethed\w*)\b/.test(t))return out("İstanbul, 29 Mayıs 1453'te II. Mehmed tarafından fethedildi.");
 if(/\ben yuksek dag\b/.test(t))return out("Deniz seviyesinden ölçüldüğünde en yüksek dağ Everest'tir; yaklaşık 8.849 metre.");
 if(/\bbir yil kac gun\b/.test(t))return out("Normal yıl 365, artık yıl 366 gündür.");
 if(state.pending==="tired"&&/\b(kod|bilgisayar|yazilim|ders|okul|is)\w*/.test(t)){state.pending="coding";state.topic="coding";return out("Uzun süre yoğunlaşmak yorucu olabilir. Üzerinde çalıştığın işte takıldığın bir sorun mu var?");}
 if(state.pending==="coding"&&/^(?:evet|aynen|var|bir turlu cozemedim|cozemedim|evet bir turlu cozemedim)$/.test(plain)){state.pending="";return out("Hata mesajı mı alıyorsun, yoksa kod beklediğin gibi mi çalışmıyor? Hata metnini veya ilgili kodu paylaşabilirsin.");}
 if(state.pending==="film"&&/\b(bilim kurgu|macera|komedi|dram|korku|animasyon)\b/.test(t)){state.pending="";return out(/bilim kurgu|macera/.test(t)?"Interstellar veya The Martian'a bakabilirsin. Uzay ve bilim temaları öne çıkıyor.":/animasyon/.test(t)?"Spider-Man: Into the Spider-Verse görsel tarzıyla öne çıkıyor.":/korku/.test(t)?"Alien, bilim kurgu ile gerilimi birleştiren bir klasik.":/komedi/.test(t)?"The Truman Show, komedi ile toplumsal eleştiriyi birleştiriyor.":"The Pursuit of Happyness, mücadele ve aile üzerine bir dram.");}
 let id=null,max=0;for(const [k,ps] of rules)for(const p of ps){let v=score(t,p);if(v>max){id=k;max=v;}}
 if(id){state.pending="";state.topic=id;}
 switch(id){
 case "identity":return out("Ben YıldızAY, SONSUZ.AY'ın tarayıcıda çalışan kural ve bağlam tabanlı asistanıyım. Büyük dil modeli değilim; sohbet, hesaplama ve bilgi araçlarını birleştiriyorum.");
 case "abilities":return out("Sohbet edebilir, temel hesaplamaları çözebilir, yakıt maliyeti hesaplayabilir, hava durumuna bakabilir ve Wikipedia'da araştırma yapabilirim. Bazı bilgileri bu tarayıcıda hatırlayabiliyorum.");
 case "thanks":return out(say(id,"Rica ederim!","Ne demek, yardımcı olabildiysem ne güzel.","Başka bir konuda da yardımcı olabilirim."));
 case "bye":return out(say(id,"Görüşürüz, kendine iyi bak!","Hoşça kal! Tekrar konuşmak üzere."));
 case "tired":state.pending="tired";return out(say(id,"Yoğun bir gün olmuş gibi. Daha çok fiziksel olarak mı, zihinsel olarak mı yoruldun?","Yorgunluk zorlayıcı olabilir. Bugün seni en çok ne yordu?"));
 case "sad":return out(say(id,"Canını sıkan şeyi anlatmak ister misin? Birlikte seçenekleri düşünebiliriz.","Zor bir gün geçiriyor olabilirsin. Ne oldu?"));
 case "bored":return out(say(id,"Biraz değişiklik iyi gelebilir. Oyun mu, film önerisi mi, yoksa sohbet mi istersin?","İstersen bir konu seçelim: teknoloji, uzay veya eğlence."));
 case "coding":state.pending="coding";return out("Kodla ilgili ne üzerinde çalışıyorsun? Bir hata varsa paylaşabilirsin.");
 case "happy":return out("Bunu duymak güzel! Bugün seni sevindiren ne oldu?");
 case "how":return out(say(id,"Buradayım, sohbet etmeye hazırım. Sen nasılsın?","İyiyim, teşekkür ederim. Bugün neler yapıyorsun?"));
 case "good":return out(say(id,"İyi olmana sevindim. Bugün neyle uğraşıyorsun?","Güzel! Aklında konuşmak istediğin bir konu var mı?"));
 case "joke":return out(say(id,"Bilgisayar neden üşümüş? Pencereleri açık kalmış!","Programcı neden gözlük takar? Çünkü C# göremiyor.","İki domates yolda yürüyormuş. Biri ezilmiş, öteki 'Yürü salça!' demiş."));
 case "film":state.pending="film";return out("Ne tür bir film istersin? Bilim kurgu, macera, komedi, korku, animasyon veya dram?");
 case "music":return out("Müzik zevkine göre değişir. Sakin bir şey için lo-fi, daha hareketli bir şey için rock deneyebilirsin.");
 case "greet":return out(say(id,state.name?`Merhaba ${state.name}! Bugün ne yapıyoruz?`:"Merhaba! Bugün ne yapıyoruz?","Selam! Aklında bir konu var mı?","Hoş geldin. Sana nasıl yardımcı olayım?"));
 }
 if(/\b(hayatin anlami|mutluluk nedir|ask nedir)\b/.test(t))return out("Bunun tek bir cevabı yok; insanların değerleri ve deneyimleriyle şekillenen bir konu. Sen bu konuda ne düşünüyorsun?");
 let q=raw.match(/^(?:araştır|ara|bilgi ver)\s+(.+)$/iu)||raw.match(/^(.+?)\s+(?:nedir|kimdir|neresidir|hakkında bilgi ver|hakkında bilgi)\s*[?!]?$/iu);
 if(q&&q[1].trim().length>=2){state.topic="research";state.pending="";return out("Bu konuyu Wikipedia'dan araştırıyorum.",{tool:"research",query:q[1].trim().slice(0,140)});}
 if(/^(peki|evet|hayir|aynen|tamam|neden|nasil)$/.test(t))return out(old?"Önceki konudan devam edebiliriz. Hangi kısmı açıklamamı istersin?":"Biraz daha ayrıntı verirsen yardımcı olabilirim.");
 state.pending="";return out(say("unknown","Bu konuda güvenilir bir yanıt oluşturamadım. Biraz daha açık anlatabilir ya da “araştır [konu]” yazabilirsin.","Ne sorduğunu tam anlayamadım. Bir örnek verirsen veya konuyu daraltırsan tekrar deneyebilirim."));
 }
 return {answer,state,profile:()=>({name:state.name,city:state.city,likes:state.likes.slice()})};
}
