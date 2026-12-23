(() => {
 const lang=document.getElementById('lang'),font=document.getElementById('font');
 const languageButtons=[...document.querySelectorAll('[data-set-lang]')];
 const sizes=[...font.options].map(o=>Number(o.value));
 function refreshLanguage(){
  languageButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.setLang===lang.value)));
 }
 languageButtons.forEach(b=>b.addEventListener('click',()=>{
  if(lang.value!==b.dataset.setLang){lang.value=b.dataset.setLang;lang.dispatchEvent(new Event('change',{bubbles:true}));}
  refreshLanguage();
 }));
 // Resize text only. Image, video, canvas, SVG, icons and their dimensions stay unchanged.
 const baseline=new WeakMap();
 const skip='script,style,svg,canvas,picture,img,video,audio,iframe,object,.language-flag,.season-symbol,.icon,[aria-hidden="true"]';
 function textElements(){
   return [...document.body.querySelectorAll('*')].filter(el=>{
     if(el.matches(skip)||el.closest('svg,canvas,picture'))return false;
     return [...el.childNodes].some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
   });
 }
 function setTextSize(size){
   const ratio=size/18;
   // Keep the original body font size; this prevents changing image/icon sizing via em units.
   document.body.style.setProperty('--fs','18px');
   for(const el of textElements()){
     if(!baseline.has(el)){
       // Capture the natural computed font size once, before any resizing.
       baseline.set(el,parseFloat(getComputedStyle(el).fontSize));
     }
     const base=baseline.get(el);
     if(Number.isFinite(base))el.style.setProperty('font-size',(base*ratio).toFixed(2)+'px','important');
   }
   document.querySelectorAll('[data-font-step]').forEach(b=>{
     const atLimit=Number(b.dataset.fontStep)<0?size===sizes[0]:size===sizes[sizes.length-1];
     b.disabled=atLimit;
     b.setAttribute('aria-disabled',String(atLimit));
   });
   try{localStorage.setItem('parish-text-size',String(size));}catch(_){}
 }
 const saved=(()=>{try{return Number(localStorage.getItem('parish-text-size'));}catch(_){return 0}})();
 if(sizes.includes(saved))font.value=String(saved);
 // After existing site listeners are registered, keep its --fs fixed at 18px.
 font.addEventListener('change',()=>setTextSize(Number(font.value)));
 document.querySelectorAll('[data-font-step]').forEach(b=>b.addEventListener('click',()=>{
   const current=Number(font.value);
   const idx=Math.max(0,sizes.indexOf(current));
   const next=Math.max(0,Math.min(sizes.length-1,idx+Number(b.dataset.fontStep)));
   if(next!==idx){font.value=String(sizes[next]);font.dispatchEvent(new Event('change',{bubbles:true}));}
 }));
 setTextSize(Number(font.value));
 lang.addEventListener('change',refreshLanguage);
 refreshLanguage();
})();
