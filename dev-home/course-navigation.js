(function () {
 'use strict';
 if (!document.body.hasAttribute('data-de-course-layout')) return;
 var nav=document.querySelector('.de-course-nav');if(!nav)return;
 var links=Array.from(nav.querySelectorAll('a[href^="#"]'));
 function update(){links.forEach(function(link){if(link.getAttribute('href')===location.hash)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}
 nav.addEventListener('click',function(event){var link=event.target.closest('a[href^="#"]');if(!link||!nav.contains(link))return;var target=document.getElementById(link.getAttribute('href').slice(1));if(!target)return;var menu=nav.querySelector('details');if(menu)menu.open=false;var heading=target.querySelector('h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}});
 // Keep native anchors, browser history, and no-JS navigation.
 window.addEventListener('hashchange',update);update();
})();
