/* قسم «فيديوهات اللغة الإنجليزية»: مولّد سيناريو محادثات + مشاهد مشي في الحقول/المدينة/الشاطئ + شخصيات أطفال + شعار ونص وبطاقة ختام */
(function(){var A=window.DHAnim;if(!A)return;
function X(){return A._X}
function R(v){return Math.round(v*100)/100}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------- شخصيات أطفال بمظهر محسّن ---------- */
var K={h:.8,hd:1.35,eyes:'cute',blush:true,brows:true};
function kid(o){return Object.assign({},K,o)}
var CHARS=[
 {n:'Sam',f:0,c:kid({hair:'short',hairC:'#3b2a20',skin:'#f1c27d',shirt:'#2563eb',pants:'#1e3a8a',shoes:'#f8fafc',eyeC:'#3b2a20',g:1})},
 {n:'Lily',f:1,c:kid({hair:'ponytail',hairC:'#7c2d12',skin:'#f6d3b0',shirt:'#ec4899',pants:'#7c3aed',shoes:'#831843',lash:true,g:.95,h:.78,eyeC:'#14532d'})},
 {n:'Tom',f:0,c:kid({hair:'spiky',hairC:'#b45309',skin:'#fde0c5',shirt:'#16a34a',pants:'#334155',shoes:'#ef4444',g:1,eyeC:'#1e3a8a'})},
 {n:'Mia',f:1,c:kid({hair:'bun',hairC:'#111827',skin:'#e0ac69',shirt:'#f59e0b',pants:'#0ea5e9',shoes:'#f8fafc',lash:true,g:.95,h:.78,eyeC:'#3b2a20'})},
 {n:'Omar',f:0,c:kid({hair:'short',hairC:'#1f2937',skin:'#c68642',shirt:'#f97316',pants:'#1e293b',shoes:'#fde047',ac:'glasses',accC:'#1e293b',g:1,eyeC:'#3b2a20'})},
 {n:'Sara',f:1,c:kid({hair:'long',hairC:'#1f2937',skin:'#d9a066',shirt:'#8b5cf6',pants:'#ec4899',shoes:'#f8fafc',lash:true,g:.95,h:.78,eyeC:'#3b2a20'})},
 {n:'Ben',f:0,c:kid({hair:'afro',hairC:'#1c1917',skin:'#8d5524',shirt:'#ef4444',pants:'#1d4ed8',shoes:'#f8fafc',g:1.02,eyeC:'#3b2a20'})},
 {n:'Zoe',f:1,c:kid({hair:'long',hairC:'#facc15',skin:'#fde0c5',shirt:'#06b6d4',pants:'#a855f7',shoes:'#f472b6',lash:true,g:.95,h:.78,eyeC:'#2563eb'})}
];
A.ENG_CHARS=CHARS;

/* ---------- موضوعات السيناريو (محادثات واقعية بسيطة للأطفال) ---------- */
var BGN={field:'sky',park:'sky',garden:'sky',city:'city',street:'city',beach:'beach',sea:'beach',snow:'snow',school:'classroom',classroom:'classroom',room:'room',home:'room',kitchen:'kitchen',village:'village',forest:'forest',night:'night'};
var TOPICS=[
 {id:'hello',n:'👋 التعارف والتحية',s:['@ field walk',
  'A: Hello! My name is {A}. (wave)','B: Hi {A}! I am {B}. Nice to meet you! (wave)','A: Nice to meet you too! How are you today?','B: I am fine, thank you. And you?','A: I am great! The sun is shining. (smile)','B: Yes! It is a beautiful day. Let us walk in the park.','A: Good idea! I love walking with friends.',
  '@ field talk','A: How old are you, {B}?','B: I am seven years old. How old are you?','A: I am seven too! We are the same age! (jump)','B: Let us be best friends! (smile)','A: Yes! Best friends forever! (celebrate)']},
 {id:'colors',n:'🍎 الألوان والأرقام',s:['@ field walk',
  'B: Look, {A}! A big apple tree! (point)','A: Wow! The apples are red. Red is my favorite color.','B: What is your favorite color, {A}?','A: I like red and blue. And you?','B: I like yellow, like the sun! (smile)','A: Let us count the apples. One, two, three, four, five!','B: Five red apples! Yummy! (jump)',
  '@ kitchen talk','A: Can I have an apple, please?','B: Sure! Here you are. (smile)','A: Thank you very much!','B: You are welcome! (smile)']},
 {id:'beach',n:'🏖️ يوم على الشاطئ',s:['@ beach walk',
  'A: Wow! Look at the blue sea! (point)','B: It is so big and beautiful!','A: The sand is warm under my feet.','B: Can you see the little fish? (point)','A: Yes! One, two, three fish! They are swimming.','B: Let us build a sand castle later!',
  '@ beach talk','A: What do you like to eat at the beach?','B: I like bananas and ice cream! (smile)','A: Me too! Ice cream is delicious!','B: Let us buy two ice creams. (jump)','A: Great idea! I am so happy today. (celebrate)']},
 {id:'city',n:'🏙️ الاتجاهات في المدينة',s:['@ city walk',
  'A: Excuse me, where is the library? (think)','B: Go straight, then turn left.','A: Is it far from here?','B: No, it is near. It takes five minutes.','A: Look! There is a big red bus. (point)','B: And there is a yellow car!','A: The city is very busy today.',
  '@ city talk','A: Thank you for your help!','B: You are welcome. Have a nice day! (wave)','A: You too! Goodbye! (wave)']},
 {id:'pets',n:'🐱 الحيوانات الأليفة',s:['@ field walk',
  'A: Do you have a pet, {B}?','B: Yes! I have a small cat. Her name is Luna. (smile)','A: That is a lovely name! I have a dog.','B: What is his name?','A: His name is Max. He loves to run! (laugh)','B: Cats and dogs are so cute!',
  '@ field talk','A: Does your cat like milk?','B: Yes, she does! Does Max like bones?','A: Yes, he loves them! (laugh)','B: Pets are our best friends. (smile)']},
 {id:'family',n:'👨‍👩‍👧 العائلة',s:['@ room talk',
  'A: Who is in this picture, {B}? (point)','B: This is my mother and this is my father.','A: And who is this little boy?','B: That is my brother. He is five years old.','A: I have a sister. Her name is Nora.','B: A big family is so much fun! (smile)','A: Yes! I love my family. (smile)','B: I love my family too!']},
 {id:'weather',n:'☀️ الطقس والفصول',s:['@ field walk',
  'A: It is sunny today! (smile)','B: Yes, it is hot. I like the sun.','A: Look at the sky. There are white clouds. (point)','B: I think it will be windy later.',
  '@ snow talk','B: Brrr! It is cold in the snow! (think)','A: Let us wear warm hats and gloves.','B: Snow is so much fun! (jump)','A: Winter is my favorite season! (celebrate)']},
 {id:'school',n:'🏫 يوم دراسي',s:['@ school talk',
  'A: Good morning, {B}! (wave)','B: Good morning! Do you have your book?','A: Yes, here is my book and my pencil.','B: Let us sit together. (smile)','A: What is your favorite subject?','B: I love English! It is fun.','A: Me too! Let us practice speaking. (clap)','B: Hello! My name is {B}. (wave)','A: Great job, {B}! (clap)']},
 {id:'bye',n:'🌅 الوداع (يُضاف في النهاية)',s:['@ field walk',
  'A: It is getting late. Time to go home.','B: Thank you for a wonderful day, {A}! (smile)','A: Goodbye, {B}! See you tomorrow! (wave)','B: Goodbye, {A}! Bye bye, everyone! (wave)']}
];
A.ENG_TOPICS=TOPICS;
var VOC={hello:[['Hello','مرحبًا'],['Friend','صديق'],['Name','اسم'],['Nice to meet you','سررت بلقائك'],['Years old','سنة (العمر)'],['Walk','يمشي']],
 colors:[['Apple','تفاحة'],['Red','أحمر'],['Yellow','أصفر'],['Blue','أزرق'],['Count','يعدّ'],['Please','من فضلك']],
 beach:[['Sea','بحر'],['Sand','رمل'],['Fish','سمكة'],['Ice cream','آيس كريم'],['Beautiful','جميل'],['Warm','دافئ']],
 city:[['Library','مكتبة'],['Straight','مباشرة'],['Turn left','انعطف يسارًا'],['Bus','حافلة'],['Car','سيارة'],['Near','قريب']],
 pets:[['Pet','حيوان أليف'],['Cat','قطة'],['Dog','كلب'],['Lovely','جميل'],['Run','يركض'],['Milk','حليب']],
 family:[['Mother','أم'],['Father','أب'],['Brother','أخ'],['Sister','أخت'],['Family','عائلة'],['Picture','صورة']],
 weather:[['Sunny','مشمس'],['Cloudy','غائم'],['Cold','بارد'],['Snow','ثلج'],['Hot','حار'],['Winter','شتاء']],
 school:[['School','مدرسة'],['Book','كتاب'],['Pencil','قلم رصاص'],['Subject','مادة دراسية'],['Study','يدرس'],['Together','معًا']],
 bye:[['Goodbye','مع السلامة'],['Tomorrow','غدًا'],['Thank you','شكرًا'],['See you','نراك'],['Home','المنزل'],['Late','متأخر']]};
A.ENG_VOCAB=VOC;
/* مستويات المحادثة: beg مبتدئ، mid متوسط، adv متقدم (kid = الأصلي للأطفال) */
var LV={
beg:{
 hello:['@ field walk','A: Hi! I am {A}. What is your name?','B: My name is {B}. Nice to meet you.','A: Where are you from?','B: I am from Saudi Arabia. And you?','A: I am from Egypt. I like your country. (smile)','@ field talk','B: Do you like English?','A: Yes, I do. I study English every day.','B: Me too. It is not easy, but it is fun!','A: Let us practice together. (clap)'],
 colors:['@ field walk','B: Look at those flowers! (point)','A: They are beautiful. I like the pink ones.','B: I like the yellow ones. How many flowers can you see?','A: I can see ten flowers.','@ kitchen talk','A: Would you like some orange juice?','B: Yes, please. I am thirsty.','A: Here you are. (smile)','B: Thank you. It is delicious!'],
 beach:['@ beach walk','A: The sea is very blue today. (point)','B: Yes, and the water is warm.','A: Do you want to swim?','B: Yes, but first I want to take a photo.','@ beach talk','A: What is your favorite food?','B: I love fish and rice. What about you?','A: I love pizza. Let us have lunch. (smile)'],
 city:['@ city walk','A: Excuse me, how do I get to the park? (think)','B: Walk straight for two blocks.','A: Then turn right?','B: Yes. The park is next to the bank.','@ city talk','A: Thank you so much!','B: No problem. Have a good day! (wave)'],
 pets:['@ field walk','A: Do you have any pets?','B: Yes, I have a cat. She is two years old.','A: What does she like to do?','B: She likes to sleep and play with a ball. (laugh)','@ field talk','A: I want a dog. Dogs are friendly.','B: You can visit my cat any time. (smile)'],
 family:['@ room talk','A: How many people are in your family?','B: There are five. My parents, my sister, my brother and me.','A: What does your father do?','B: He is a doctor. My mother is a teacher.','A: That is great! I love my family too. (smile)'],
 weather:['@ field walk','A: What is the weather like today?','B: It is sunny and warm.','A: Is it always like this?','B: No, in winter it is cold and rainy.','@ snow talk','A: Do you like snow?','B: Yes, I do. I like to make a snowman! (jump)'],
 school:['@ school talk','A: What time does school start?','B: It starts at eight o clock.','A: What is your favorite subject?','B: I like English and science. And you?','A: I like math. It is easy for me.','B: Great! Let us study together after class. (smile)'],
 bye:['@ field walk','A: It is late. I must go home now.','B: Thank you for today, {A}. I learned a lot. (smile)','A: Me too. See you tomorrow! (wave)','B: See you! Take care! (wave)']},
mid:{
 hello:['@ field walk','A: Hey {B}! I have not seen you for ages. How have you been?','B: Pretty good, thanks! I have been busy with school. What about you?','A: Same here. I started a new English course last month. (smile)','B: That is awesome! How is it going so far?','@ field talk','A: Honestly, speaking is the hardest part for me.','B: Do not worry. The more you practice, the better you get. (smile)','A: You are right. Would you like to practice with me every weekend?','B: Absolutely! It is a deal. (celebrate)'],
 colors:['@ field walk','B: Look at this orchard! The apples look so fresh. (point)','A: They are almost ripe. Should we pick some?','B: Let us ask the farmer first. It is polite.','A: Good point. I will go and talk to him.','@ kitchen talk','A: I would like to make an apple pie. Do you know a good recipe?','B: Sure. You need flour, sugar, butter and of course apples.','A: Sounds delicious. Could you help me bake it? (smile)','B: I would love to!'],
 beach:['@ beach walk','A: I could stay here all day. The view is incredible! (point)','B: Me too. I wish we could come more often.','A: Did you bring sunscreen? The sun is strong today.','B: Yes, here you go. We should not get sunburned.','@ beach talk','A: What are you planning to do this summer?','B: I am going to travel with my family. We might visit Turkey.','A: Lucky you! I will probably stay here and learn to swim better. (laugh)'],
 city:['@ city walk','A: Excuse me, could you tell me how to get to the central library? (think)','B: Sure. Go straight until you see the big bank, then turn left.','A: Is it within walking distance?','B: Yes, it takes about ten minutes. You cannot miss it.','@ city talk','A: Thanks a lot. You have been very helpful!','B: Not at all. Enjoy your visit! (wave)'],
 pets:['@ field walk','A: I have been thinking about getting a pet. What do you recommend?','B: It depends on your lifestyle. A cat is easier to look after than a dog.','A: Why is that?','B: Cats are independent, but dogs need walks every day. (think)','@ field talk','A: That makes sense. I am too busy for a dog right now.','B: Then a cat is perfect for you. I can help you choose one. (smile)'],
 family:['@ room talk','A: Tell me about your family. Are you close to your relatives?','B: Very close. We have lunch at my grandparents house every Friday.','A: That sounds lovely. Do you have any cousins?','B: Yes, I have six! We always play together.','A: I wish I had a big family like yours. (smile)','B: You are always welcome to join us.'],
 weather:['@ field walk','A: The forecast says it will rain this afternoon. (think)','B: Really? It looks clear to me.','A: Let us take an umbrella just in case.','B: Good idea. Better safe than sorry.','@ snow talk','A: I have never seen so much snow before!','B: It is freezing, but it is breathtaking. (jump)'],
 school:['@ school talk','A: Did you finish the homework for tomorrow?','B: Almost. I am stuck on the last question.','A: Which one? Maybe I can help you.','B: The one about the past tense. I always mix it up.','A: Remember, add ed for regular verbs. For example, walk becomes walked. (smile)','B: That makes it much clearer. Thanks! (clap)'],
 bye:['@ field walk','A: Time flies when you are having fun. I should get going.','B: I had a great time today. Let us do it again soon! (smile)','A: Definitely. I will message you tonight. (wave)','B: Sounds good. Take care! (wave)']},
adv:{
 hello:['@ field walk','A: {B}! What a pleasant surprise. I was just thinking about you.','B: Funny you should say that. I was about to give you a call.','A: So, what have you been up to lately? Anything exciting?','B: Quite a lot, actually. I have been preparing for an English exam. (think)','@ field talk','A: Impressive! Which certificate are you aiming for?','B: IELTS. I need a high score to apply to a university abroad.','A: That is a big step. If you ever need a speaking partner, count me in. (smile)','B: I might take you up on that offer. (celebrate)'],
 colors:['@ field walk','B: Would you believe how vibrant these orchards are this time of year? (point)','A: They are stunning. The colors change completely with the seasons.','B: Some people say that red apples are sweeter, but that is a myth.','A: Really? I always assumed that color indicated flavor.','@ kitchen talk','A: Since we are here, why not prepare something with the fresh fruit?','B: Excellent idea. A fruit salad with honey and lemon would be refreshing.','A: I will slice the apples while you squeeze the lemons. (smile)'],
 beach:['@ beach walk','A: There is nothing quite like the sound of waves to clear your mind. (point)','B: I could not agree more. Life has been hectic lately.','A: You should take a break more often. Burnout is a real problem.','B: You are right. I have been neglecting my own well being.','@ beach talk','A: How about we make this a monthly tradition?','B: Count me in. Fresh air is the best medicine. (laugh)'],
 city:['@ city walk','A: Pardon me, I am trying to find the municipal library. Would you happen to know where it is? (think)','B: Of course. Head down this avenue, and you will see it just past the old bank on your left.','A: Is it open at this hour?','B: I believe it closes at six, so you should have plenty of time.','@ city talk','A: I am much obliged for your assistance.','B: It was my pleasure. Safe travels! (wave)'],
 pets:['@ field walk','A: Having a pet is a considerable responsibility, is it not?','B: Absolutely. It requires time, patience and a certain financial commitment.','A: Yet the companionship you receive in return is priceless.','B: Precisely. My cat has made my home feel so much warmer. (smile)','@ field talk','A: Studies show that pets can actually reduce stress.','B: I can certainly vouch for that. (laugh)'],
 family:['@ room talk','A: Family traditions seem to be fading in the modern world. Do you agree?','B: To some extent. However, we make a point of gathering every weekend.','A: That is admirable. Shared meals strengthen the bond between generations.','B: Exactly. My grandfather tells stories that none of us would ever want to miss.','A: Those memories will stay with you for a lifetime. (smile)'],
 weather:['@ field walk','A: Climate patterns have become increasingly unpredictable, have they not? (think)','B: Indeed. Last summer was the hottest on record in our region.','A: It makes you wonder what the future holds.','B: All we can do is protect the environment as much as we can.','@ snow talk','A: Regardless, there is something magical about untouched snow.','B: I could not have put it better myself. (jump)'],
 school:['@ school talk','A: Have you decided which university you would like to attend?','B: I am torn between engineering and medicine. Both fields fascinate me.','A: What matters most to you in your future career?','B: Making a meaningful difference in people lives. (think)','A: Then follow your passion, and the rest will fall into place. (smile)','B: That is sound advice. Thank you for always motivating me. (clap)'],
 bye:['@ field walk','A: I have thoroughly enjoyed our conversation, but I must be on my way.','B: Likewise. Let us stay in touch and keep practicing our English. (smile)','A: Without a doubt. Until next time! (wave)','B: Farewell, and take good care of yourself! (wave)']}};
A.ENG_LEVELS=[['kid','👶 طفل'],['beg','🌱 مبتدئ'],['mid','📘 متوسط'],['adv','🎓 متقدم']];
var vocOn=true;A.engVocabOn=function(v){vocOn=v};
function scenario(ids,nameA,nameB,title,lvl){var out=[];if(title)out.push('# '+title);ids.forEach(function(id){var t=TOPICS.filter(function(x){return x.id===id})[0];var src=t?((lvl&&LV[lvl]&&LV[lvl][id])||t.s):null;if(src){src.forEach(function(l){out.push(l.replace(/\{A\}/g,nameA).replace(/\{B\}/g,nameB).replace(/^A:/,nameA+':').replace(/^B:/,nameB+':'))});if(id!=='bye'&&VOC[id]&&vocOn!==false)out.push('@@vocab '+id)}});return out.join('\n')}
A.engScenario=scenario;

/* ---------- قراءة السيناريو وبناء الأنيميشن ---------- */
var GEST=[[/wave/i,'wave'],[/point/i,'point'],[/clap/i,'clap'],[/laugh/i,'laugh'],[/think/i,'think'],[/jump/i,'jump'],[/celebrate/i,'celebrate'],[/bow/i,'bow'],[/smile/i,'smile'],[/surprise/i,'surprise']];
function parse(text){var sc=[],cur=null,title='';String(text).split(/\n/).forEach(function(l){l=l.trim();if(!l)return;if(l.slice(0,7)==='@@vocab'){if(cur)cur.vocab=l.slice(7).trim();return}
 if(l[0]==='#'){if(!title)title=l.replace(/^#+\s*/,'');return}
 if(l[0]==='@'){var w=l.slice(1).trim().toLowerCase().split(/\s+/),bgw=w[0]||'field',mode=w.indexOf('walk')>=0||w.indexOf('talk')<0&&false?'walk':'talk';if(w.indexOf('walk')>=0)mode='walk';cur={bg:BGN[bgw]||(A.BGS.some(function(b){return b[0]===bgw})?bgw:'sky'),theme:bgw,mode:mode,lines:[]};sc.push(cur);return}
 if(!cur){cur={bg:'sky',theme:'field',mode:'talk',lines:[]};sc.push(cur)}
 var m=l.match(/^([^:：]+)[:：]\s*(.*)$/);if(!m)return;var rest=m[2],act='',am=rest.match(/[\(（]([^\)）]+)[\)）]\s*$/);if(am){act=am[1].trim();rest=rest.replace(am[0],'').trim()}cur.lines.push({who:m[1].trim(),text:rest,act:act})});
 return{title:title,scenes:sc.filter(function(s){return s.lines.length})}}
function lineDur(t){var w=String(t).split(/\s+/).length;return Math.max(2,w*.42+.7)}
var WSPD=112; /* وحدات/ث للمشي السعيد (spd 150 × .75) */
function propsFor(theme,x0,dist){var L=[],types={field:['tree','tree','bush','flower','pine','bush','flower'],city:['house','lamp','house','sign','house','lamp','car'],beach:['palm','rock','palm','bush','rock'],snow:['pine','pine','rock','pine'],village:['house','tree','house','bush'],forest:['pine','tree','tree','bush','pine']}[theme]||['tree','bush','flower'];
 var n=0,sx=x0-500;while(sx<x0+dist+900){var ty=types[n%types.length],big=ty==='house'?2.2:ty==='tree'||ty==='pine'||ty==='palm'?1.5:ty==='car'?1.5:1.1,near=(n%3===1)&&(ty==='bush'||ty==='flower'||ty==='lamp'||ty==='rock'||ty==='sign');
  L.push({type:ty,x:Math.round(sx),y:0,z:near?-60:-(240+(n*53%160)),s:near?1:big,col:'',text:ty==='sign'?'ENGLISH':''});sx+=330+(n*71%140);n++}return L}
var ASP={'1920x1080':1,'1280x720':1,'1080x1920':.6,'1080x1350':.78,'1080x1080':.8};
function build(P,text,cfg){cfg=cfg||{};var ps=parse(text);if(!ps.scenes.length)return 0;var ar=cfg.aspect||'1920x1080',zk=ASP[ar]||1,wh=ar.split('x');P.w=+wh[0];P.h=+wh[1];P.engAr=ar;
 var x=X();P.actors=[];P.props=[];P.caps=[];P.bgs=[];P.camKeys=[];P.sfx=[];P.fx=[];P.clips=[];P.music=cfg.music?{id:cfg.music,vol:.25}:null;P.mode3d=false;P.follow=null;P.life=true;P.vocab=[];P.vignette=cfg.pro!==false;P.grain=false;P.autoSfx=true;
 var names=[];ps.scenes.forEach(function(s){s.lines.forEach(function(l){if(names.indexOf(l.who)<0)names.push(l.who)})});names=names.slice(0,4);
 var byName={},ci=0;names.forEach(function(nm,i){var pc=CHARS.filter(function(c){return c.n.toLowerCase()===nm.toLowerCase()})[0]||(cfg.chars&&cfg.chars[nm]?CHARS.filter(function(c){return c.n===cfg.chars[nm]})[0]:null)||CHARS[(i*1+ci++)%CHARS.length];var ac=A.newActor(P,nm,JSON.parse(JSON.stringify(pc.c)),0,0);ac.eng={f:pc.f};ac.voice=Object.assign({},ac.voice||{},{tp:pc.f?1.18:1.04,tr:({kid:.92,beg:.9,mid:1,adv:1.05})[cfg.level||'kid']});byName[nm]=ac});
 var actors=names.map(function(n){return byName[n]}),t=.3;P.bg=ps.scenes[0].bg;
 if(ps.title&&cfg.titleCap!==false){P.caps.push({t0:.2,t1:2.5,a:-1,text:ps.title});t=2.7}P.fx.push({t0:0,t1:.8,id:'fadein'});
 ps.scenes.forEach(function(sc,si){var ts=t,X0=si*6000,sp=[];sc.lines.forEach(function(l){if(sp.indexOf(l.who)<0&&byName[l.who])sp.push(l.who)});if(!sp.length)sp=names.slice(0,2);
  var durs=sc.lines.map(function(l){return lineDur(l.text)}),VT=(sc.vocab&&VOC[sc.vocab])?3.6:0,T=durs.reduce(function(a,b){return a+b},0)+VT+.4;
  if(si>0){P.bgs.push({t:ts,id:sc.bg});P.sfx.push({t:Math.max(0,ts-.15),id:'whoosh',v:.6,auto:1});P.fx.push({t0:Math.max(0,ts-.2),t1:ts+.25,id:'flash'})}
  var xs={};sp.forEach(function(nm,k){xs[nm]=X0+(sc.mode==='walk'?k*125:(k-(sp.length-1)/2)*165)});
  var dist=sc.mode==='walk'?WSPD*T:0;
  actors.forEach(function(ac){var inS=xs[ac.name]!=null,q=A.defPose();if(ac.keys.length)ac.keys[ac.keys.length-1].e='hold';q.p[0]=inS?xs[ac.name]:X0+9000;q.b.hip=[0,inS?(sc.mode==='walk'?68:(xs[ac.name]<X0?38:-38)):0,0];A.setKey(ac,ts,q,'io')});
  if(sc.mode==='walk'){sp.forEach(function(nm){A.applyPreset(P,byName[nm],'wlk_happy',ts+.05,T-.1,{speed:.75,ret:false,sfx:true})});
   var mid=X0+(sp.length-1)*62;P.camKeys.push({t:R(ts),c:{yaw:0,pitch:0,zoom:1.75*zk,tx:mid+30,ty:92,tz:0},e:'lin'});P.camKeys.push({t:R(ts+T-.1),c:{yaw:0,pitch:0,zoom:1.75*zk,tx:mid+dist*.97+30,ty:92,tz:0},e:'lin'});
   propsFor(sc.theme,X0,dist).forEach(function(p){P.props.push(p)})}
  else{propsFor(sc.theme,X0-900,1700).filter(function(p){return/^(tree|pine|palm|house|lamp)$/.test(p.type)&&Math.abs(p.x-X0-80)>260}).forEach(function(p){p.z=-300;P.props.push(p)})}
  var tt=ts+.15;sc.lines.forEach(function(l,li){var d=durs[li],ac=byName[l.who];P.caps.push({t0:R(tt),t1:R(tt+d-.08),a:ac?ac.id:null,text:l.text});
   if(sc.mode==='talk'){if(ac){var id='talk';for(var k=0;k<GEST.length;k++)if(GEST[k][0].test(l.act)){id=GEST[k][1];break}
     if(id==='smile'||id==='surprise'){var base=A.evalKeys(ac.keys,tt),np=A.clonePose(base);np.f=id==='surprise'?[1.25,1,1,0]:[1,.2,.3,1];A.setKey(ac,tt+.15,np,'io');A.applyPreset(P,ac,'talk',tt+.45,Math.max(.8,d-.6),{ret:true,sfx:false})}
     else A.applyPreset(P,ac,id,tt,Math.min(d,id==='talk'?d:Math.max(d,A.PRESETS.filter(function(p){return p.id===id})[0].dur||d)),{speed:1,ret:true,sfx:false})}
    var cx=X0+((xs[l.who]||X0)-X0)*.35+(sp.length>1?0:0);P.camKeys.push({t:R(tt+.1),c:{yaw:0,pitch:0,zoom:(sp.length>2?2.0:2.35)*zk,tx:cx+ (sp.length>1?0:0),ty:88,tz:0},e:'io'})}
   tt+=d});
  if(VT){P.vocab.push({t0:R(tt+.1),t1:R(tt+VT-.1),id:sc.vocab});P.sfx.push({t:R(tt+.1),id:'pop',v:.5,auto:1})}
  if(sc.mode==='talk'&&P.camKeys.length){var lk=P.camKeys[P.camKeys.length-1],cz=VT?Object.assign({},lk.c,{zoom:1.4*zk,ty:70,tx:X0+(sp.length>1?0:0)+82}):Object.assign({},lk.c);if(VT)P.camKeys.push({t:R(tt+.15),c:cz,e:'io'});P.camKeys.push({t:R(ts+T+.25),c:cz,e:'io'})}
  t=ts+T+.35});
 var endAt=null;if(cfg.end&&cfg.end.on!==false){endAt=R(t+.3);t=endAt+(cfg.end.secs||5)}
 P.dur=R(t+.4);P.engEnd=endAt?{t:endAt,title:cfg.end.title||'',sub:cfg.end.sub||'',ar:cfg.end.ar||'',secs:cfg.end.secs||5}:null;
 P.brand=cfg.brand&&(cfg.brand.logo||cfg.brand.text)?cfg.brand:null;P.lang='en';A.aiLang='en';return ps.scenes.length}
A.engBuild=build;

/* ---------- الشعار والنص وبطاقة الختام (تظهر في المعاينة والتصدير) ---------- */
var IMG={};function img(src){if(!src)return null;var r=IMG[src];if(!r){r=IMG[src]=new Image();r.src=src}return r.complete&&r.naturalWidth?r:null}
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function drawBrand(c,P,t){var b=P.brand,W=c.canvas.width,H=c.canvas.height,u=Math.min(W/1280*1.2,H/720),lg=img(b.logo),sz=(b.size||1)*84*u,t1=b.text||'',t2=b.sub||'';
 c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=9*u;c.shadowOffsetY=2*u;
 var tw=0;c.font='800 '+(.46*sz)+'px Arial,sans-serif';tw=Math.max(c.measureText(t1).width,0);c.font='700 '+(.27*sz)+'px Arial,sans-serif';tw=Math.max(tw,c.measureText(t2).width);
 var bw=(lg?sz+16*u:0)+tw,bh=sz,pos=b.pos||'bc',x0=pos[1]==='c'?(W-bw)/2:pos[1]==='l'?24*u:W-bw-24*u,y0=pos[0]==='b'?H-bh-(H>W?H*.13:22*u):(H>W?H*.07:22*u);
 if(lg){c.fillStyle='#fff';rr(c,x0,y0,sz,sz,sz*.24);c.fill();c.shadowBlur=0;c.shadowOffsetY=0;c.drawImage(lg,x0+sz*.05,y0+sz*.05,sz*.9,sz*.9);c.shadowBlur=8*u;c.shadowOffsetY=2*u}
 var tx=x0+(lg?sz+16*u:0);c.textAlign='left';c.fillStyle='#fff';c.font='800 '+(.46*sz)+'px Arial,sans-serif';c.fillText(t1,tx,y0+(t2?sz*.46:sz*.62));
 if(t2){c.fillStyle='#fde68a';c.font='700 '+(.27*sz)+'px Arial,sans-serif';c.fillText(t2,tx,y0+sz*.84)}c.restore()}
function drawEnd(c,P,t){var e=P.engEnd,b=P.brand||{},W=c.canvas.width,H=c.canvas.height,u=Math.min(W/1280*1.2,H/720),a=Math.min(1,(t-e.t)/.7),lg=img(b.logo);
 var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#4c1d95');g.addColorStop(1,'#2563eb');c.fillStyle=g;c.fillRect(0,0,W,H);c.save();c.globalAlpha=a;c.textAlign='center';
 var cy=H*.4;if(lg){var s=.85+.15*a,sz=210*u*s;c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=28*u;c.fillStyle='#fff';rr(c,W/2-sz/2,cy-sz/2-10*u,sz,sz,sz*.24);c.fill();c.shadowBlur=0;c.drawImage(lg,W/2-sz*.46,cy-sz*.46-10*u,sz*.92,sz*.92)}
 c.fillStyle='#fff';c.font='800 '+60*u+'px Arial,sans-serif';c.fillText(e.title||b.text||'',W/2,H*.73);
 if(e.ar){c.direction='rtl';c.fillStyle='#fde68a';c.font='800 '+44*u+'px Cairo,Tajawal,Arial,sans-serif';c.fillText(e.ar,W/2,H*.82);c.direction='ltr'}
 if(e.sub){c.fillStyle='rgba(255,255,255,.82)';c.font='600 '+26*u+'px Arial,sans-serif';c.fillText(e.sub,W/2,H*.9)}c.restore()}
function drawVocab(c,P,t){var W=c.canvas.width,H=c.canvas.height,u=Math.min(W/1280*1.2,H/720);(P.vocab||[]).forEach(function(v){if(t<v.t0||t>=v.t1)return;var w=VOC[v.id];if(!w)return;var a=Math.min(1,(t-v.t0)/.35,(v.t1-t)/.35),port=H>W,cols=port?2:3,rows=Math.ceil(w.length/cols),cw=(port?W*.42:W*.26),ch=64*u,pw=cols*cw+24*u,ph=rows*ch+66*u,x0=(W-pw)/2,y0=(port?H*.1:34*u)+(1-a)*-30*u;c.save();c.globalAlpha=a;c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=18*u;c.fillStyle='rgba(255,255,255,.96)';rr(c,x0,y0,pw,ph,22*u);c.fill();c.shadowBlur=0;c.fillStyle='#4c1d95';rr(c,x0,y0,pw,44*u,22*u);c.fill();c.fillRect(x0,y0+22*u,pw,22*u);c.fillStyle='#fff';c.textAlign='center';c.font='800 '+24*u+'px Arial,sans-serif';c.fillText("Today's Words  |  كلمات اليوم",W/2,y0+30*u);
 w.forEach(function(p,i){var cx=x0+12*u+(i%cols)*cw+cw/2,cy=y0+52*u+Math.floor(i/cols)*ch;c.fillStyle='#0f172a';c.font='800 '+25*u+'px Arial,sans-serif';c.fillText(p[0],cx,cy+26*u);c.direction='rtl';c.fillStyle='#7c3aed';c.font='700 '+21*u+'px Cairo,Tajawal,Arial,sans-serif';c.fillText(p[1],cx,cy+52*u);c.direction='ltr'});c.restore()})}
function drawProg(c,P,t){var W=c.canvas.width,H=c.canvas.height,end=P.engEnd?P.engEnd.t:P.dur,h=Math.max(4,H/240);c.save();c.fillStyle='rgba(255,255,255,.25)';c.fillRect(0,0,W,h);c.fillStyle='#fbbf24';c.fillRect(0,0,W*Math.min(1,t/end),h);c.restore()}
var od=A.draw;A.draw=function(c,P,t,o){if(P.engEnd&&t>=P.engEnd.t){drawEnd(c,P,t);return}od(c,P,t,o);if(P.brand&&P.brand.on!==false)drawBrand(c,P,t);if(P.vocab&&P.vocab.length)drawVocab(c,P,t);if(P.engEnd)drawProg(c,P,t)};

/* ---------- واجهة القسم ---------- */
var CSS='.en-ov{position:fixed;inset:0;background:rgba(15,23,42,.7);z-index:100007;display:flex;align-items:center;justify-content:center;direction:rtl;font-family:Cairo,system-ui,sans-serif}.en{background:#fff;color:#0f172a;border-radius:14px;width:min(920px,96vw);max-height:92vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.4)}.en-h{display:flex;align-items:center;gap:8px;padding:12px 16px;background:linear-gradient(90deg,#4c1d95,#2563eb);color:#fff;font-weight:800;border-radius:14px 14px 0 0}.en-h button{background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:8px;padding:5px 10px;cursor:pointer}.en-b{padding:14px 16px;display:grid;grid-template-columns:1fr 1fr;gap:14px}.en-b h4{margin:0 0 6px;font-size:14px;color:#4c1d95}.en-c{border:1px solid #e2e8f0;border-radius:10px;padding:10px}.en-b label{display:block;font-size:12px;color:#475569;margin:6px 0 2px}.en-b input[type=text],.en-b select,.en-b textarea{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;font:inherit;font-size:13px}.en-b textarea{height:260px;direction:ltr;font-family:ui-monospace,Menlo,monospace;font-size:12.5px}.en-tp{display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:13px}.en-tp label{display:flex;gap:6px;align-items:center;margin:0;color:#0f172a}.en-btn{display:block;width:100%;margin-top:8px;padding:9px;border:0;border-radius:9px;font-weight:800;color:#fff;cursor:pointer;background:linear-gradient(90deg,#0ea5e9,#7c3aed)}.en-btn.g{background:linear-gradient(90deg,#16a34a,#0d9488)}.en-btn.o{background:linear-gradient(90deg,#f59e0b,#ea580c)}.en-n{font-size:12px;color:#64748b;margin-top:6px;line-height:1.6}.en-w{grid-column:1/-1}@media(max-width:760px){.en-b{grid-template-columns:1fr}}';
function open(){var x=X();if(!x)return;var P=x.P();if(!document.getElementById('en-css')){var st=document.createElement('style');st.id='en-css';st.textContent=CSS;document.head.appendChild(st)}
 var old=document.querySelector('.en-ov');if(old)old.remove();var ov=document.createElement('div');ov.className='en-ov';
 var st0={};try{st0=JSON.parse(localStorage.getItem('dh_eng')||'{}')}catch(e){}
 function co(sel){return CHARS.map(function(c){return'<option'+(c.n===sel?' selected':'')+'>'+c.n+'</option>'}).join('')}
 ov.innerHTML='<div class="en"><div class="en-h"><span>🇬🇧 فيديوهات اللغة الإنجليزية — سيناريو + شخصيات + مشاهد + شعار</span><span style="flex:1"></span><button id="en-x">✕</button></div><div class="en-b">'+
 '<div class="en-c"><h4>1) الموضوعات</h4><div class="en-tp">'+TOPICS.map(function(t){return'<label><input type="checkbox" data-t="'+t.id+'"'+((st0.topics||['hello','colors','beach','pets','bye']).indexOf(t.id)>=0?' checked':'')+'>'+t.n+'</label>'}).join('')+'</div>'+
 '<label>الشخصية الأولى</label><select id="en-a">'+co(st0.a||'Sam')+'</select><label>الشخصية الثانية</label><select id="en-b2">'+co(st0.b||'Lily')+'</select><label>مستوى المحادثة</label><select id="en-lv">'+A.ENG_LEVELS.map(function(l){return'<option value="'+l[0]+'"'+((st0.lv||'kid')===l[0]?' selected':'')+'>'+l[1]+'</option>'}).join('')+'</select><label>المقاس</label><select id="en-ar"><option value="1920x1080">يوتيوب 16:9 (1920×1080)</option><option value="1080x1920">ريلز / تيك توك / شورتس 9:16</option><option value="1080x1350">إنستغرام 4:5</option><option value="1080x1080">مربع 1:1</option></select><label>مدة الفيديو</label><select id="en-len"><option value="120">دقيقتان</option><option value="180" selected>ثلاث دقائق</option></select><label>عنوان الفيديو (اختياري)</label><input type="text" id="en-ti" value="'+esc(st0.title||'Hello Friends')+'">'+
 '<button class="en-btn" id="en-gen">✨ ولّد السيناريو</button><div class="en-n" id="en-est"></div></div>'+
 '<div class="en-c"><h4>2) الشعار والنص وبطاقة الختام</h4><label>الشعار (صورة)</label><input type="file" id="en-lg" accept="image/*"><label>النص الرئيسي</label><input type="text" id="en-t1" value="'+esc(st0.t1||'Mughrid')+'"><label>النص الفرعي</label><input type="text" id="en-t2" value="'+esc(st0.t2||'Learn English the fun way')+'"><label>مكان الشعار والنص</label><select id="en-pos"><option value="bc">أسفل الوسط</option><option value="bl">أسفل اليسار</option><option value="br">أسفل اليمين</option><option value="tl">أعلى اليسار</option><option value="tr">أعلى اليمين</option></select>'+
 '<label><input type="checkbox" id="en-end" checked> بطاقة ختام في نهاية الفيديو</label><input type="text" id="en-et" value="'+esc(st0.et||'Learn English with Mughrid')+'"><input type="text" id="en-ea" value="'+esc(st0.ea||'تعلّم الإنجليزية مع مغرّد')+'" style="margin-top:4px"><label><input type="checkbox" id="en-vc" checked> بطاقة «كلمات اليوم» بالعربي بعد كل موضوع</label><label><input type="checkbox" id="en-mu"> موسيقى خلفية خفيفة</label></div>'+
 '<div class="en-c en-w"><h4>3) السيناريو (قابل للتعديل) — الصيغة: <code>@ field walk</code> مشهد مشي أو <code>@ beach talk</code> مشهد حوار، ثم <code>Sam: Hello! (wave)</code></h4><textarea id="en-tx" spellcheck="false"></textarea>'+
 '<div style="display:flex;gap:8px"><button class="en-btn g" id="en-build">🎬 ابنِ الأنيميشن</button><button class="en-btn g" id="en-exp" style="max-width:230px">⬇ تنزيل الفيديو بضغطة (بصوت إنجليزي)</button><button class="en-btn" id="en-srt" style="max-width:190px">⬇ ترجمة SRT</button><button class="en-btn" id="en-vp" style="max-width:190px;background:linear-gradient(90deg,#db2777,#7c3aed)">🎙 أصوات الشخصيات</button><button class="en-btn o" id="en-voice">🔊 ولّد الأصوات الإنجليزية (AI)</button></div><div class="en-n" style="margin-top:8px">انشر بعد التصدير: <a href="https://studio.youtube.com/" target="_blank" rel="noopener">يوتيوب</a> · <a href="https://www.tiktok.com/upload" target="_blank" rel="noopener">تيك توك</a> · <a href="https://www.instagram.com/" target="_blank" rel="noopener">إنستغرام (ريلز)</a> · <a href="https://www.facebook.com/" target="_blank" rel="noopener">فيسبوك</a> · <a href="https://x.com/compose/post" target="_blank" rel="noopener">X</a> — اختر المقاس 16:9 ليوتيوب و9:16 للريلز والشورتس وتيك توك. ملف SRT يُرفع كترجمة على يوتيوب.</div><div class="en-n">المشاهد: field/park حقول، city شوارع ومباني، beach شاطئ، snow ثلج، school فصل، room غرفة، kitchen مطبخ. «walk» تمشي الشخصيات والكاميرا تتبعها وتمرّ بالأشجار والمباني. الشفاه تتحرك بحسب نطق كل كلمة، ومع الأصوات المولّدة تتبع موجة الصوت نفسها. للأصوات: اختر مزوّدًا ومفتاحك من «🤖 صوت الذكاء الاصطناعي»، أو شغّل المعاينة بأصوات المتصفح الإنجليزية.</div></div></div></div>';
 document.body.appendChild(ov);var $=function(s){return ov.querySelector(s)};$('#en-pos').value=st0.pos||'bc';$('#en-ar').value=st0.ar||'1920x1080';
 var logo=st0.logo||(P.brand&&P.brand.logo)||'';
 function save(){try{localStorage.setItem('dh_eng',JSON.stringify({topics:[].slice.call(ov.querySelectorAll('[data-t]:checked')).map(function(i){return i.dataset.t}),a:$('#en-a').value,b:$('#en-b2').value,title:$('#en-ti').value,t1:$('#en-t1').value,t2:$('#en-t2').value,et:$('#en-et').value,ea:$('#en-ea').value,pos:$('#en-pos').value,lv:$('#en-lv').value,ar:$('#en-ar').value,logo:logo.length<900000?logo:''}))}catch(e){}}
 function est(){var p=parse($('#en-tx').value),s=0;p.scenes.forEach(function(sc){sc.lines.forEach(function(l){s+=lineDur(l.text)});s+=.7});$('#en-est').textContent=p.scenes.length?('المدة التقديرية ≈ '+Math.round(s+($('#en-end').checked?5:0))+' ثانية — '+p.scenes.length+' مشاهد'):''}
 $('#en-x').onclick=function(){save();ov.remove()};
 $('#en-lg').onchange=function(){var f=this.files[0];if(!f)return;var fr=new FileReader();fr.onload=function(){logo=fr.result;save()};fr.readAsDataURL(f)};
 $('#en-gen').onclick=function(){vocOn=$('#en-vc').checked;var a=$('#en-a').value,b=$('#en-b2').value;if(a===b){b=CHARS.filter(function(c){return c.n!==a})[0].n}var target=+$('#en-len').value-($('#en-end').checked?6:1),checked=[].slice.call(ov.querySelectorAll('[data-t]:checked')).map(function(i){return i.dataset.t}).filter(function(i){return i!=='bye'}),rest=TOPICS.map(function(t){return t.id}).filter(function(i){return i!=='bye'&&checked.indexOf(i)<0}),order=checked.concat(rest);
  function secs(ids){var p=parse(scenario(ids,a,b,'',$('#en-lv').value)),s=0;p.scenes.forEach(function(sc){sc.lines.forEach(function(l){s+=lineDur(l.text)});s+=.7});return s}
  var byeS=secs(['bye']),title=$('#en-ti').value.trim()?2.7:0,best=null,bd=1e9;for(var i=1;i<=order.length;i++){var cand=order.slice(0,i),tot=secs(cand)+byeS+title,d=Math.abs(tot-target);if(d<bd){bd=d;best=cand}}var ids=best||[];
  if(!ids.length)ids=['hello'];ids.push('bye');$('#en-tx').value=scenario(ids,a,b,$('#en-ti').value.trim(),$('#en-lv').value);est();save()};
 $('#en-tx').oninput=est;$('#en-vc').onchange=$('#en-len').onchange=$('#en-lv').onchange=function(){$('#en-gen').onclick()};$('#en-end').onchange=est;
 $('#en-build').onclick=function(){if(!$('#en-tx').value.trim())$('#en-gen').onclick();save();x.snap&&x.snap();var cfg={chars:{},brand:{logo:logo,text:$('#en-t1').value.trim(),sub:$('#en-t2').value.trim(),pos:$('#en-pos').value},end:{on:$('#en-end').checked,title:$('#en-et').value.trim(),ar:$('#en-ea').value.trim(),sub:'Fun English for kids'},music:$('#en-mu').checked?'kids':null,level:$('#en-lv').value,aspect:$('#en-ar').value};cfg.chars[$('#en-a').value]=$('#en-a').value;cfg.chars[$('#en-b2').value]=$('#en-b2').value;
  var n=build(P,$('#en-tx').value,cfg);if(!n){alert('السيناريو فارغ أو بصيغة غير صحيحة');return}x.changed();if(x.seek)x.seek(0);x.renderLeft&&x.renderLeft();x.renderTL&&x.renderTL();ov.remove()};
 $('#en-exp').onclick=function(){if(!P.caps.length){alert('ابنِ الأنيميشن أولًا');return}save();ov.remove();if(!(P.clips&&P.clips.length)&&x.S)x.S.speak=true;x.all&&x.all();if(x.exportVideo)x.exportVideo()};
 $('#en-vp').onclick=function(){if(!P.caps.length)$('#en-build').onclick();setTimeout(voicesPanel,150)};
 $('#en-srt').onclick=function(){if(!P.caps.length||!A.exportSubs){alert('ابنِ الأنيميشن أولًا');return}var b=new Blob([A.exportSubs(P,false)],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='english-lesson.srt';a.click()};
 $('#en-voice').onclick=function(){if(!P.caps.length){alert('ابنِ الأنيميشن أولًا');return}A.aiLang='en';ov.remove();if(A.openAiVoice)A.openAiVoice('all')};
 $('#en-gen').onclick();if(st0.logo)logo=st0.logo}
A.openEnglish=open;
/* ---------- أصوات الشخصيات: تبديل الصوت والنبرة والسرعة ---------- */
var AIV={openai:['alloy','ash','ballad','coral','echo','fable','nova','onyx','sage','shimmer','verse'],google:['en-US-Neural2-F','en-US-Neural2-D','en-US-Neural2-C','en-US-Neural2-A','en-US-Neural2-H','en-US-Neural2-J','en-GB-Neural2-A','en-GB-Neural2-B','en-GB-Neural2-C','en-GB-Neural2-D','en-AU-Neural2-A','en-AU-Neural2-B'],elevenlabs:['EXAVITQu4vr4xnSDxMaL','TX3LPaxmHKxFdv7VOQHJ','21m00Tcm4TlvDq8ikWAM','pNInz6obpgDQGcFmaJgB','AZnzlk1XvdvUeBnXmlld','ErXwobaYiN019PkySvjV']};
var STY=[['kid','👶 طفل مرِح',1.25,.95],['cheer','😄 حماسي',1.12,1.05],['calm','😌 هادئ',1,.85],['deep','🧔 عميق',.8,.92],['teach','👩‍🏫 معلّم واضح',1,.82],['fast','⚡ سريع',1.05,1.2]];
function voicesPanel(){var x=X(),P=x.P();if(!P.actors.length){alert('ابنِ الأنيميشن أولًا');return}var old=document.querySelector('.en-ov2');if(old)old.remove();var ov=document.createElement('div');ov.className='en-ov en-ov2';ov.style.zIndex=100009;
 var vs=[];try{vs=speechSynthesis.getVoices().filter(function(v){return/^en/i.test(v.lang)})}catch(e){}
 function row(a,i){var vv=a.voice||(a.voice={});return'<div class="en-c" data-i="'+i+'"><h4>'+esc(a.name)+(a.eng&&a.eng.f?' 👧':' 👦')+'</h4><label>صوت المتصفح (للمعاينة والتصدير بالتسجيل)</label><select data-k="tts"><option value="">تلقائي (أفضل صوت إنجليزي)</option>'+vs.map(function(v){return'<option value="'+esc(v.voiceURI)+'"'+(vv.tts===v.voiceURI?' selected':'')+'>'+esc(v.name)+' ('+v.lang+')</option>'}).join('')+'</select>'+
  '<label>صوت الذكاء الاصطناعي (OpenAI / Google / ElevenLabs)</label><select data-k="ai"><option value="">تلقائي حسب الجنس</option>'+Object.keys(AIV).map(function(k){return'<optgroup label="'+k+'">'+AIV[k].map(function(n){return'<option value="'+n+'"'+(vv.ai===n?' selected':'')+'>'+n+'</option>'}).join('')+'</optgroup>'}).join('')+'</select>'+
  '<label>النمط الجاهز</label><select data-k="sty"><option value="">—</option>'+STY.map(function(t){return'<option value="'+t[0]+'">'+t[1]+'</option>'}).join('')+'</select>'+
  '<label>النبرة <b data-o="tp">'+(vv.tp||1)+'</b></label><input type="range" data-k="tp" min=".5" max="1.8" step=".05" value="'+(vv.tp||1)+'" style="width:100%"><label>السرعة <b data-o="tr">'+(vv.tr||1)+'</b></label><input type="range" data-k="tr" min=".5" max="1.4" step=".05" value="'+(vv.tr||1)+'" style="width:100%"><button class="en-btn" data-k="pv">▶ معاينة</button></div>'}
 ov.innerHTML='<div class="en"><div class="en-h"><span>🎙 أصوات الشخصيات — بدّل الصوت والنبرة والسرعة</span><span style="flex:1"></span><button id="v-x">✕ تم</button></div><div class="en-b">'+P.actors.map(row).join('')+'<div class="en-n en-w">أصوات المتصفح تختلف حسب جهازك (على Windows/Edge تظهر أصوات Microsoft الطبيعية مثل Aria وGuy). أصوات الذكاء الاصطناعي تُستخدم عند «ولّد كل الحوار» وتحتاج مفتاح المزوّد المختار.</div></div></div>';document.body.appendChild(ov);
 ov.querySelector('#v-x').onclick=function(){x.changed();ov.remove()};
 ov.querySelectorAll('.en-c').forEach(function(c){var a=P.actors[+c.dataset.i],vv=a.voice||(a.voice={});
  function g(k){return c.querySelector('[data-k="'+k+'"]')}
  g('tts').onchange=function(){vv.tts=this.value||undefined};g('ai').onchange=function(){vv.ai=this.value||undefined};
  g('tp').oninput=function(){vv.tp=+this.value;c.querySelector('[data-o=tp]').textContent=this.value};g('tr').oninput=function(){vv.tr=+this.value;c.querySelector('[data-o=tr]').textContent=this.value};
  g('sty').onchange=function(){var t=STY.filter(function(q){return q[0]===this.value}.bind(this))[0];if(!t)return;vv.tp=t[2];vv.tr=t[3];g('tp').value=t[2];g('tr').value=t[3];c.querySelector('[data-o=tp]').textContent=t[2];c.querySelector('[data-o=tr]').textContent=t[3]};
  g('pv').onclick=function(){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance('Hello! My name is '+a.name+'. Nice to meet you!'),v=vs.filter(function(q){return q.voiceURI===vv.tts})[0]||vs[0];u.lang='en-US';if(v){u.voice=v;u.lang=v.lang}u.pitch=vv.tp||1;u.rate=vv.tr||1;speechSynthesis.speak(u)}catch(e){alert('المعاينة غير مدعومة')}}})}
A.engVoices=voicesPanel;
A.EXTRA_CMDS=(A.EXTRA_CMDS||[]).concat([['🇬🇧 فيديوهات اللغة الإنجليزية (سيناريو + مشي + شعار)','أداة',open]]);
var oP=A.paneEdit;A.paneEdit=function(pn,x){oP(pn,x);var d=document.createElement('div');d.innerHTML='<div class="an-row"><button id="en-open" style="flex:1;background:linear-gradient(90deg,#4c1d95,#2563eb);color:#fff;font-weight:800">🇬🇧 فيديوهات اللغة الإنجليزية (سيناريو · مشي · شعار)</button></div>';pn.insertBefore(d,pn.firstChild);d.querySelector('#en-open').onclick=open};
})();
