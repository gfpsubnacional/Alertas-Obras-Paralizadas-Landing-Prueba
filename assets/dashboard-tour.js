(() => {
  'use strict';

  const dashboard = document.getElementById('tab-dashboard');
  const control = document.getElementById('dashboard-help-control');
  const toggle = document.getElementById('dashboard-help-toggle');
  const status = document.getElementById('dashboard-tour-status');
  const bridge = window.gfpDashboardTour;
  if (!dashboard || !control || !toggle || !bridge) return;

  // GitHub Pages shares one origin across repositories. Keep this preference local to this app.
  const appPath = new URL('.', document.baseURI).pathname;
  const storageKey = () => `gfp:${appPath}:dashboard-tour:${bridge.viewer}:v2`;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let tour = null;
  let snapshot = null;
  let autoTimer = 0;
  let navigationFrame = 0;
  let resizeFrame = 0;
  let statusTimer = 0;
  let moving = false;
  let outcome = 'skipped';
  let previousFocus = null;
  let previousScroll = 0;

  function readPreference() {
    try { return localStorage.getItem(storageKey()); }
    catch { return 'unavailable'; }
  }

  function remember(value) {
    try { localStorage.setItem(storageKey(), value); return true; }
    catch { return false; }
  }

  function announce(message) {
    status.textContent = message;
    status.classList.add('is-visible');
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => status.classList.remove('is-visible'), 6000);
  }

  function isDashboardAvailable() {
    return dashboard.classList.contains('active') &&
      !document.querySelector('#satellite-modal.active, #share-dialog.active') &&
      !document.querySelector('.peru-map.fullscreen-map');
  }

  function detailElement() {
    if (bridge.viewer === "alertas") return document.getElementById("popup-probability");
    const label = [...document.querySelectorAll('#popup-facts .popup-fact-label')]
      .find(item => item.textContent.includes('Monto actualizado'));
    return label?.closest('.popup-fact') || document.querySelector('#map-popup .popup-header');
  }

  function compactScreen() {
    return matchMedia('(max-width: 700px) and (max-height: 700px)').matches;
  }

  function updateHeaderOffset() {
    const height = document.querySelector('.gfp-header').getBoundingClientRect().height;
    document.body.style.setProperty('--gfp-tour-header-offset', `${height + 12}px`);
  }

  let steps = [];
  function buildSteps() {
    const alerts = bridge.viewer === 'alertas';
    const region = String(bridge.exampleRegion).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    return [
      {
        element: '#filters-heading', view: 'overview',
        popover: {title: alerts ? 'Explora las alertas tempranas' : 'Explora las obras paralizadas', description: alerts
          ? 'Este visor muestra obras con <b>probabilidad estimada de paralización</b>. Verás un ejemplo; al salir recuperarás tu consulta.'
          : 'Este visor reúne las <b>obras ya paralizadas</b>. Verás cómo consultar su situación y darles seguimiento, sin perder tus filtros.', side: 'bottom'}
      },
      {
        element: '#departamento', view: 'territory',
        popover: {title: 'Empieza por tu territorio', description: `Aquí eliges tu departamento. Usamos <b>${region}</b> como ejemplo. Combina sector y nivel de gobierno para acotar la consulta.`, side: 'right'}
      },
      {
        element: alerts ? '#costo' : '#causa', view: 'territory',
        popover: {title: alerts ? 'Prioriza por probabilidad' : 'Acota por causa y tiempo', description: alerts
          ? 'Filtra por rangos de <b>probabilidad de paralización</b>, por ejemplo, más de 80 %. Así puedes centrar el seguimiento en las obras de mayor riesgo.'
          : 'Filtra por <b>causa principal</b> y por tiempo paralizado. También puedes acotar por costo de inversión para orientar el seguimiento.', side: 'right'}
      },
      {
        element: '#palabra-clave', view: 'territory',
        popover: {title: 'Encuentra una obra concreta', description: 'Busca por <b>nombre, CUI, entidad o lugar</b>. La búsqueda se combina con tus filtros. «Limpiar filtros» permite volver a ver todas las obras.', side: 'right'}
      },
      {
        element: () => document.querySelector(matchMedia('(max-width: 700px)').matches ? '#map-legend' : '.peru-map'), view: 'map',
        popover: {title: alerts ? 'Lee el riesgo en el mapa' : 'Lee la inversión en el mapa', description: alerts
          ? 'Cada punto es una obra. <b>Verde indica menor probabilidad de paralización; rojo, mayor.</b>'
          : 'Cada punto es una obra paralizada. En este visor, <b>los colores indican rangos de costo de inversión</b>. Revisa la leyenda.', side: 'left'}
      },
      {
        element: detailElement, view: 'detail',
        popover: {title: 'Conoce qué hay detrás del punto', description: alerts
          ? 'Al seleccionar una obra se abre su ficha. El círculo muestra su <b>probabilidad estimada</b>. Revisa también entidad, inversión, avance y enlaces a las fuentes.'
          : 'Al seleccionar una obra se abre su ficha: <b>inversión, saldo, avance y causa de paralización</b>. Los enlaces permiten consultar las fuentes.', side: 'left'}
      },
      {
        element: '.popup-action-row', view: 'detail',
        popover: {title: 'Sigue y comparte la obra', description: 'Abre el <b>seguimiento satelital</b> para explorar las imágenes disponibles. El botón de compartir permite copiar o enviar el enlace directo a esta obra.', side: 'top'}
      },
      {
        element: () => document.querySelector(compactScreen() ? '.kpi-grid .value-box' : '.kpi-grid'), view: 'territory',
        popover: {title: 'Tu consulta, en cifras', description: 'Los indicadores resumen las <b>obras visibles</b>: inversión, saldo y población. Cambian al aplicar tus filtros.', side: 'top'}
      },
      {
        element: '#dashboard-help-toggle', view: 'return',
        popover: {title: 'Ya puedes explorar', description: 'Tu consulta inicial está restaurada. Repite esta guía con <b>?</b> cuando quieras. En <b>Descargables</b> encontrarás las bases y los documentos de trabajo.', side: 'bottom', align: 'end'}
      }
    ];
  }

  function prepare(index) {
    const view = steps[index].view;
    if (view === 'return') bridge.restore(snapshot);
    else bridge.preview(view);
  }

  function move(index) {
    if (!tour?.isActive() || moving || index < 0 || index >= steps.length) return;
    moving = true;
    prepare(index);
    // Resolve the target only after the real dashboard has switched view or opened its work card.
    navigationFrame = requestAnimationFrame(() => {
      if (tour?.isActive()) tour.moveTo(index);
    });
  }

  function finish() {
    outcome = 'completed';
    tour?.destroy();
  }

  function cleanup() {
    cancelAnimationFrame(navigationFrame);
    cancelAnimationFrame(resizeFrame);
    moving = false;
    document.body.classList.remove('gfp-tour-active');
    document.body.style.removeProperty('--gfp-tour-header-offset');
    if (snapshot) bridge.restore(snapshot);
    snapshot = null;
    remember(outcome);
    toggle.setAttribute('aria-expanded', 'false');
    tour = null;
    window.scrollTo({top: previousScroll, behavior: 'instant'});
    if (previousFocus?.isConnected && previousFocus !== document.body) previousFocus.focus({preventScroll: true});
  }

  function start(automatic = false) {
    clearTimeout(autoTimer);
    if (tour?.isActive() || !isDashboardAvailable()) return;
    const createDriver = window.driver?.js?.driver;
    if (!createDriver) {
      if (!automatic) announce('No se pudo abrir la guía. Recarga la página y vuelve a pulsar ?.');
      return;
    }
    if (automatic && (readPreference() !== null || !remember('seen'))) return;
    if (!automatic) remember('seen');
    snapshot = bridge.capture();
    steps = buildSteps();
    previousFocus = document.activeElement;
    previousScroll = window.scrollY;
    outcome = 'skipped';
    document.body.classList.add('gfp-tour-active');
    updateHeaderOffset();
    toggle.setAttribute('aria-expanded', 'true');
    tour = createDriver({
      animate: !reducedMotion.matches,
      duration: 260,
      smoothScroll: !reducedMotion.matches,
      scrollIntoView: compactScreen() ? false : {block: 'center', inline: 'nearest'},
      overlayColor: '#0e203e',
      overlayOpacity: 0.66,
      stagePadding: 6,
      stageRadius: 8,
      popoverOffset: 12,
      popoverClass: 'gfp-tour-popover',
      allowClose: true,
      overlayClickBehavior: 'none',
      disableActiveInteraction: true,
      showButtons: ['previous', 'next', 'close'],
      showProgress: true,
      progressText: 'Paso {{current}} de {{total}}',
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Finalizar',
      closeBtnLabel: 'Omitir tutorial',
      steps,
      onNextClick: () => tour.isLastStep() ? finish() : move(tour.getActiveIndex() + 1),
      onPrevClick: () => move(tour.getActiveIndex() - 1),
      onDoneClick: finish,
      onDestroyed: cleanup,
      onHighlightStarted(element) {
        // Leave room below the highlight for the instructions on short mobile screens.
        if (compactScreen()) element?.scrollIntoView({block: 'start', inline: 'nearest', behavior: 'instant'});
      },
      onPopoverRender(popover, {index}) {
        moving = false;
        popover.closeButton.textContent = 'Omitir';
        popover.closeButton.title = 'Omitir tutorial';
        const track = document.createElement('div');
        track.className = 'gfp-tour-progress-track';
        track.setAttribute('aria-hidden', 'true');
        const fill = document.createElement('span');
        fill.style.width = `${((index + 1) / steps.length) * 100}%`;
        track.append(fill);
        popover.footer.prepend(track);
      },
      onPopoverPositioned(popover) {
        // Use the usable viewport, excluding the browser scrollbar, on narrow screens.
        popover.wrapper.style.maxWidth = `${document.documentElement.clientWidth - 24}px`;
        const rect = popover.wrapper.getBoundingClientRect();
        const left = Math.max(12, Math.min(rect.left, document.documentElement.clientWidth - rect.width - 12));
        const top = Math.max(12, Math.min(rect.top, window.innerHeight - rect.height - 12));
        if (left !== rect.left) popover.wrapper.style.left = `${left}px`;
        if (top !== rect.top) popover.wrapper.style.top = `${top}px`;
      }
    });
    try {
      prepare(0);
      tour.drive();
    } catch (error) {
      tour?.destroy();
      if (snapshot) cleanup();
      if (!automatic) announce('No se pudo iniciar la guía. Puedes seguir utilizando el mapa y los filtros.');
      console.error('No se pudo iniciar el tutorial del Dashboard.', error);
    }
  }

  function scheduleAutomatic() {
    clearTimeout(autoTimer);
    if (document.readyState === 'complete' && !document.hidden && isDashboardAvailable() && readPreference() === null && !tour) {
      autoTimer = setTimeout(() => {
        if (!document.hidden && isDashboardAvailable()) start(true);
      }, 650);
    }
  }

  function syncDashboard() {
    control.hidden = !dashboard.classList.contains('active');
    if (control.hidden && tour?.isActive()) tour.destroy();
    scheduleAutomatic();
  }

  toggle.addEventListener('click', () => start(false));
  new MutationObserver(syncDashboard).observe(dashboard, {attributes: true, attributeFilter: ['class']});
  for (const selector of ['#satellite-modal', '#share-dialog', '.peru-map']) {
    new MutationObserver(scheduleAutomatic).observe(document.querySelector(selector), {attributes: true, attributeFilter: ['class']});
  }
  window.addEventListener('load', scheduleAutomatic, {once: true});
  window.addEventListener('resize', () => {
    if (!tour?.isActive()) return;
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      if (!tour?.isActive()) return;
      updateHeaderOffset();
      tour.setConfig({...tour.getConfig(), scrollIntoView: compactScreen() ? false : {block: 'center', inline: 'nearest'}});
      if (compactScreen()) tour.getActiveElement()?.scrollIntoView({block: 'start', inline: 'nearest', behavior: 'instant'});
      tour.refresh();
    });
  });
  document.addEventListener('visibilitychange', scheduleAutomatic);
  syncDashboard();
})();
