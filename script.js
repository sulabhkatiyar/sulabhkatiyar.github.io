document.addEventListener('DOMContentLoaded', function () {

  /* ---- Tab Switching ---- */

  var tabs = document.querySelectorAll('.tab-btn');
  var panels = document.querySelectorAll('.tab-panel');

  function activateTab(tab, shouldFocus) {
    tabs.forEach(function (t) {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
      t.setAttribute('tabindex', '-1');
    });

    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    tab.setAttribute('tabindex', '0');
    if (shouldFocus !== false) tab.focus();

    var targetId = tab.getAttribute('data-tab');

    panels.forEach(function (panel) {
      if (panel.id === targetId) {
        panel.classList.remove('hidden');
      } else {
        panel.classList.add('hidden');
      }
    });

    history.replaceState(null, '', '#' + targetId);
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activateTab(tab);
    });
  });

  document.getElementById('tab-bar').addEventListener('keydown', function (e) {
    var tabArray = Array.from(tabs);
    var currentIndex = tabArray.indexOf(document.activeElement);
    if (currentIndex === -1) return;

    var newIndex;

    switch (e.key) {
      case 'ArrowRight':
        newIndex = (currentIndex + 1) % tabArray.length;
        break;
      case 'ArrowLeft':
        newIndex = (currentIndex - 1 + tabArray.length) % tabArray.length;
        break;
      case 'Home':
        newIndex = 0;
        break;
      case 'End':
        newIndex = tabArray.length - 1;
        break;
      default:
        return;
    }

    e.preventDefault();
    activateTab(tabArray[newIndex]);
  });

  /* ---- Expand / Collapse ---- */

  function updateParentMaxHeights(element) {
    var node = element.parentElement;
    while (node) {
      if (node.classList.contains('expandable-content')) {
        node.style.maxHeight = node.scrollHeight + 'px';
      }
      node = node.parentElement;
    }
  }

  function toggleExpand(header) {
    var card = header.parentElement;
    var content = header.nextElementSibling;
    var isExpanded = card.classList.contains('expanded');

    if (isExpanded) {
      card.classList.remove('expanded');
      content.style.maxHeight = '0';
      header.setAttribute('aria-expanded', 'false');
    } else {
      card.classList.add('expanded');
      content.style.maxHeight = content.scrollHeight + 'px';
      header.setAttribute('aria-expanded', 'true');
    }

    updateParentMaxHeights(card);

    // Re-measure parent heights after CSS transition completes
    if (content._transitionHandler) {
      content.removeEventListener('transitionend', content._transitionHandler);
    }
    content._transitionHandler = function (e) {
      if (e.target !== content) return;
      if (e.propertyName !== 'max-height') return;
      content.removeEventListener('transitionend', content._transitionHandler);
      content._transitionHandler = null;
      updateParentMaxHeights(card);
    };
    content.addEventListener('transitionend', content._transitionHandler);
  }

  document.querySelectorAll('.expandable-header').forEach(function (header) {
    header.addEventListener('click', function () {
      toggleExpand(header);
    });

    header.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleExpand(header);
      }
    });
  });

  /* ---- Utilities ---- */

  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  var hash = window.location.hash.replace('#', '');
  if (hash === 'opensource') {
    var osTab = document.querySelector('[data-tab="opensource"]');
    if (osTab) activateTab(osTab, false);
  }

});
