(() => {
  'use strict';
  const control = document.getElementById('dashboard-help-control');
  const toggle = document.getElementById('dashboard-help-toggle');
  const panel = document.getElementById('dashboard-help-panel');
  const close = document.getElementById('dashboard-help-close');
  const dashboard = document.getElementById('tab-dashboard');
  const tabs = [...panel.querySelectorAll('[data-help-step]')];
  const steps = [...panel.querySelectorAll('.dashboard-help-step')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let previousBodyOverflow = null;

  function setOpen(open) {
    open = Boolean(open && dashboard.classList.contains('active'));
    if (open && !panel.open) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      panel.showModal();
      toggle.setAttribute('aria-expanded', 'true');
    } else if (!open && panel.open) {
      panel.close();
    }
  }

  function selectStep(index, focus = false) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      steps[i].hidden = !selected;
    });
    if (!reducedMotion.matches && typeof steps[index].animate === 'function') {
      steps[index].animate([{opacity:0,transform:'translateX(12px)'},{opacity:1,transform:'translateX(0)'}], {duration:170,easing:'ease-out'});
    }
    if (focus) tabs[index].focus();
  }

  function syncDashboard() {
    control.hidden = !dashboard.classList.contains('active');
    if (control.hidden) setOpen(false);
  }

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  close.addEventListener('click', () => setOpen(false));
  panel.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    if (previousBodyOverflow !== null) {
      document.body.style.overflow = previousBodyOverflow;
      previousBodyOverflow = null;
    }
    if (!control.hidden && dashboard.classList.contains('active')) toggle.focus({preventScroll:true});
  });
  panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) setOpen(false);
  });
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectStep(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) {event.preventDefault(); selectStep(next, true);}
    });
  });
  panel.querySelectorAll('[data-help-go]').forEach(button => {
    button.addEventListener('click', () => selectStep(Number(button.dataset.helpGo), true));
  });
  document.querySelectorAll('.nav-tabs button[data-tab]').forEach(tab => tab.addEventListener('click', syncDashboard));
  syncDashboard();
})();
