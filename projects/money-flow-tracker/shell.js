/* Optional client-side help-guide filter. Never hides article content. */
(()=>{"use strict";
const input=document.getElementById("guide-search");
if(!input)return;
const items=Array.from(document.querySelectorAll(".guide-index li"));
const status=document.getElementById("guide-search-status");
const clean=s=>s.trim().toLocaleLowerCase();
function filter(){const q=clean(input.value);let visible=0;for(const item of items){const show=clean(item.textContent).includes(q);item.hidden=!show;if(show)visible++}status.textContent=visible===0?"No matching topics. Try a different search.":visible+" of "+items.length+" topics";}
input.addEventListener("input",filter);filter();
})();
