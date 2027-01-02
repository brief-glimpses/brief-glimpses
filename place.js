// One cinema on the map: the same black-and-white Stamen map as Near me, with one green pin.
(() => {
  const box = document.getElementById('place-map');
  if (!box || !window.L) return;
  box.hidden = false;
  const tiles = JSON.parse(document.getElementById('tiles').textContent);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const at = [Number(box.dataset.lat), Number(box.dataset.lon)];
  const map = L.map(box, { scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: false, zoomAnimation: !reduce, fadeAnimation: !reduce }).setView(at, 16);
  bgTiles(map, tiles.key, box);
  L.marker(at, { keyboard: false, title: box.dataset.name, alt: box.dataset.name,
    icon: L.divIcon({ className: '', html: '<span class="pin dot" aria-hidden="true"></span>', iconSize: [26, 26], iconAnchor: [13, 13] }) }).addTo(map);
})();
