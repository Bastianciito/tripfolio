/* Quick-access bar (MAP / ALBUM / ▲): smooth scroll + highlights the section on screen. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (el) => el && el.scrollIntoView({behavior: still ? 'auto' : 'smooth', block: 'start'});
  document.getElementById('qn-map').addEventListener('click', e => { e.preventDefault(); go(document.getElementById('map-section')); });
  document.getElementById('qn-album').addEventListener('click', e => { e.preventDefault(); go(document.getElementById('album')); });
  document.getElementById('qn-top').addEventListener('click', e => { e.preventDefault(); window.scrollTo({top: 0, behavior: still ? 'auto' : 'smooth'}); });
  /* light up the button of the section on screen */
  if ('IntersectionObserver' in window) {
    const link = {'map-section': document.getElementById('qn-map'), album: document.getElementById('qn-album')};
    const io = new IntersectionObserver(es => es.forEach(e => link[e.target.id].setAttribute('aria-current', e.isIntersecting ? 'true' : 'false')),
      {rootMargin: '-35% 0px -45% 0px'});
    ['map-section', 'album'].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
})();
