(()=>{
const picker=document.querySelector('#bubble-extras .silver-package-control [data-show-package]');
if(!picker)return;
const control=picker.parentElement, value=control.querySelector('.silver-package-value');
if(!value)return;
function sync(){const label=picker.selectedOptions[0]?.textContent.trim();if(!label)return;value.textContent=label.replace(/\s+₽$/, '\u00a0₽');control.classList.add('is-wrapping-select');}
picker.addEventListener('change',sync);addEventListener('pageshow',sync);sync();
})();
