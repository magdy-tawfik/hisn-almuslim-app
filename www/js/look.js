(function(){var k='look';var v='kindah';localStorage.setItem(k,v);document.documentElement.setAttribute('data-look',v);document.documentElement.setAttribute('data-skin','muse');
try{if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())document.documentElement.style.setProperty('--sb','26px');}catch(e){}
window.setLook=function(n){localStorage.setItem(k,n);document.documentElement.setAttribute('data-look',n);};})();
