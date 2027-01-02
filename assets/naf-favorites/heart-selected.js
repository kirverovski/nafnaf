/* Approved v5: exact glass-before, ruby gradient + neon ring; adapted from heart-design.js. */
(()=>{
'use strict';
const icon='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><use href="#naf-selected-heart"/></svg>';
function install(){
 if(document.getElementById('naf-selected-heart'))return;
 const div=document.createElement('div');div.className='naf-fav-defs';div.setAttribute('aria-hidden','true');
 div.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs><linearGradient id="naf-selected-ruby" x1="0" y1="0" x2=".83" y2="1"><stop offset="0" stop-color="#ffe2ed"/><stop offset=".23" stop-color="#ff719b"/><stop offset=".54" stop-color="#f42b68"/><stop offset="1" stop-color="#a91647"/></linearGradient><symbol id="naf-selected-heart" viewBox="0 0 24 24"><path d="M12 21S2.8 15.1 2.8 8.8C2.8 3.9 8.4 2.3 12 6.2c3.6-3.9 9.2-2.3 9.2 2.6C21.2 15.1 12 21 12 21Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></symbol></defs></svg>';
 document.body.append(div)
}
const inView=b=>{const r=b.getBoundingClientRect();return b.getClientRects().length&&r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth};
let generations=new WeakMap();
function pop(b){if(!b?.isConnected)return;b.classList.remove('naf-fav-pop');void b.offsetWidth;b.classList.add('naf-fav-pop');setTimeout(()=>b.classList.remove('naf-fav-pop'),450)}
function fly(heart){
 const check=(generations.get(heart)||0)+1;generations.set(heart,check);
 const target=[...document.querySelectorAll('[data-fav-open]')].find(inView);
 heart.classList.remove('naf-heart-activate');void heart.offsetWidth;heart.classList.add('naf-heart-activate');
 const finish=()=>{heart.classList.remove('naf-heart-activate');if(generations.get(heart)===check&&heart.getAttribute('aria-pressed')==='true')pop(target)};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!target){finish();return}
 const a=heart.getBoundingClientRect(),b=target.getBoundingClientRect();
 const el=document.createElement('span');el.className='naf-fav-flight';el.setAttribute('aria-hidden','true');el.innerHTML=icon;el.style.left=(a.left+a.width/2-14.5)+'px';el.style.top=(a.top+a.height/2-14.5)+'px';el.style.color='#ff4e83';document.body.appendChild(el);
 const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
 const end=()=>{el.remove();finish()};if(!el.animate){end();return}
 const bend=Math.min(88,Math.abs(dy)*.3+25);
 el.animate([{transform:'scale(1.08)'},{offset:.37,transform:`translate(${dx*.4-bend}px,${dy*.4}px) scale(1.4) rotate(-17deg)`},{offset:.8,transform:`translate(${dx*.86-bend*.38}px,${dy*.86}px) scale(.8) rotate(9deg)`},{transform:`translate(${dx}px,${dy}px) scale(.35)`,opacity:.25}],{duration:760,easing:'cubic-bezier(.36,.03,.35,1)',fill:'forwards'}).finished.then(end,end)
}
window.NafHeartMotion={icon,install,fly};
})();
