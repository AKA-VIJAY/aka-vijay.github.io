const q=s=>document.querySelector(s);
const area=q('#editor');
function setEditorLanguage(){
  area.contentWindow.postMessage({type:'fold-language',lang:document.documentElement.lang},'*');
}
window.addEventListener('message',e=>{
  if(e.source!==area.contentWindow||e.origin!=='null')return;
  if(e.data?.type==='fold-ready')setEditorLanguage();
  if(['fold-size','fold-complete'].includes(e.data?.type)&&Number.isFinite(e.data.height))
    area.style.height=`${Math.min(3200,Math.max(180,e.data.height+2))}px`;
  if(e.data?.type==='fold-complete'){
    const bottom=area.getBoundingClientRect().bottom;
    if(bottom>innerHeight)window.scrollBy(0,bottom-innerHeight+8);
  }
});
const settings=q('#choices');
function refreshPrivacy(){
 const applicable=window.googlefc?.getConsentStatus?.();
 const skip=window.googlefc?.ConsentStatusEnum?.CONSENT_NOT_REQUIRED;
 settings.hidden=!(typeof window.googlefc?.showRevocationMessage==='function'&&applicable!==skip);
}
settings.onclick=()=>window.googlefc?.showRevocationMessage?.();
function switchLanguage(){
 const alternate=q('#translated'), dest=q('.lang').href;
 for(const selector of ['header','.intro','.related','.steps','.answers','#copyright']){
   const prev=q(selector),fresh=alternate.content.querySelector(selector);
   prev.replaceWith(fresh);alternate.content.append(prev);
 }
 const en=document.documentElement.lang!=='en';
 document.documentElement.lang=en?'en':'zh-CN';
 history.replaceState(null,'',dest);
 const canonical=new URL(dest);if(canonical.pathname.endsWith('/index.html'))canonical.pathname=canonical.pathname.slice(0,-10);
 q('link[rel=canonical]').href=canonical.href;
 document.title=q('h1').textContent+' | FoldPDF';
 q('meta[name=description]').content=q('.intro p').textContent;
 q('.sponsor small').textContent=en?'Advertisements':'广告';
 q('.sponsor').setAttribute('aria-label',en?'Advertisements':'广告');
 area.title=q('h1').textContent;
 settings.textContent=en?'Privacy and cookie settings':'隐私和 Cookie 设置';
 setEditorLanguage();
}
document.addEventListener('click',e=>{
 if(!e.target.closest('.menu'))q('.menu').open=false;
 if(e.target.closest('.lang')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();switchLanguage();return}
 if(e.target.closest('[data-act=privacy]')){
   q('#privacy details').open=true;q('#privacy').scrollIntoView();
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')q('.menu').open=false});
window.addEventListener('blur',()=>{q('.menu').open=false});
for(const name of ['dragover','drop'])document.addEventListener(name,e=>e.preventDefault());
function enableAd(){
  if(location.origin!=='https://aka-vijay.github.io'||!location.pathname.startsWith('/pdf/')||window.top!==window)return;
  const box=q('.sponsor'), ad=box.querySelector('ins');
  window.googlefc=window.googlefc||{};
  window.googlefc.callbackQueue=window.googlefc.callbackQueue||[];
  window.googlefc.callbackQueue.push({CONSENT_API_READY:refreshPrivacy});
  window.googlefc.callbackQueue.push({CONSENT_DATA_READY:refreshPrivacy});
  new MutationObserver(()=>{box.hidden=ad.dataset.adStatus==='unfilled'}).observe(ad,{attributes:true,attributeFilter:['data-ad-status']});
  const js=document.createElement('script');
  js.crossOrigin='anonymous';js.async=true;
  js.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ad.dataset.adClient;
  js.onerror=()=>{box.hidden=true};
  document.head.appendChild(js);
  box.hidden=false;
  try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch{box.hidden=true}
}
enableAd();
