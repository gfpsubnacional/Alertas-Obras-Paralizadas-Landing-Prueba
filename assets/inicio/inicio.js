(() => {
  'use strict';
  const hero = document.querySelector('.hero');
  const header = document.querySelector('.gfp-header');
  const mapNotes = [...document.querySelector('.hero-map').children].filter(element => !element.classList.contains('map-stage'));
  function sizeHero() {
    hero.style.setProperty('--hero-header-height', Math.ceil(header.getBoundingClientRect().height) + 'px');
    hero.style.setProperty('--hero-map-notes-height', Math.ceil(mapNotes.reduce((height, element) => height + element.getBoundingClientRect().height, 2)) + 'px');
  }
  sizeHero();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(sizeHero);
    [header, ...mapNotes].forEach(element => observer.observe(element));
  }
  window.addEventListener('resize', sizeHero, {passive:true});
  if (document.fonts) document.fonts.ready.then(sizeHero);

  const guideTabs = [...document.querySelectorAll('[data-guide]')];
  function selectGuide(tab, focus = false) {
    guideTabs.forEach(button => {
      const selected = button === tab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) tab.focus();
  }
  guideTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectGuide(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (['ArrowDown', 'ArrowRight'].includes(event.key)) next = (index + 1) % guideTabs.length;
      if (['ArrowUp', 'ArrowLeft'].includes(event.key)) next = (index + guideTabs.length - 1) % guideTabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = guideTabs.length - 1;
      if (next !== undefined) {event.preventDefault(); selectGuide(guideTabs[next], true);}
    });
  });

  async function renderPreviewMap() {
    if (!window.L) throw new Error('map-library-unavailable');
    const element = document.getElementById('preview-map');
    const [data, boundaries] = await Promise.all([
      fetch('assets/inicio/mapa-obras.json').then(response => {if (!response.ok) throw new Error('map-data'); return response.json();}),
      fetch('assets/peru-departamentos.geojson').then(response => {if (!response.ok) throw new Error('map-boundaries'); return response.json();})
    ]);
    const map = L.map(element, {zoomControl:false, scrollWheelZoom:false, dragging:!L.Browser.mobile, preferCanvas:true, maxZoom:11, zoomSnap:.25, zoomDelta:.5});
    const tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {attribution:'Tiles Esri, Maxar, Earthstar Geographics', maxZoom:17, minZoom:3});
    tiles.on('load', () => document.querySelector('.map-fallback').classList.add('map-ready'));
    tiles.addTo(map);
    L.control.zoom({position:'bottomright'}).addTo(map);
    L.geoJSON(boundaries, {style:{color:'#eef7f7',weight:.8,opacity:.7,fillOpacity:0,dashArray:'3 4'},interactive:false}).addTo(map);
    const colors = p => p <= 30 ? '#5f8f7a' : p <= 50 ? '#eab308' : p <= 80 ? '#f97316' : '#b91c1c';
    const renderer = L.canvas({padding:.2});
    const format = new Intl.NumberFormat('es-PE', {maximumFractionDigits:2});
    [...data.points].sort((a,b)=>a[3]-b[3]).forEach(([id,lat,lng,probability]) => {
      const marker = L.circleMarker([lat,lng], {renderer,radius:probability>80?3.9:3.1,fillColor:colors(probability),fillOpacity:.94,color:'#fff',weight:.65,opacity:.9});
      const content = document.createElement('div');
      const label = document.createElement('span'); label.textContent = 'Probabilidad estimada';
      const score = document.createElement('strong'); score.textContent = format.format(probability) + '%';
      const link = document.createElement('a');link.href = 'aplicativo.html?v=20261203-review13&obra=' + encodeURIComponent(id);link.textContent = 'Consultar esta obra';
      content.append(label,score,link);
      marker.bindPopup(content,{closeButton:true,autoPan:true}).addTo(map);
    });
    const bounds = L.geoJSON(boundaries).getBounds();
    function fitMap() {map.invalidateSize();map.fitBounds(bounds,{padding:[16,15],animate:false});}
    fitMap();
    if ('ResizeObserver' in window) new ResizeObserver(fitMap).observe(element);
  }
  renderPreviewMap().catch(() => {
    document.getElementById('preview-map').hidden = true;
    document.getElementById('map-prompt').textContent = 'Explora el mapa completo desde el aplicativo.';
  });

  // Mantiene el protocolo de altura utilizado por la página anfitriona.
  if (window.parent !== window) {
    let timer = 0, previousHeight = 0;
    const reportHeight = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const height = Math.ceil(Math.max(document.documentElement.scrollHeight,document.body.scrollHeight));
        if (height === previousHeight) return;
        previousHeight = height;
        window.parent.postMessage({type:'gfpsubnacional:iframe-resize',height}, 'https://www.gfpsubnacional.pe');
      },100);
    };
    if ('ResizeObserver' in window) new ResizeObserver(reportHeight).observe(document.body);
    window.addEventListener('load', reportHeight, {once:true});
    window.addEventListener('resize', reportHeight, {passive:true});
    reportHeight();
  }
})();
