(()=>{
'use strict';
const nav=document.getElementById('navigation');
const float=document.getElementById('floatingNavToggle');
const shade=document.getElementById('navDismissLayer');
const header=document.getElementById('mobileToggle');
if(!nav||!float||!shade)return;
let opened=false;
function updateShortcut(){
  // The shortcut is hidden while the original navigation is still in view.
  const rect=nav.getBoundingClientRect();
  const mobile=window.matchMedia('(max-width: 760px)').matches;
  const topButton=header?.getBoundingClientRect();
  const pastNav=mobile ? (!topButton || topButton.bottom < 0) : rect.bottom < 0;
  float.classList.toggle('is-visible',opened||pastNav);
  if((opened||pastNav)&&savedPosition)requestAnimationFrame(restore);
  float.setAttribute('aria-expanded',String(opened));
  float.setAttribute('aria-label',opened?'Đóng danh mục / Close menu':'Mở danh mục / Open menu');
  const label=float.querySelector('span');
  if(label)label.textContent=opened?(document.documentElement.lang==='en'?'Close':'Đóng'):(document.documentElement.lang==='en'?'Menu':'Danh mục');
  shade.hidden=!opened;
  document.body.classList.toggle('nav-menu-open',opened);
}
function close(){opened=false;nav.classList.remove('nav-drawer-open');updateShortcut()}
function toggle(){opened=!opened;nav.classList.toggle('nav-drawer-open',opened);updateShortcut()}
// Users can reposition the shortcut. A drag must never activate the menu.
const STORAGE_KEY='parish-floating-menu-position-v1';
let savedPosition=null;
try { savedPosition=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'); } catch (_) {}
const margin=8;
function clamp(v,min,max){return Math.min(Math.max(v,min),Math.max(min,max));}
function place(x,y){
  const w=float.offsetWidth||130,h=float.offsetHeight||45;
  const left=clamp(x,margin,window.innerWidth-w-margin);
  const top=clamp(y,margin,window.innerHeight-h-margin);
  float.style.left=left+'px';float.style.top=top+'px';
  float.style.right='auto';float.style.bottom='auto';
  return {x:left,y:top};
}
function restore(){
  if(savedPosition&&Number.isFinite(savedPosition.x)&&Number.isFinite(savedPosition.y)){
    place(savedPosition.x*(window.innerWidth-float.offsetWidth),savedPosition.y*(window.innerHeight-float.offsetHeight));
  }
}
let dragging=null, suppressClick=false;
float.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  dragging={id:e.pointerId,startX:e.clientX,startY:e.clientY,
    left:float.getBoundingClientRect().left,top:float.getBoundingClientRect().top,moved:false};
  try{float.setPointerCapture(e.pointerId)}catch(_){}
});
float.addEventListener('pointermove',e=>{
  if(!dragging||e.pointerId!==dragging.id)return;
  const dx=e.clientX-dragging.startX,dy=e.clientY-dragging.startY;
  if(!dragging.moved&&Math.hypot(dx,dy)<7)return;
  dragging.moved=true;
  float.classList.add('is-dragging');
  place(dragging.left+dx,dragging.top+dy);
});
function finishDrag(e){
  if(!dragging||e.pointerId!==dragging.id)return;
  if(dragging.moved){
    const pos=place(float.getBoundingClientRect().left,float.getBoundingClientRect().top);
    savedPosition={x:pos.x/Math.max(1,window.innerWidth-float.offsetWidth),
      y:pos.y/Math.max(1,window.innerHeight-float.offsetHeight)};
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(savedPosition))}catch(_){}
    suppressClick=true;
  }
  dragging=null;float.classList.remove('is-dragging');
}
float.addEventListener('pointerup',finishDrag);
float.addEventListener('pointercancel',finishDrag);
float.addEventListener('click',e=>{
  if(suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();return;}
  toggle();
});
window.addEventListener('resize',restore);
// Apply saved coordinates after styles have laid out the button.
requestAnimationFrame(restore);
shade.addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
nav.addEventListener('click',e=>{if(e.target.closest('a[data-page]'))setTimeout(close,0)});
window.addEventListener('hashchange',close);
window.addEventListener('scroll',updateShortcut,{passive:true});
window.addEventListener('resize',updateShortcut);
header?.addEventListener('click',e=>{
  if(!window.matchMedia('(max-width: 760px)').matches)return;
  e.stopImmediatePropagation();
  e.preventDefault();
  toggle();
},true);
updateShortcut();
})();
