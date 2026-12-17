'use strict';
const toggles=document.querySelector('.switch');
const groups=Array.from(document.querySelectorAll('.index-list'));
if(toggles && groups.length===2){
  const buttons=Array.from(toggles.querySelectorAll('button[data-mode]'));
  function choose(mode){
    for(const group of groups) group.hidden=group.id!==mode;
    for(const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  }
  for(const button of buttons) button.addEventListener('click',()=>choose(button.dataset.mode));
  choose('by-show');
  toggles.hidden=false;
}
