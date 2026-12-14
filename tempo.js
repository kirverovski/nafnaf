(()=>{
  const form=document.querySelector('.pick');
  if(form){
    const button=document.createElement('button');
    button.type="button";button.className="refine";
    form.id="choices";
    button.setAttribute('aria-controls',form.id);
    button.setAttribute('aria-expanded','false');
    form.hidden=true;
    const sync=()=>{
      let count=Array.from(form.elements).filter(el=>el.name&&el.value).length;
      button.textContent=(form.hidden?'Поиск и фильтры':'Скрыть фильтры')+(count?' · '+count:'');
    };
    button.onclick=()=>{
      form.hidden=!form.hidden;button.setAttribute('aria-expanded',String(!form.hidden));sync();
    };
    form.addEventListener('input',sync);form.addEventListener('reset',()=>queueMicrotask(sync));sync();
    const results=document.querySelector('.results');
    results.prepend(button);form.before(results);
    document.querySelectorAll('.quest-card').forEach(item=>{
      const btn=item.querySelector('.film');
      if(btn)item.querySelector('.quest-card-img').append(btn);
    })
  }
})();
