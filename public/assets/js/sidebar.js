(() => {
  function init() {
    const roots = document.querySelectorAll(".brand-sidebar");
    const colors = {
      "lunch-cafe": "#174C4B",
      "catering-home": "#A43827",
      "catering-business": "#203E70",
      events: "#1B5B44",
      celeb: "#732B46",
      "brick-hall": "#353732",
    };
    const has = (k) => Object.prototype.hasOwnProperty.call(colors, k);
    function key(url) {
      const offer = url.searchParams.get("oferta");
      return has(offer)
        ? offer
        : url.pathname.split("/").reverse().find(has) || null;
    }
    const normalize = (u) =>
      u.origin + u.pathname.replace(/\/index\.html$/, "/").replace(/\/$/, "");
    function tint(hex) {
      return (
        "rgb(" +
        hex
          .match(/[a-f\d]{2}/gi)
          .map((v, i) =>
            Math.round([245, 240, 230][i] * 0.9 + parseInt(v, 16) * 0.1),
          )
          .join(", ") +
        ")"
      );
    }
    const here = new URL(location.href);
    const current = key(here);
    // Telefon: panel zwija się pod jeden przycisk. Napis przycisku zmienisz tutaj:
    const TOGGLE_LABEL = "Menu";
    roots.forEach((root, i) => {
      const nav = root.querySelector("nav");
      if (!nav || root.querySelector(".brand-sidebar__toggle")) return;
      if (!nav.id) nav.id = "brand-nav-" + i;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "brand-sidebar__toggle";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", nav.id);
      btn.innerHTML =
        '<span class="brand-sidebar__label"></span><span class="brand-sidebar__icon" aria-hidden="true"></span>';
      btn.firstChild.textContent = TOGGLE_LABEL;
      btn.style.setProperty("--brand-accent", colors[current] || "#353732");
      const setOpen = (open) => {
        root.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      };
      btn.addEventListener("click", () =>
        setOpen(!root.classList.contains("is-open")),
      );
      root.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && root.classList.contains("is-open")) {
          setOpen(false);
          btn.focus();
        }
      });
      root.insertBefore(btn, nav);
      root.classList.add("is-collapsible"); // bez JS lista zostaje widoczna
    });
    roots.forEach((root) =>
      root.querySelectorAll(".brand-nav__link").forEach((link) => {
        const url = new URL(link.getAttribute("href"), document.baseURI);
        const brand = key(url);
        const color = brand ? colors[brand] : "#353732";
        link.style.setProperty("--brand-accent", color);
        link.style.setProperty("--brand-tint", tint(color));
        link.removeAttribute("aria-current");
        if (
          current
            ? brand === current
            : !brand && normalize(url) === normalize(here)
        )
          link.setAttribute("aria-current", "page");
      }),
    );
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
