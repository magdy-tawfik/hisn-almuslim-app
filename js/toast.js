/* إشعار صغير زجاجي: toast('نص', ms) */
(function(){
  window.toast = function(msg, ms){
    var w = document.getElementById('toast-wrap');
    if (!w){ w = document.createElement('div'); w.id = 'toast-wrap'; w.setAttribute('role','status'); document.body.appendChild(w); }
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; w.appendChild(t);
    requestAnimationFrame(function(){ t.classList.add('show'); });
    setTimeout(function(){ t.classList.remove('show'); setTimeout(function(){ t.remove(); }, 260); }, ms || 2800);
  };
})();
