(function(){var k='look';var v=localStorage.getItem(k)||'kindah';document.documentElement.setAttribute('data-look',v);
window.setLook=function(n){localStorage.setItem(k,n);document.documentElement.setAttribute('data-look',n);};})();
