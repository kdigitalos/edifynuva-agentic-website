(function(){
  'use strict';
  var button=document.querySelector('[data-expand-modules]');
  if(!button)return;
  var modules=Array.from(document.querySelectorAll('.pm-module'));
  function update(){
    var allOpen=modules.length>0&&modules.every(function(module){return module.open;});
    button.textContent=allOpen?'Collapse all':'Expand all';
    button.setAttribute('aria-expanded',String(allOpen));
  }
  button.addEventListener('click',function(){
    var shouldOpen=!modules.every(function(module){return module.open;});
    modules.forEach(function(module){module.open=shouldOpen;});
    update();
  });
  modules.forEach(function(module){module.addEventListener('toggle',update);});
  update();
})();
