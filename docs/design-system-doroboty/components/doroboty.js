/* DoRoboty.ai: zachowania komponentów · v1 · bez zależności.
   Użycie: znacznik script z src="doroboty.js" i atrybutem defer. Inicjuje elementy z atrybutami data-dr-*. */
(function () {
  // Zakładki (wzorzec WAI-ARIA APG "Tabs", aktywacja automatyczna)
  document.querySelectorAll('[data-dr-tabs]').forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        select(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
    select(tabs.find(function (t) { return t.getAttribute('aria-selected') === 'true'; }) || tabs[0], false);
  });

  // Przełączane przyciski: chip filtra, segmenty
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dr-toggle]');
    if (!b) return;
    var group = b.closest('[data-dr-single]');
    if (group) group.querySelectorAll('[data-dr-toggle]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    else b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  });

  // Dialog: <button data-dr-open="id">, <button data-dr-close>
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-dr-open]');
    if (o) { var d = document.getElementById(o.getAttribute('data-dr-open')); if (d && d.showModal) d.showModal(); }
    var c = e.target.closest('[data-dr-close]');
    if (c) { var dlg = c.closest('dialog'); if (dlg) dlg.close(); }
  });

  // Menu mobilne nawigacji
  document.querySelectorAll('.dr-nav__toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var nav = b.closest('.dr-nav'); var open = nav.getAttribute('data-open') !== 'true';
      nav.setAttribute('data-open', open); b.setAttribute('aria-expanded', open);
    });
  });

  // Toast: window.drToast('Tekst', {action: 'Cofnij'})
  window.drToast = function (text, opts) {
    var region = document.querySelector('.dr-toast-region');
    if (!region) { region = document.createElement('div'); region.className = 'dr-toast-region'; region.setAttribute('role', 'status'); region.setAttribute('aria-live', 'polite'); (document.querySelector('.dr') || document.body).appendChild(region); }
    var t = document.createElement('div'); t.className = 'dr-toast';
    var s = document.createElement('span'); s.textContent = text; s.style.flex = '1'; t.appendChild(s);
    if (opts && opts.action) { var a = document.createElement('button'); a.type = 'button'; a.className = 'dr-btn dr-btn--ghost dr-btn--sm'; a.textContent = opts.action; a.onclick = function () { t.remove(); }; t.appendChild(a); }
    region.appendChild(t);
    setTimeout(function () { t.remove(); }, (opts && opts.timeout) || 6000);
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dr-toast]');
    if (b) window.drToast(b.getAttribute('data-dr-toast'), { action: b.getAttribute('data-dr-toast-action') });
  });

  // Zaznacz wszystkie w liście/tabeli: <input data-dr-select-all="nazwa"> + <input data-dr-select="nazwa">
  document.addEventListener('change', function (e) {
    var all = e.target.closest('[data-dr-select-all]');
    var name = all ? all.getAttribute('data-dr-select-all') : (e.target.getAttribute && e.target.getAttribute('data-dr-select'));
    if (!name) return;
    var items = document.querySelectorAll('[data-dr-select="' + name + '"]');
    var head = document.querySelector('[data-dr-select-all="' + name + '"]');
    if (all) items.forEach(function (i) { i.checked = all.checked; });
    var n = Array.prototype.filter.call(items, function (i) { return i.checked; }).length;
    if (head) { head.checked = n === items.length; head.indeterminate = n > 0 && n < items.length; }
    document.querySelectorAll('[data-dr-bulk="' + name + '"]').forEach(function (bar) {
      bar.hidden = n === 0; var c = bar.querySelector('[data-dr-bulk-count]'); if (c) c.textContent = n;
    });
  });
})();
