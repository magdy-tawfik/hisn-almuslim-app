document.documentElement.setAttribute('data-theme','teal');(function(){var k='look';var v=localStorage.getItem(k)||'kindah';document.documentElement.setAttribute('data-look',v);
try{if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())document.documentElement.style.setProperty('--sb','26px');}catch(e){}
window.setLook=function(n){localStorage.setItem(k,n);document.documentElement.setAttribute('data-look',n);};})();
