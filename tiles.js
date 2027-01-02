// The map underneath Near me and the cinema pages: Stamen Toner Lite (black and white) from Stadia Maps.
// Stadia answers a site it does not know with an error drawn as a picture, so the browser would show the error
// as if it were the map. One tile is asked first; if Stadia refuses, OpenStreetMap's own map is used, shown in grey.
window.bgTiles = (map, key, box) => {
  const q = key ? `?api_key=${key}` : '';
  const stamen = `https://tiles.stadiamaps.com/tiles/stamen_toner_lite/{z}/{x}/{y}{r}.png${q}`;
  const grey = () => {
    box.classList.add('plain');
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
  };
  fetch(stamen.replace('{z}/{x}/{y}{r}', '13/4470/2840'), { mode: 'cors', credentials: 'omit' })
    .then(r => r.ok ? L.tileLayer(stamen, {
      maxZoom: 18, attribution: '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://stamen.com/">Stamen Design</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map) : grey())
    .catch(grey);
};
