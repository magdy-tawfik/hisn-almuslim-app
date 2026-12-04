(function(){
  var K = 'adhkar_night';
  function on(){ try { return JSON.parse(localStorage.getItem(K)) === true; } catch(e){ return false; } }
  function apply(){ var v = on(); document.documentElement.toggleAttribute('data-night', v); if (v) document.documentElement.setAttribute('data-night','1');
    var b = document.getElementById('night-btn'); if (b){ b.style.outline = v ? '2px solid #e6b866' : 'none'; b.setAttribute('aria-pressed', v ? 'true' : 'false'); } }
  window.toggleNight = function(){ try { localStorage.setItem(K, JSON.stringify(!on())); } catch(e){} apply(); };
  apply();
  document.addEventListener('DOMContentLoaded', function(){ var b = document.getElementById('night-btn'); if (b) b.onclick = toggleNight; apply(); });
  if (document.readyState !== 'loading'){ var b = document.getElementById('night-btn'); if (b) b.onclick = toggleNight; apply(); }
})();
