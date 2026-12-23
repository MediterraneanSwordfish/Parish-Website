
   let lang='vi';const pages=[...document.querySelectorAll('.page')];const home=document.querySelectorAll('.homeonly');function navigate(id){if(typeof stopSpeaking==='function'){stopSpeaking();clearSentenceMarks()}if(!document.getElementById(id))id='home';pages.forEach(p=>p.classList.toggle('active',p.id===id));home.forEach(x=>{const hide=id!=='home'||(x.id==='featured-message'&&getFeatured().enabled===false);x.classList.toggle('hidden',hide);x.hidden=hide;});document.body.dataset.currentPage=id;document.querySelectorAll('.navgroup').forEach(d=>d.open=false);document.querySelector('.navwrap').classList.remove('open');document.getElementById('mobileToggle').setAttribute('aria-expanded','false');window.scrollTo({top:0,behavior:'instant'});document.title=(id==='home'?'Giáo Xứ':document.getElementById(id).dataset['title'+(lang==='vi'?'Vi':'En')])+' · Các Thánh Tử Đạo Việt Nam'}document.addEventListener('click',e=>{const a=e.target.closest('a[data-page]');if(a){e.preventDefault();location.hash=a.dataset.page;navigate(a.dataset.page)}});window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)||'home'));document.getElementById('mobileToggle').addEventListener('click',()=>{let n=document.querySelector('.navwrap');n.classList.toggle('open');document.getElementById('mobileToggle').setAttribute('aria-expanded',n.classList.contains('open'))});document.getElementById('lang').addEventListener('change',e=>{lang=e.target.value;document.documentElement.lang=lang;document.querySelectorAll('[data-vi][data-en]').forEach(el=>el.textContent=el.dataset[lang]);navigate(location.hash.slice(1)||'home')});document.getElementById('font').addEventListener('change',e=>document.body.style.setProperty('--fs',e.target.value+'px'));const themes={ordinary:['#267348','#17462f','#e4f3e9','#f5faf6','Mùa Thường Niên / Ordinary Time'],advent:['#69408c','#42245f','#f1e8f8','#faf7fd','Mùa Vọng / Advent'],christmas:['#a87921','#5c4216','#fff2d7','#fffaf0','Mùa Giáng Sinh / Christmas'],lent:['#70438f','#47265e','#f2e8fa','#faf7fd','Mùa Chay / Lent'],easter:['#a87921','#5c4216','#fff2d7','#fffaf0','Mùa Phục Sinh / Easter'],red:['#ae3440','#6d202b','#fbe8ea','#fff8f8','Lễ Tử Đạo / Pentecost'],rose:['#ac4675','#702648','#fbeaf2','#fff8fb','Chúa Nhật Hồng / Rose Sunday']};function easter(y){let a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k+7)%7,m=Math.floor((a+11*h+22*l)/451),n=Math.floor((h+l-7*m+114)/31);return new Date(y,n-1,((h+l-7*m+114)%31)+1)}function advent(y){let d=new Date(y,10,27);while(d.getDay())d.setDate(d.getDate()+1);return d}function season(d){let y=d.getFullYear(),v=new Date(y,d.getMonth(),d.getDate()),e=easter(y),ash=new Date(e),p=new Date(e),gaud=new Date(advent(y));ash.setDate(e.getDate()-46);p.setDate(e.getDate()+49);gaud.setDate(gaud.getDate()+14);let rose=new Date(e);rose.setDate(e.getDate()-21);if(d.getMonth()===10&&d.getDate()===24||+v===+p)return'red';if(+v===+gaud||+v===+rose)return'rose';if(v>=advent(y)&&v<new Date(y,11,25))return'advent';if(v>=new Date(y,11,25)||v<new Date(y,0,7))return'christmas';if(v>=ash&&v<e)return'lent';let end=new Date(p);end.setDate(p.getDate()+1);if(v>=e&&v<end)return'easter';return'ordinary'}function applySeason(s){let t=themes[s]||themes.ordinary;document.documentElement.dataset.season=s in themes?s:'ordinary';['--primary','--deep','--soft','--bg'].forEach((v,i)=>document.documentElement.style.setProperty(v,t[i]));document.getElementById('seasonLabel').textContent=t[4];document.querySelector('meta[name="theme-color"]')?.setAttribute('content',t[1]);}document.getElementById('season').addEventListener('change',e=>applySeason(e.target.value==='auto'?season(new Date()):e.target.value));applySeason(season(new Date()));



