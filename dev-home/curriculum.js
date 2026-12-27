(function () {
  'use strict';
  var root = document.getElementById('curriculum');
  if (!root) return;
  function setOpen(button, open) {
    var panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;
    panel.hidden = !open; button.setAttribute('aria-expanded', String(open));
    var icon = button.lastElementChild;
    if (button.dataset.deDisclosure === 'section') {
      button.parentElement.style.background = open ? '#F7F2EC' : 'transparent';
      icon = icon.lastElementChild; icon.style.background = open ? '#6B1FB8' : '#F0EEE9'; icon.style.color = open ? '#fff' : '#3B2E4A';
    }
    icon.textContent = open ? '−' : '+';
  }
  function updateAllLabel() {
    var buttons = Array.from(root.querySelectorAll('[data-de-disclosure="section"]'));
    root.querySelector('[data-de-disclosure="all"]').textContent = buttons.every(function (b) { return b.getAttribute('aria-expanded') === 'true'; }) ? 'Collapse all' : 'Expand all';
  }
  root.addEventListener('click', function (event) {
    var button = event.target.closest('[data-de-disclosure]'); if (!button || !root.contains(button)) return;
    var type = button.dataset.deDisclosure;
    if (type === 'all') {
      var buttons = Array.from(root.querySelectorAll('[data-de-disclosure="section"]'));
      var open = !buttons.every(function (b) { return b.getAttribute('aria-expanded') === 'true'; });
      buttons.forEach(function (b) { setOpen(b, open); });
    } else setOpen(button, button.getAttribute('aria-expanded') !== 'true');
    updateAllLabel();
  });
})();
