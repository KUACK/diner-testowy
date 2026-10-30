(() => {
  function init() {
    const roots = document.querySelectorAll('.brand-sidebar');
    const colors = {'lunch-cafe':'#174C4B','catering-home':'#A43827','catering-business':'#203E70','events':'#1B5B44','celeb':'#732B46','brick-hall':'#353732'};
    const has = k => Object.prototype.hasOwnProperty.call(colors,k);
    function key(url) {
      const offer = url.searchParams.get('oferta');
      return has(offer) ? offer : url.pathname.split('/').reverse().find(has) || null;
    }
    const normalize = u => u.origin + u.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
    function tint(hex) {
      return 'rgb(' + hex.match(/[a-f\d]{2}/gi).map((v,i) => Math.round([245,240,230][i]*.9 + parseInt(v,16)*.1)).join(', ') + ')';
    }
    const here = new URL(location.href);
    const current = key(here);
    roots.forEach(root => root.querySelectorAll('.brand-nav__link').forEach(link => {
      const url = new URL(link.getAttribute('href'),document.baseURI);
      const brand = key(url);
      const color = brand ? colors[brand] : '#353732';
      link.style.setProperty('--brand-accent',color);
      link.style.setProperty('--brand-tint',tint(color));
      link.removeAttribute('aria-current');
      if (current ? brand === current : !brand && normalize(url) === normalize(here)) link.setAttribute('aria-current','page');
    }));
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