// Neural TTS with sentence-aligned highlighting. Browser TTS is the offline fallback.
let speechSession=0, activeReadingElement=null, voiceAudio=null, voiceAbort=null, voiceTimer=null;
let currentSpeech=null;
function voiceMessage(vi,en){return lang==='vi'?vi:en}
function clearReadingHighlight(){
  if(activeReadingElement){activeReadingElement.classList.remove('voice-reading-active');activeReadingElement=null}
}
function setHomeVoicePlaying(playing){
  const bar=document.getElementById('homepage-voice');if(!bar)return;
  const start=bar.querySelector('.listen-start'),stop=bar.querySelector('.listen-stop');
  if(start)start.hidden=playing;if(stop)stop.hidden=!playing;
}
function stopSpeaking(){
  speechSession++;
  if(voiceTimer!==null){clearTimeout(voiceTimer);voiceTimer=null}
  if(voiceAbort){voiceAbort.abort();voiceAbort=null}
  if(voiceAudio){voiceAudio.pause();voiceAudio.removeAttribute('src');voiceAudio.load();voiceAudio=null}
  if('speechSynthesis' in window)window.speechSynthesis.cancel();
  currentSpeech=null;clearReadingHighlight();
  document.querySelectorAll('.listen-status').forEach(el=>el.textContent='');
  setHomeVoicePlaying(false);
}
function readingBlocks(container){
  const roots=container.id==='homepage-voice'
    ? [...document.querySelectorAll('#homepage-content .hero h1, #homepage-content .hero p:not(.eyebrow), #homepage-content .tilecontent, #featured-title, #featured-content, #featured-signature, .homeblocks .clergy .panel')]
    : [...container.querySelectorAll('.pagehead h2, .about-history, .panel, .bodycopy')];
  const blocks=[];
  for(const root of roots){
    if(!root||root.closest('[hidden],.hidden'))continue;
    const descendants=[...root.querySelectorAll('h2,h3,h4,p,li')].filter(el=>!el.querySelector('h2,h3,h4,p,li'));
    for(const el of descendants.length?descendants:[root]){
      if(el.closest('[hidden],.reading-tools,.audioBar'))continue;
      const text=(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim();
      if(text&&!blocks.some(item=>item.el===el))blocks.push({el,text});
    }
  }
  return blocks;
}
// Return exact character ranges so displayed text is never rewritten for speech.
// Protect abbreviations, decimals, initials, and common address markers.
function sentenceRanges(text){
  const protectedChars=new Set();
  const protect=(regex)=>{for(const match of text.matchAll(regex)){
    const dot=match[0].lastIndexOf('.');if(dot>=0)protectedChars.add(match.index+dot);
  }};
  protect(/\b\d+\.(?=\d)/g); // 3.14
  protect(/\b(?:TP|Tp|ThS|TS|Dr|Mr|Mrs|Ms|St|P|Q|Ph|No|Ave|Rd|Blvd|O|D)\.(?=\s|$|\p{L})/gu);
  // Consecutive initials: O.P., U.S.A., A. B. etc.
  for(const m of text.matchAll(/\b(?:[A-ZĐ]\.){2,}/g)){
    for(let i=m.index;i<m.index+m[0].length;i++)if(text[i]==='.')protectedChars.add(i);
  }
  for(const m of text.matchAll(/\b[A-ZĐ]\.\s+(?=[A-ZĐ][a-zà-ỹ])/gu))protectedChars.add(m.index+1);
  const ranges=[];let start=0;
  for(let i=0;i<text.length;i++){
    const ch=text[i];if(!'.!?…'.includes(ch)||protectedChars.has(i))continue;
    if(ch==='.'&&text[i+1]==='.')continue;
    let end=i+1;
    while(end<text.length&&'.!?…'.includes(text[end]))end++;
    while(end<text.length&&/[”"’')\]]/.test(text[end]))end++;
    if(end<text.length&&!/\s/.test(text[end]))continue;
    const value=text.slice(start,end).trim();if(value)ranges.push({text:value,start:start+text.slice(start,end).indexOf(value),end});
    start=end;i=end-1;
  }
  if(start<text.length){const rest=text.slice(start);const value=rest.trim();if(value)ranges.push({text:value,start:start+rest.indexOf(value),end:text.length})}
  return ranges;
}
// Map each sentence to text nodes; preserves links, emphasis, and other HTML.
// CSS Highlight API paints a Range without inserting spans into text.
// This preserves Vietnamese glyph shaping, spacing, and typography.
const VOICE_HIGHLIGHT_KEY='parish-current-sentence';
function makeSentenceHighlights(el){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode(node){
    if(!node.nodeValue.trim()||node.parentElement.closest('button,script,style,.reading-tools'))return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT;
  }});
  const nodes=[];let full='';
  while(walker.nextNode()){
    const node=walker.currentNode;
    nodes.push({node,start:full.length,end:full.length+node.nodeValue.length});
    full+=node.nodeValue;
  }
  return sentenceRanges(full).map(item=>{
    const first=nodes.find(n=>n.end>item.start);
    const last=nodes.find(n=>n.end>=item.end && n.start<item.end);
    let range=null;
    if(first&&last){
      range=document.createRange();
      range.setStart(first.node,item.start-first.start);
      range.setEnd(last.node,item.end-last.start);
    }
    return {...item,el,range};
  });
}
function clearSentenceMarks(){
  if('highlights' in CSS)CSS.highlights.delete(VOICE_HIGHLIGHT_KEY);
  document.querySelectorAll('.voice-reading-fallback').forEach(el=>el.classList.remove('voice-reading-fallback'));
}
function highlightSentence(piece){
  clearSentenceMarks();clearReadingHighlight();
  activeReadingElement=piece.el;
  // Hero heading: do not paint a partial text range. Chromium can split Vietnamese glyph shaping at highlight boundaries.
  // Highlight the whole heading using an outline, without touching any glyph.
  if(piece.el.matches('.hero h1')){
    // No highlight on hero title: avoid Vietnamese glyph shaping glitches.
  }else if(piece.range && 'highlights' in CSS && typeof Highlight!=='undefined'){
    CSS.highlights.set(VOICE_HIGHLIGHT_KEY,new Highlight(piece.range));
  }else{
    // Older browsers: highlight the block without modifying its text nodes.
    piece.el.classList.add('voice-reading-fallback');
  }
  if(piece.el.scrollIntoView)piece.el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
}
function pauseFor(text,last){return last?480:/[!?]$/.test(text)?290:210}
function waitSpeech(ms,session){return new Promise(resolve=>{voiceTimer=setTimeout(()=>{voiceTimer=null;resolve(session===speechSession)},ms)})}
async function neuralAudio(text,locale,signal){
  const res=await fetch('/.netlify/functions/neural-tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,locale}),signal});
  if(!res.ok)throw Error('Neural TTS unavailable');
  return URL.createObjectURL(await res.blob());
}
function playAudio(url,session){return new Promise((resolve,reject)=>{
  if(session!==speechSession){URL.revokeObjectURL(url);resolve(false);return}
  const audio=new Audio();voiceAudio=audio;audio.preload='auto';audio.src=url;
  const cleanup=()=>{URL.revokeObjectURL(url);if(voiceAudio===audio)voiceAudio=null};
  audio.onended=()=>{cleanup();resolve(true)};
  audio.onerror=()=>{cleanup();reject(Error('Audio playback failed'))};
  audio.play().catch(e=>{cleanup();reject(e)});
})}
function browserSentence(text,locale,session){return new Promise((resolve,reject)=>{
  if(!('speechSynthesis' in window)){reject(Error('Browser speech unavailable'));return}
  const synth=window.speechSynthesis,utt=new SpeechSynthesisUtterance(text);
  utt.lang=locale;utt.rate=locale==='vi-VN'?0.94:0.98;
  const voices=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith(locale.slice(0,2)));
  // Do not silently pronounce Vietnamese using an English device voice.
  if(locale==='vi-VN'&&!voices.length){
    reject(Error('NO_VIETNAMESE_VOICE'));return;
  }
  utt.voice=voices.find(v=>/natural|neural|enhanced/i.test(v.name))||voices[0]||null;
  utt.onend=()=>resolve(session===speechSession);
  utt.onerror=e=>e.error==='canceled'?resolve(false):reject(Error(e.error));
  currentSpeech=utt;synth.speak(utt);
})}
async function startSpeaking(container){
  const status=container.querySelector('.listen-status');if(!status)return;
  stopSpeaking();clearSentenceMarks();
  const session=speechSession,locale=lang==='vi'?'vi-VN':'en-US';
  const blocks=readingBlocks(container),pieces=blocks.flatMap(({el})=>makeSentenceHighlights(el));
  if(!pieces.length){status.textContent=voiceMessage('Chưa có nội dung để đọc.','No text to read.');return}
  setHomeVoicePlaying(container.id==='homepage-voice');
  status.textContent=voiceMessage('Đang chuẩn bị giọng đọc…','Preparing speech…');
  const controller=new AbortController();voiceAbort=controller;
  let useNeural=true;
  try{
    for(let i=0;i<pieces.length;i++){
      if(session!==speechSession)return;
      const piece=pieces[i];highlightSentence(piece);
      status.textContent=voiceMessage(`Đang đọc câu ${i+1}/${pieces.length}`,`Reading sentence ${i+1}/${pieces.length}`);
      let played=false;
      if(useNeural){
        try{const url=await neuralAudio(piece.text,locale,controller.signal);if(session!==speechSession){URL.revokeObjectURL(url);return}played=await playAudio(url,session)}
        catch(e){if(session!==speechSession)return;useNeural=false;status.textContent=voiceMessage('Đang dùng giọng đọc của thiết bị.','Using device voice.');}
      }
      if(!played){if(session!==speechSession)return;await browserSentence(piece.text,locale,session)}
      if(session!==speechSession)return;
      if(i<pieces.length-1)await waitSpeech(pauseFor(piece.text,pieces[i+1].el!==piece.el),session);
    }
    if(session===speechSession)status.textContent=voiceMessage('Đã đọc xong.','Finished.');
  }catch(e){if(session===speechSession)status.textContent=e.message==='NO_VIETNAMESE_VOICE'?'Thiết bị chưa có giọng tiếng Việt. Hãy bật Azure Neural TTS hoặc cài giọng tiếng Việt trên thiết bị.':voiceMessage('Không thể phát giọng đọc.','Speech playback failed.');}
  finally{if(session===speechSession){clearReadingHighlight();clearSentenceMarks();setHomeVoicePlaying(false);voiceAbort=null;voiceAudio=null;currentSpeech=null}}
}
document.addEventListener('click',e=>{
  const play=e.target.closest('.listen-start'),stop=e.target.closest('.listen-stop');
  if(stop){stopSpeaking();clearSentenceMarks();return}
  if(play){const container=play.closest('.page, #homepage-voice');if(container)startSpeaking(container)}
});
document.getElementById('lang').addEventListener('change',()=>{stopSpeaking();clearSentenceMarks()});
window.addEventListener('hashchange',()=>{stopSpeaking();clearSentenceMarks()});

// Featured message: editable on this device via editor.html; no server synchronization.
const FEATURE_KEY='parish-featured-v1';
const FEATURE_DEFAULT={
  kicker:'LỜI NGỎ – TÂM TÌNH CỦA CHA CHÁNH XỨ',
  title:'Kính chào quý ông bà và anh chị em,',
  body:'Chào mừng quý vị đến với Giáo xứ Các Thánh Tử Đạo Việt Nam!\n\nLà một gia đình đức tin, chúng ta được mời gọi sống hiệp nhất trong Chúa Kitô, yêu thương nhau và cùng nhau phục vụ. Mỗi người chúng ta, với những khả năng và hoàn cảnh khác nhau, đều là một phần quý giá trong đời sống của giáo xứ.\n\nƯớc mong website này trở thành một nhịp cầu giúp chúng ta gắn kết với nhau, biết thêm về các sinh hoạt của giáo xứ, và nhất là cùng nhau lớn lên trong đức tin.\n\nXin Chúa ban cho cộng đoàn chúng ta luôn hiệp nhất trong yêu thương, vững mạnh trong đức tin và nhiệt thành trong sứ mạng phục vụ.\n\nThân ái trong Chúa Kitô,',
  signature:'Cha Chánh Xứ\nLinh mục Tôma Aquinô Nguyễn Hoàng Anh, O.P.\nGiáo xứ Các Thánh Tử Đạo Việt Nam – Arlington, VA',
  image:'priest-portrait.png', date:'', enabled:true
};
function getFeatured(){return window.cmsFeatured||FEATURE_DEFAULT}
function renderFeatured(){const data=getFeatured(), section=document.getElementById('featured-message');if(!section)return;section.hidden=(data.enabled===false || document.body.dataset.currentPage!=='home');if(data.enabled===false)return;
  const put=(id,value)=>document.getElementById(id).textContent=value||'';
  put('featured-kicker',data.kicker);put('featured-title',data.title);put('featured-content',data.body);put('featured-signature',data.signature);put('featured-date',data.date);
  const img=document.getElementById('featured-image');img.src=data.image||'priest-portrait.png';img.alt='Ảnh minh họa thông điệp giáo xứ';
  const body=document.getElementById('featured-content');body.classList.add('collapsed');body.classList.remove('expanded');
  const btn=document.getElementById('featured-expand');btn.textContent='Đọc toàn bộ lời ngỏ';btn.setAttribute('aria-expanded','false');
}
document.getElementById('featured-expand')?.addEventListener('click',e=>{const body=document.getElementById('featured-content'), expanded=body.classList.toggle('expanded');body.classList.toggle('collapsed',!expanded);e.currentTarget.textContent=expanded?'Thu gọn':'Đọc toàn bộ lời ngỏ';e.currentTarget.setAttribute('aria-expanded',String(expanded))});
navigate(location.hash.slice(1)||'home');
renderFeatured();
// Published announcements: deploy featured-message.json beside index.html.
// Local editor drafts take priority only on the editor's own browser.
if (!window.PARISH_CMS?.url && !localStorage.getItem(FEATURE_KEY)) {
  fetch('featured-message.json', {cache:'no-store'})
    .then(r => r.ok ? r.json() : null)
    .then(data => {if (data && typeof data === 'object') {
      const safe={...FEATURE_DEFAULT};
      for(const key of Object.keys(safe)) if(Object.prototype.hasOwnProperty.call(data,key) && typeof data[key]===typeof safe[key]) safe[key]=data[key];
      const section=document.getElementById('featured-message');
      if(!section)return;
      const put=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v||''};
      put('featured-kicker',safe.kicker);put('featured-title',safe.title);
      put('featured-content',safe.body);put('featured-signature',safe.signature);put('featured-date',safe.date);
      const img=document.getElementById('featured-image');if(img)img.src=safe.image;
      section.hidden=safe.enabled===false || document.body.dataset.currentPage!=='home';
    }})
    .catch(()=>{});
}


