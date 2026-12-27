(function () {
  'use strict';
  var buttons = Array.from(document.querySelectorAll('main [data-de-feature]'));
  function setOpen(button, open) {
    var panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;
    panel.hidden = !open; button.setAttribute('aria-expanded', String(open));
    var card = button.parentElement, icon = button.lastElementChild.lastElementChild;
    card.style.borderColor = open ? button.dataset.deFeatureColor : '#EFE9E1';
    card.style.background = open ? button.dataset.deFeatureTint : '#fff';
    icon.style.background = open ? button.dataset.deFeatureColor : '#F0EEE9';
    icon.style.color = open ? '#fff' : '#3B2E4A'; icon.textContent = open ? '−' : '+';
  }
  buttons.forEach(function (button) { button.addEventListener('click', function () {
    var open = button.getAttribute('aria-expanded') !== 'true';
    buttons.forEach(function (item) { setOpen(item, item === button && open); });
  }); });
})();
