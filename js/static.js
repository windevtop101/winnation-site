// Reading-mode toggle on article pages (dark is the default), as in the app.
(function(){
  var b=document.querySelector('.reading-toggle'); if(!b) return;
  function label(){var l=document.documentElement.getAttribute('data-reading')==='light';b.innerHTML=l?'&#x263E; Dark':'&#x2600; Light';}
  b.addEventListener('click',function(){var l=document.documentElement.getAttribute('data-reading')==='light'?'dark':'light';
    document.documentElement.setAttribute('data-reading',l);try{localStorage.setItem('win-reading',l);}catch(e){} label();});
  label();
})();
// Close the mobile menu after a link is tapped.
document.addEventListener('click',function(ev){var t=document.getElementById('navToggle');
  if(t&&t.checked&&ev.target.closest&&ev.target.closest('.nav-menu a')) t.checked=false;});