// One dropdown at a time, outside-click and Escape support.
const navGroups=[...document.querySelectorAll('.navgroup')];
navGroups.forEach(group=>{
 group.open=false;
 group.addEventListener('toggle',()=>{
  if(group.open)navGroups.forEach(other=>{if(other!==group)other.open=false});
 });
});
document.addEventListener('click',e=>{
 if(!e.target.closest('.navgroup, #mobileToggle'))navGroups.forEach(group=>group.open=false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  navGroups.forEach(group=>group.open=false);
  document.querySelector('.navwrap')?.classList.remove('open');
  document.getElementById('mobileToggle')?.setAttribute('aria-expanded','false');
 }
});
// Retrieve published content from authenticated GitHub-backed Netlify function when configured.
if(!window.PARISH_CMS?.url) fetch('/.netlify/functions/featured',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
 if(!data||typeof data!=='object')return;
 const section=document.getElementById('featured-message');if(!section)return;
 for(const [field,id] of Object.entries({kicker:'featured-kicker',title:'featured-title',body:'featured-content',signature:'featured-signature',date:'featured-date'})){
  if(typeof data[field]==='string'){const el=document.getElementById(id);if(el)el.textContent=data[field]}
 }
 if(typeof data.image==='string'&&/^(?:[a-zA-Z0-9_./-]+)$/.test(data.image))document.getElementById('featured-image').src=data.image;
 section.hidden=data.enabled===false||document.body.dataset.currentPage!=='home';
}).catch(()=>{});

// Restore the homepage title as a single Unicode-normalized text node.
// Never split or wrap any part of this heading during voice playback.
(function restoreVietnameseHeroTitle(){
  const heading=document.querySelector('#homepage-content .hero h1');
  if(!heading)return;
  const original=heading.getAttribute('data-vi');
  if(original && document.documentElement.lang==='vi'){
    heading.replaceChildren(document.createTextNode(original.normalize('NFC')));
  }
})();
