(function(){
  function showToast(message, { type='info', timeout=2500 }={}){
    const el = document.getElementById('toast');
    if(!el) return;
    el.textContent = message;
    el.hidden = false;
    el.classList.remove('info','error','success');
    el.classList.add(type);
    clearTimeout(showToast._t);
    showToast._t = setTimeout(()=>{ el.hidden = true; }, timeout);
  }
  window.Toast = { showToast };
})();


