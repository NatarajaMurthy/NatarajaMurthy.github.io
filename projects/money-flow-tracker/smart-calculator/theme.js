/* Shares only the appearance preference with the MFT landing page. */
(function(){
  'use strict';
  const key='mft_theme';
  const root=document.documentElement;
  const media=typeof window.matchMedia==='function'?window.matchMedia('(prefers-color-scheme: dark)'):null;
  const valid=value=>value==='light'||value==='dark';
  function readPreference(){
    try{const saved=window.localStorage.getItem(key);return valid(saved)?saved:null;}
    catch(error){return null;}
  }
  let preference=readPreference();
  const systemTheme=()=>media?(media.matches?'dark':'light'):'dark';
  function apply(theme){
    root.dataset.theme=theme;
    const dark=theme==='dark';
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute('content',dark?'#0e1410':'#f5f9f6');
    const button=document.getElementById('theme-toggle');
    if(button){
      button.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');
      document.getElementById('theme-label').textContent=dark?'Light mode':'Dark mode';
      document.getElementById('theme-icon').textContent=dark?'☀':'☾';
    }
  }
  apply(preference||systemTheme());
  document.addEventListener('DOMContentLoaded',()=>{
    const button=document.getElementById('theme-toggle');
    if(!button)return;
    apply(preference||systemTheme());
    button.hidden=false;
    button.addEventListener('click',()=>{
      preference=root.dataset.theme==='dark'?'light':'dark';
      try{window.localStorage.setItem(key,preference);}catch(error){/* Theme remains usable without storage. */}
      apply(preference);
    });
  });
  const systemChanged=()=>{if(!preference)apply(systemTheme());};
  if(media){if(typeof media.addEventListener==='function')media.addEventListener('change',systemChanged);
    else if(typeof media.addListener==='function')media.addListener(systemChanged);}
  window.addEventListener('storage',event=>{
    if(event.key!==key&&event.key!==null)return;
    preference=readPreference();
    apply(preference||systemTheme());
  });
})();
