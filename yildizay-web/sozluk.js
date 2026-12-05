/* V20 preview — original compact Turkish concept lexicon and TF-IDF retrieval. No external dataset redistributed. */
function createLexicalLayer(){
 const norm=x=>String(x??"").toLocaleLowerCase("tr-TR").normalize("NFD").replace(/\p{M}/gu,"").replace(/ı/g,"i").replace(/[^\p{L}\d\s]/gu," ").replace(/\s+/g," ").trim();
 const lex=[
 ["yorgunluk",["yorgun","bitkin","halsiz","tükenmiş","dermansız","yoruldum","yorgunum","bitkinim","halsizim"],"Enerjinin azalması ve dinlenme ihtiyacı duyma durumu."],
 ["üzüntü",["üzgün","mutsuz","kederli","hüzünlü","keyifsiz","moralim bozuk","üzgünüm","keyifsizim"],"İnsanın yaşadığı kayıp, hayal kırıklığı veya güçlüklerle ilişkili duygu."],
 ["sevinç",["mutluluk","neşe","sevinç","memnuniyet","mutlu","neşeli","sevindim","mutluyum"],"Olumlu bir deneyim veya beklentiyle hissedilen hoş duygu."],
 ["merak",["merak","ilgi","öğrenmek","keşfetmek","araştırmak"],"Bir şeyi öğrenmeye ya da anlamaya duyulan istek."],
 ["sakinlik",["sakinlik","dinginlik","huzur","sükûnet","rahatlık"],"Gerginliğin az olduğu, dingin olma durumu."],
 ["yazılım",["kod","programlama","yazılım","algoritma","kodlama","geliştirici"],"Bilgisayarın belirli işleri yapmasını sağlayan program ve talimatlar."],
 ["sorun",["sorun","problem","hata","aksaklık","arıza","sıkıntı"],"Çözülmesi veya giderilmesi gereken güçlük."],
 ["uzay",["uzay","evren","kozmos","galaksi","gezegen","yıldız","astronomi"],"Gök cisimleri ve aralarındaki geniş fiziksel ortam."],
 ["oyun",["oyun","oynamak","eğlence","video oyunu"],"Eğlenmek, öğrenmek veya yarışmak için yapılan etkinlik."],
 ["empati",["empati","duygudaşlık"],"Başkasının bakış açısını ve duygularını anlamaya çalışma."],
 ["özgürlük",["özgürlük","hürriyet","serbestlik"],"Kişinin seçim yapabilme ve hareket edebilme alanı."],
 ["otomobil",["otomobil","araba","araç","vasıta"],"İnsan veya yük taşımak için kullanılan motorlu kara taşıtı."]
 ];
 const aliases=new Map();for(const [key,arr] of lex)for(const a of [key,...arr])aliases.set(norm(a),key);
 const stop=new Set(["ben","bir","bu","su","ve","de","da","cok","bugun","bana","mi","mu","icin","ile","gibi","ne"]);
 const tokens=s=>{let t=norm(s);for(const [a,k] of [...aliases].sort((x,y)=>y[0].length-x[0].length)){t=t.replace(new RegExp("(^| )"+a+"(?= |$)","g"),"$1"+norm(k));}return t.split(" ").filter(x=>x&&!stop.has(x));};
 const examples=[
 ["tired",["çok bitkin hissediyorum","enerjim kalmadı","yorgunluk yaşıyorum","dermanım yok"],["Enerjin azalmış gibi. Bugün seni en çok ne yordu?","Dinlenmeye ihtiyacın olabilir. Fiziksel bir yorgunluk mu, zihinsel bir yorgunluk mu?"]],
 ["sad",["keyifsizim","içim buruk","moralim bozuk","üzüntü hissediyorum"],["Keyfini kaçıran bir şey olmuş gibi. Anlatmak ister misin?","Seni üzen şeyi biraz açabilir misin?"]],
 ["happy",["çok neşeliyim","sevinç içindeyim","mutluluk hissediyorum"],["Güzel bir şey olmuş gibi! Seni ne sevindirdi?","Bu güzel haberi paylaşmak ister misin?"]],
 ["coding",["yazılım geliştiriyorum","programlama ile uğraşıyorum","kod yazarken problem yaşıyorum"],["Yazılım konusunda konuşabiliriz. Üzerinde çalıştığın proje ne?","Kodla ilgili bir sorun varsa hata mesajını veya beklediğin sonucu anlat."]],
 ["space",["uzaya meraklıyım","evren hakkında konuşalım","astronomi ilgimi çekiyor"],["Uzay geniş bir konu. Gezegenler, yıldızlar veya galaksilerden hangisi ilgini çekiyor?","Evren hakkında konuşalım. Güneş sistemi mi, uzak galaksiler mi?"]],
 ["bored",["yapacak bir şey bulamıyorum","canım sıkılıyor","boş boş oturuyorum"],["İstersen bir konu seçelim: oyun, film, uzay veya teknoloji.","Biraz değişiklik iyi gelebilir. Film önerisi mi istersin, yoksa oyun mu?"]],
 ["greet",["merhaba","selam","hey","selamlar"],["Merhaba! Bugün nasıl gidiyor?","Selam! Ne konuşalım?"]],
 ["how",["nasılsın","naber","ne haber","nasıl gidiyor"],["Sohbete hazırım. Sen nasılsın?","Buradayım. Bugün neler yapıyorsun?"]]
 ];
 const docs=examples.flatMap(([id,phrases])=>phrases.map(p=>({id,ts:tokens(p)})));
 const df=new Map();for(const d of docs)for(const w of new Set(d.ts))df.set(w,(df.get(w)||0)+1);
 const vec=ts=>{const v=new Map();for(const w of ts)v.set(w,(v.get(w)||0)+1);for(const [w,n] of v)v.set(w,n*(1+Math.log((docs.length+1)/((df.get(w)||0)+1))));return v;};
 const cosine=(a,b)=>{let dot=0,aa=0,bb=0;for(const [k,v] of a){aa+=v*v;dot+=v*(b.get(k)||0);}for(const v of b.values())bb+=v*v;return aa&&bb?dot/Math.sqrt(aa*bb):0;};
 let pending="",lastWord="",name="";const counts={};
 const say=(id,arr)=>{const n=counts[id]||0;counts[id]=n+1;return arr[n%arr.length];};
 function answer(raw){
  raw=String(raw??"").trim().slice(0,1500);const t=norm(raw);
  if(!t)return null;
  if(/\b(olmek|intihar|kendime zarar|yasamak istemiyorum|kendimi oldur)\b/.test(t))return null;
  if(/^(hafizami sil|beni unut|iptal|vazgec)$/.test(t)){pending="";lastWord="";name="";return null;}
  const named=raw.match(/^(?:adım|ismim)\s+([\p{L}]{2,30})[.!]?$/iu);
  if(named&&!/^(ne|nedir|neydi)$/.test(norm(named[1]))){name=named[1];return null;}
  let query=raw.match(/^(?:sözlük(?:te)?(?: ara)?|kelime anlamı)\s+(.+?)\s*[?!]?$/iu)||raw.match(/^(.+?)\s+(?:ne demek|ne anlama gelir|kelimesinin anlamı|eş anlamlıları(?: nelerdir)?)\s*[?!]?$/iu);
  if(query){const q=query[1].trim().replace(/^["“']|["”']$/g,"");if(!/^[\p{L} -]{1,64}$/u.test(q))return null;lastWord=q;const k=aliases.get(norm(q)),entry=lex.find(x=>x[0]===k);if(entry){const related=entry[1].filter(a=>norm(a)!==norm(q)).slice(0,5);return {text:norm(q)===norm(k)?`${q}: ${entry[2]}\nYakın kavramlar: ${related.join(", ")}.`:`${q}, “${k}” kavramıyla ilişkili olabilir.\n${entry[2]}\nYakın kavramlar: ${related.join(", ")}.`,source:"Yerel kavram sözlüğü"};}return {text:`“${q}” için Vikisözlük'e bakıyorum.`,tool:"dictionary",query:q};}
  if(lastWord&&/^(ornek ver|cumlede kullan|bir ornek ver)$/.test(t)){const k=aliases.get(norm(lastWord));const samples={yorgunluk:"Uzun yürüyüşün ardından yorgunluk hissetti.",üzüntü:"Arkadaşının ayrılması onda üzüntü yarattı.",sevinç:"Güzel haberi duyunca sevinçle gülümsedi.",merak:"Merak, yeni şeyler öğrenmesini sağladı.",sakinlik:"Sabahın sakinliği ona iyi geldi.",yazılım:"Yeni yazılım işleri kolaylaştırdı.",sorun:"Sorunu çözmek için farklı yollar denedi.",uzay:"Uzay araştırmaları yeni keşifler sağlıyor.",oyun:"Arkadaşlarıyla oyun oynadı.",empati:"Empati kurarak arkadaşının bakış açısını anlamaya çalıştı.",özgürlük:"Seçim yapabilmek özgürlükle ilişkilidir.",otomobil:"Otomobil şehirler arası yolculuğu kolaylaştırdı."};if(samples[k])return {text:"Örnek: "+samples[k],source:"Yerel örnek cümle"};}
  if(pending==="tired"&&/\b(kod|bilgisayar|yazilim|is|ders|okul)\w*/.test(t)){pending="coding";return {text:"Uzun süre yoğunlaşmak yorucu olabilir. İşinde takıldığın bir sorun mu var?",source:"Konuşma bağlamı"};}
  if(pending==="coding"&&/^(evet|aynen|var|cozemedim|bir turlu cozemedim|evet bir turlu cozemedim)$/.test(t)){pending="";return {text:"Hata mesajı mı alıyorsun, yoksa beklediğin sonucu mu alamıyorsun? Bir örnek paylaşabilir misin?",source:"Konuşma bağlamı"};}
  if(pending==="space"&&/\b(gezegen\w*|yildiz\w*|galaksi\w*|gunes sistemi)\b/.test(t)){pending="";return {text:/gezegen|gunes sistemi/.test(t)?"Güneş sisteminde sekiz gezegen var. Dünya'ya yakın olan Mars mı, yoksa gaz devi Jüpiter mi ilgini çekiyor?":/galaksi/.test(t)?"Samanyolu, Güneş sisteminin de içinde yer aldığı bir galaksi. Başka galaksiler hakkında da konuşabiliriz.":"Yıldızlar, çekirdeklerinde gerçekleşen füzyonla enerji üretir. Güneş de bir yıldızdır.",source:"Konuşma bağlamı"};}
  const ts=tokens(t);if(!ts.length||/\b(degil|degilim|istemiyorum|sevmiyorum|misin|miyim|midir|nedir|kimdir|kac|hesapla|ac|ara|arastir)\b/.test(t)&&!/^(nasilsin|naber)$/.test(t))return null;
  const v=vec(ts);let winner=null,best=0;for(const d of docs){const s=cosine(v,vec(d.ts));if(s>best){best=s;winner=d.id;}}
  if(best<.62||!winner)return null;
  const item=examples.find(x=>x[0]===winner);pending=winner;return {text:say(winner,item[2]),source:"Anlamsal eşleştirme",confidence:Math.round(best*100)};
 }
 return {answer,stats:{concepts:lex.length,examples:docs.length}};
}
