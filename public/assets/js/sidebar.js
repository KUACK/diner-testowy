(() => {
  const sidebar = document.querySelector(".brand-sidebar");
  if (!sidebar) return;

  const links = sidebar.querySelectorAll(".brand-nav__link");

  const offers = {
    "lunch-cafe": "#174C4B",
    "catering-home": "#A43827",
    "catering-business": "#203E70",
    events: "#1B5B44",
    celeb: "#732B46",
    "brick-hall": "#353732",
  };

  // Rozpoznaje zarówno katalog, np. /catering-home/,
  // jak i dotychczasowy adres oferta.html?oferta=events.
  function getOffer(url) {
    const queryOffer = url.searchParams.get("oferta");

    if (
      queryOffer &&
      Object.prototype.hasOwnProperty.call(offers, queryOffer)
    ) {
      return queryOffer;
    }

    const segments = url.pathname.split("/").filter(Boolean);

    return (
      segments.findLast((segment) =>
        Object.prototype.hasOwnProperty.call(offers, segment),
      ) || null
    );
  }

  function tint(hex, strength) {
    const channels = hex
      .match(/[a-f\d]{2}/gi)
      .map((value) => parseInt(value, 16));

    // Mieszamy kolor marki z kremowym tłem #F5F0E6.
    const paper = [245, 240, 230];

    const mixed = channels.map((channel, index) =>
      Math.round(paper[index] * (1 - strength) + channel * strength),
    );

    return `rgb(${mixed.join(", ")})`;
  }

  const currentOffer = getOffer(new URL(window.location.href));

  links.forEach((link) => {
    const targetOffer = getOffer(
      new URL(link.getAttribute("href"), document.baseURI),
    );

    const color = offers[targetOffer];

    link.removeAttribute("aria-current");

    if (!color) return;

    // Każdy kafelek otrzymuje własny kolor marki.
    link.style.setProperty("--brand-accent", color);
    link.style.setProperty("--brand-tint", tint(color, 0.1));
    link.style.setProperty("--brand-border", tint(color, 0.4));

    if (currentOffer && targetOffer === currentOffer) {
      link.setAttribute("aria-current", "page");
    }
  });
})();
