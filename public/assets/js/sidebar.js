(() => {
function init() {
 const root=document.querySelector('.brand-sidebar'); if(!root) return;
 const colors={'lunch-cafe':'#174C4B','catering-home':'#A43827','catering-business':'#203E70','events':'#1B5B44','celeb':'#732B46','brick-hall':'#353732'};
 const has=k=>Object.prototype.hasOwnProperty.call(colors,k);
 function key(u){const q=u.searchParams.get('oferta');if(has(q))return q;return u.pathname.split('/').reverse().find(has)||null;}
 function tint(hex,t){const p=[245,240,230];return 'rgb('+hex.match(/[a-f\d]{2}/gi).map((x,i)=>Math.round(p[i]*(1-t)+parseInt(x,16)*t)).join(', ')+')';}
 const current=key(new URL(location.href)) || (document.documentElement.classList.contains('page-offer')?'lunch-cafe':null);
 root.querySelectorAll('.brand-nav__link').forEach(a=>{const k=key(new URL(a.getAttribute('href'),document.baseURI));a.removeAttribute('aria-current');if(!k)return;const c=colors[k];a.style.setProperty('--brand-accent',c);a.style.setProperty('--brand-tint',tint(c,.10));a.style.setProperty('--brand-border',tint(c,.40));if(k===current)a.setAttribute('aria-current','page');});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
