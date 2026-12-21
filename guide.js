(() => {
'use strict';
const KEY='shrutlekhan.guide.v3', DEMO='suno-likho-tour-example';
const coach=document.getElementById('tour-coach');
if(!coach)return;
const text={
hi:{name:'हिंदी',label:'ऐप की गाइड',skip:'गाइड छोड़ें',audio:'निर्देश सुनें',mute:'आवाज़ बंद',quiet:'बिना आवाज़ शुरू करें',begin:'आवाज़ के साथ शुरू करें',fill:'उदाहरण भरें',done:'गाइड पूरी करें',noAudio:'आवाज़ उपलब्ध नहीं है। नीचे लिखे निर्देश पढ़ें।',hint:'सुनहरे घेरे वाले हिस्से पर दबाएँ।',welcome:['सुनो लिखो में स्वागत है!','इसी ऐप में एक छोटा अभ्यास करके सीखें। गाइड का उदाहरण आपकी असली सूची या प्रगति में सेव नहीं होगा।'],create:['नई सूची बनाएँ','नीचे Create a word list बटन पर दबाएँ।'],form:['एक शब्द लिखें','सूची का नाम और भाषा चुनें। Words में एक शब्द लिखें, या उदाहरण भरें। फिर Save word list दबाएँ। गाइड में सिर्फ पहला शब्द इस्तेमाल होगा।'],start:['अभ्यास शुरू करें','आपकी उदाहरण सूची तैयार है। हाइलाइट किए गए Start practice बटन पर दबाएँ।'],listen:['शब्द ध्यान से सुनें','स्पीकर दबाएँ। जो शब्द सुनें, उसे अपनी कॉपी में लिखें।'],next:['अब अपना उत्तर जाँचें','ज़रूरत हो तो शब्द दोबारा सुनें। लिखने के बाद Review answers दबाएँ।'],mark:['कॉपी से उत्तर मिलाएँ','सही शब्द देखें। सही लिखा है तो Correct दबाएँ, नहीं तो Retry दबाएँ।'],save:['परिणाम देखें','Save results दबाएँ। गाइड का स्कोर आपकी असली प्रगति में नहीं जुड़ेगा।'],result:['बहुत बढ़िया!','यह आपका उदाहरण परिणाम है। View progress दबाकर देखें कि असली अभ्यास की प्रगति कहाँ मिलती है।'],progress:['आपने सीख लिया!','यहाँ असली अभ्यास का स्कोर, स्ट्रीक और कठिन शब्द दिखेंगे। गाइड पूरी करें और अपना पाठ चुनें।']},
en:{name:'English',label:'Interactive guide',skip:'Exit guide',audio:'Listen to guide',mute:'Mute',quiet:'Start without audio',begin:'Start with audio',fill:'Fill example',done:'Finish guide',noAudio:'Audio is unavailable. Read the instructions below instead.',hint:'Tap the control outlined in gold.',welcome:['Welcome to Suno Likho!','Learn by doing a short practice inside the real app. Your example list and score will not be saved to your learning history.'],create:['Create a word list','Tap the highlighted Create a word list button below.'],form:['Enter one word','Choose a list name and language. Type a word in the Words field or use Fill example, then tap Save word list. Only the first word is used in this guided practice.'],start:['Start your practice','Your example list is ready. Tap its highlighted Start practice button.'],listen:['Listen to the word','Tap the speaker and write the word you hear in your notebook.'],next:['Ready to check?','Replay if you need to hear the word again. Once you have written it, tap Review answers.'],mark:['Check your notebook','Compare your spelling with the answer. Tap Correct or Retry.'],save:['See your result','Tap Save results. This example score will not be added to your real learning history.'],result:['Well done!','This is your example result. Tap View progress to find out where real scores and revision words appear.'],progress:['You know the app now!','Real practice scores, streaks and difficult words will appear here. Finish the guide and choose your own lesson.']}
};
const steps=['create','form','start','listen','next','mark','save','result','progress'];
let active=false,phase='welcome',lang='hi',audio=false,temp=null,token=0,watchdog=null,target=null;
const copy=()=>text[lang];
const pathNow=()=>location.hash.slice(1)||'home';
function read(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}}
function remember(){try{localStorage.setItem(KEY,JSON.stringify({seen:true,lang}));}catch{}}
function stopNarration(){token++;clearTimeout(watchdog);watchdog=null;if(synth)synth.cancel();}
function announce(){
 if(!audio||!active)return;
 // A spoken instruction must never overlap the actual dictation.
 stopAudio();stopNarration();
 if(!speechSupported||!synth){notice(copy().noAudio);return;}
 const l=lang==='hi'?'hi-IN':'en-IN',voices=synth.getVoices(),voice=voices.find(v=>v.lang.toLowerCase()===l.toLowerCase()&&v.localService)||voices.find(v=>v.lang.toLowerCase()===l.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(l.slice(0,2)));
 if(voices.length&&!voice){notice(copy().noAudio);return;}
 const u=new SpeechSynthesisUtterance(copy()[phase].join('. '));u.lang=l;u.rate=.87;if(voice)u.voice=voice;
 const mark=++token;const failed=()=>{if(mark===token){stopNarration();notice(copy().noAudio);}};
 u.onerror=failed;u.onend=()=>{if(mark===token){clearTimeout(watchdog);watchdog=null;}};
 watchdog=setTimeout(failed,45000);try{synth.speak(u);}catch{failed();}
}
function notice(s){const el=document.getElementById('tour-notice');if(el)el.textContent=s;}
function selector(){
 return {create:'.hero [data-action="new"]',form:'#list-words',start:'[data-action="start"][data-id="'+DEMO+'"]',listen:'.speaker',next:'.practice-controls [data-action="next"]',mark:'.review-row .actions',save:'[data-action="finish"]',result:'[data-action="history"]',progress:'.stats'}[phase]||null;
}
function clearHighlight(){if(target)target.classList.remove('tour-spotlight');target=null;document.querySelectorAll('.tour-secondary').forEach(el=>el.classList.remove('tour-secondary'));}
function revealTarget(){
 clearHighlight();const s=selector();target=s?document.querySelector(s):null;if(!target)return;
 target.classList.add('tour-spotlight');
 if(phase==='form')document.querySelector('#list-form button[type="submit"]')?.classList.add('tour-secondary');
 if(phase==='mark')document.querySelectorAll('.review-row .mark').forEach(el=>el.classList.add('tour-secondary'));
 const rect=target.getBoundingClientRect(),bar=coach.getBoundingClientRect(),top=Math.max(0,bar.bottom)+12,bottom=(window.visualViewport?.height||window.innerHeight)-18;
 if(rect.top<top||rect.bottom>bottom){const delta=rect.top<top?rect.top-top:Math.min(rect.bottom-bottom,rect.top-top);window.scrollBy({top:delta,behavior:'instant'});}
}
function renderCoach(scroll=true){
 if(!active)return;const c=copy(),[title,body]=c[phase],n=steps.indexOf(phase)+1;coach.hidden=false;coach.lang=lang==='hi'?'hi':'en';coach.innerHTML='<div class="tour-inner"><div class="tour-top"><span class="tour-label"><span class="tour-dot"></span>'+c.label+(n?' · '+n+'/'+steps.length:'')+'</span><button type="button" class="tour-link" data-tour="skip">'+c.skip+'</button></div><div class="tour-title">'+title+'</div><p>'+body+'</p><div class="tour-actions">'+(phase==='welcome'?'<div class="tour-language" role="group" aria-label="Guide language"><button type="button" lang="hi" data-tour="lang" data-lang="hi" aria-pressed="'+(lang==='hi')+'">हिंदी</button><button type="button" lang="en" data-tour="lang" data-lang="en" aria-pressed="'+(lang==='en')+'">English</button></div><button class="btn primary" type="button" data-tour="begin">'+c.begin+'</button><button class="btn secondary" type="button" data-tour="quiet">'+c.quiet+'</button>':'<button type="button" class="btn secondary" data-tour="audio">🔊 '+c.audio+'</button>'+(audio?'<button type="button" class="tour-link" data-tour="mute">'+c.mute+'</button>':'')+(phase==='form'?'<button class="btn primary" type="button" data-tour="fill">'+c.fill+'</button>':'')+(phase==='progress'?'<button class="btn primary" type="button" data-tour="done">'+c.done+'</button>':''))+'</div><span class="tour-notice" id="tour-notice" role="status" aria-live="polite"></span></div>';
 document.documentElement.style.setProperty('--tour-height',coach.offsetHeight+'px');
 if(scroll)revealTarget();else{clearHighlight();const s=selector();target=s?document.querySelector(s):null;target?.classList.add('tour-spotlight');}
}
function enter(p,narrate=true){phase=p;renderCoach();if(narrate&&audio)announce();}
function clean({goHome=false}={}){
 if(!active)return;const hadDemo=!!temp;active=false;stopAudio();stopNarration();remember();clearHighlight();coach.hidden=true;coach.innerHTML='';document.documentElement.style.removeProperty('--tour-height');temp=null;
 if(session?.list?.id===DEMO)resetSession();if(result?.demo)result=null;
 if(goHome&&(hadDemo||!['home','library'].includes(pathNow())))route('home');else if(hadDemo&&['home','library'].includes(pathNow()))home();
}
function open(){
 if(active){coach.scrollIntoView({block:'start'});return;}
 if(!['home','library'].includes(pathNow())&&!confirm(lang==='hi'?'गाइड शुरू करने के लिए मुख्य पृष्ठ पर जाएँ? अधूरा अभ्यास सेव नहीं होगा।':'Go to home to start the guide? Unsaved practice will be discarded.'))return;
 const prev=read(KEY)||read('shrutlekhan.guide.v2')||read('shrutlekhan.guide.v1');lang=prev?.lang==='en'?'en':'hi';audio=false;temp=null;phase='welcome';active=true;
 if(!['home','library'].includes(pathNow()))route('home');
 renderCoach();window.scrollTo({top:0,behavior:'instant'});
}
function begin(withAudio){audio=withAudio;listFilter='all';listSearch='';phase='create';if(pathNow()!=='home'){route('home');}else{home();enter('create');}}
function sync(path){
 if(!active)return;
 if(phase==='welcome'){if(!['home','library'].includes(path))clean();return;}
 if(phase==='create'&&path==='new'){
   const name=document.getElementById('list-name'),language=document.getElementById('list-lang');
   if(name&&!name.value)name.value=lang==='hi'?'Guide · Hindi':'Guide · English';
   if(language)language.value=lang==='hi'?'hi-IN':'en-IN';enter('form');return;
 }
 if(phase==='start'&&path==='home'){enter('start');return;}
 if(phase==='start'&&path==='practice'){enter('listen');return;}
 if(phase==='next'&&path==='review'){enter('mark');return;}
 if(phase==='save'&&path==='result'){enter('result');return;}
 if(phase==='result'&&path==='history'){enter('progress');return;}
 const expected={create:'home',form:'new',listen:'practice',next:'practice',mark:'review',save:'review',progress:'history'}[phase];
 if(path===expected){renderCoach();if(phase==='create'&&audio)announce();return;}
 // Browser back/forward or unexpected navigation exits rather than trapping the user.
 clean({goHome:!!temp&&['practice','review','result'].includes(path)});
}
function captureList(item){
 if(!active||phase!=='form')return false;
 temp={id:DEMO,name:(lang==='hi'?'गाइड का उदाहरण · ':'Guide example · ')+item.name,lang:item.lang,words:item.words.slice(0,1),sample:true,level:'Guide'};
 listFilter='all';listSearch='';phase='start';return true;
}
function heard(){if(active&&phase==='listen'){enter('next',false);}}
function marked(all){if(active&&all&&phase==='mark')enter('save');}
function allowedClick(e){
 if(!active||phase==='welcome'||coach.contains(e.target))return;
 const control=e.target.closest('button,a,summary,input,textarea,select,label');
 if(!control)return;
 const a=control.dataset.action;
 let allowed=false;
 if(phase==='create')allowed=control.matches('.hero [data-action="new"]');
 else if(phase==='form')allowed=!!control.closest('#list-form')&&!control.matches('a');
 else if(phase==='start')allowed=a==='start'&&control.dataset.id===DEMO;
 else if(phase==='listen')allowed=a==='speak'||a==='slow';
 else if(phase==='next')allowed=['speak','slow','next'].includes(a);
 else if(phase==='mark'||phase==='save')allowed=a==='mark'||(phase==='save'&&a==='finish');
 else if(phase==='result')allowed=a==='history';
 if(!allowed){e.preventDefault();e.stopImmediatePropagation();notice(copy().hint);revealTarget();return;}
 if(a==='speak'||a==='slow'||a==='next')stopNarration();
}
coach.addEventListener('click',e=>{
 const b=e.target.closest('[data-tour]');if(!b||!active)return;const a=b.dataset.tour;
 if(a==='lang'){lang=b.dataset.lang==='en'?'en':'hi';renderCoach(false);}
 else if(a==='begin'||a==='quiet')begin(a==='begin');
 else if(a==='skip')clean({goHome:phase!=='welcome'});
 else if(a==='done')clean();
 else if(a==='audio'){audio=true;renderCoach(false);announce();}
 else if(a==='mute'){audio=false;stopNarration();renderCoach(false);}
 else if(a==='fill'){
   const name=document.getElementById('list-name'),words=document.getElementById('list-words'),language=document.getElementById('list-lang');
   if(name&&words&&language){name.value=lang==='hi'?'My Hindi words':'My English words';language.value=lang==='hi'?'hi-IN':'en-IN';words.value=lang==='hi'?'कमल':'garden';words.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#list-form button[type="submit"]')?.focus({preventScroll:true});notice(lang==='hi'?'अब Save word list दबाएँ।':'Now tap Save word list.');}
 }
});
document.addEventListener('click',allowedClick,true);
document.addEventListener('keydown',e=>{if(active&&e.key==='Escape'){e.preventDefault();clean({goHome:phase!=='welcome'});}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){stopNarration();audio=false;renderCoach(false);}});
window.addEventListener('pagehide',()=>{if(active)stopNarration();});
document.querySelectorAll('[data-open-guide]').forEach(b=>b.addEventListener('click',open));
window.SunoTour={getList:()=>active?temp:null,isDemo:id=>active&&id===DEMO,captureList,sync,heard,marked};
if(!read(KEY)?.seen&&['home','library'].includes(pathNow()))open();
})();
