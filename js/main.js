/* ==========================================================
   Renders every section from content.json.
   To change text, photos, certificates or posts, edit
   content.json. No HTML changes needed.
   ========================================================== */
(() => {
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function render(c) {
    const { profile, about, pipeline, experience, certifications, gallery, writing, education } = c;

    /* simple text bindings */
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const val = el.dataset.bind.split(".").reduce((o, k) => (o ? o[k] : undefined), c);
      if (typeof val === "string") el.textContent = val;
    });

    /* hero photo (optional) */
    if (profile && profile.photo) {
      const fig = $("hero-photo");
      fig.innerHTML = `<img src="${esc(profile.photo)}" alt="Portrait of ${esc(profile.name)}">`;
      fig.hidden = false;
    }

    /* about */
    if (about) {
      setupStatement($("statement"));
      $("facts").innerHTML = (about.facts || [])
        .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)
        .join("");
    }

    /* stack */
    if (pipeline) {
      $("flow").innerHTML = pipeline
        .map((s, i) => `<li class="tile${i === pipeline.length - 1 ? " tile--end" : ""}">
            <span class="tile__step">${esc(s.layer)}</span>
            <h3 class="tile__title">${esc(s.stage)}</h3>
            <ul class="tile__tools">${s.tools.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
            ${s.note ? `<p class="tile__note">${esc(s.note)}</p>` : ""}
          </li>`)
        .join("");
    }

    /* experience */
    if (experience && experience.length) {
      $("timeline").innerHTML = experience
        .map((e) => `<li class="${e.current ? "is-current" : ""}">
            <div class="rows__org">${esc(e.org)}</div>
            <div>
              <div class="rows__role">${esc(e.role)}</div>
              ${e.detail ? `<p class="rows__detail">${esc(e.detail)}</p>` : ""}
            </div>
            <div class="rows__when">${esc(e.when)}</div>
          </li>`)
        .join("");
    } else {
      $("experience").hidden = true;
    }

    /* certifications */
    if (certifications) {
      $("certs-intro").textContent = certifications.intro || "";
      $("certs").innerHTML = certifications.groups
        .map((g) => `<div class="cert-group cert-group--${esc(g.tier)}">
            <h3>${esc(g.title)}</h3>
            <ul class="cert-list">${g.items.map(certItem).join("")}</ul>
          </div>`)
        .join("");
    }

    /* gallery */
    if (gallery && gallery.items && gallery.items.length) {
      $("gallery-intro").textContent = gallery.intro || "";
      $("gallery-grid").innerHTML = gallery.items
        .map((g) => `<li class="shot"><figure>
            <div class="shot__frame"><img src="${esc(g.src)}" alt="${esc(g.alt || "")}" loading="lazy" decoding="async"></div>
            ${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}
          </figure></li>`)
        .join("");
      $("gallery").hidden = false;
      setupScroller();
    }

    /* writing */
    if (writing) {
      $("writing-intro").textContent = writing.intro || "";
      if (writing.blogUrl) $("blog-link").href = writing.blogUrl;
      const posts = writing.posts || [];
      const list = $("posts");
      list.hidden = !posts.length;
      list.innerHTML = posts
        .map((p) => `<li><a class="tile post" href="${esc(p.url)}">
            ${p.date ? `<span class="post__date">${esc(p.date)}</span>` : ""}
            <span class="post__title">${esc(p.title)}</span>
            ${p.summary ? `<span class="post__summary">${esc(p.summary)}</span>` : ""}
            <span class="more">Read</span>
          </a></li>`)
        .join("");
    }

    /* education */
    if (education) {
      $("edu").innerHTML = education
        .map((e) => `<li>
            <div class="rows__org">${esc(e.title)}</div>
            <div><div class="rows__role">${esc(e.place)}</div></div>
            <div class="rows__when">${esc(e.when)}</div>
          </li>`)
        .join("");
    }

    /* contact */
    if (profile) {
      const mail = $("contact-email");
      mail.href = `mailto:${profile.email}`;
      mail.textContent = profile.email;
      $("socials").innerHTML = (profile.socials || [])
        .map((s) => `<li><a class="more" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`)
        .join("");
    }
  }

  function certItem(c) {
    const right = c.badge
      ? `<img class="cert__badge" src="${esc(c.badge)}" alt="" loading="lazy">`
      : "";
    const top = c.code || c.badge
      ? `<span class="cert__top"><span class="cert__code">${esc(c.code || "")}</span>${right}</span>`
      : "";
    const inner = `${top}
      <span class="cert__name">${esc(c.name)}</span>
      <span class="cert__issuer">${esc(c.issuer)}</span>
      ${c.url ? `<span class="cert__verify">Verify credential</span>` : ""}`;
    return c.url
      ? `<li><a class="cert" href="${esc(c.url)}" target="_blank" rel="noopener">${inner}</a></li>`
      : `<li><div class="cert">${inner}</div></li>`;
  }

  /* About statement: words brighten from grey to white as it scrolls into view */
  function setupStatement(el) {
    if (!el || !el.textContent.trim()) return;
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w">${esc(w)}</span>`).join(" ");
    if (reduceMotion) return;
    document.documentElement.classList.add("js-lit");
    const spans = [...el.querySelectorAll(".w")];
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.3)));
      const lit = Math.round(progress * spans.length);
      spans.forEach((s, i) => s.classList.toggle("is-lit", i < lit));
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* Gallery prev/next buttons */
  function setupScroller() {
    const sc = $("gallery-scroller"), prev = $("gallery-prev"), next = $("gallery-next");
    const step = () => {
      const card = sc.querySelector(".shot");
      return card ? card.getBoundingClientRect().width + 20 : sc.clientWidth * 0.8;
    };
    const sync = () => {
      prev.disabled = sc.scrollLeft < 4;
      next.disabled = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 4;
    };
    prev.addEventListener("click", () => sc.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" }));
    next.addEventListener("click", () => sc.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" }));
    sc.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  $("year").textContent = new Date().getFullYear();

  fetch("content.json", { cache: "no-cache" })
    .then((r) => {
      if (!r.ok) throw new Error(`content.json returned ${r.status}`);
      return r.json();
    })
    .then(render)
    .catch((err) => {
      console.error(
        "Could not load content.json. If you opened index.html directly from your disk, " +
          "run a local server instead (for example: python -m http.server).",
        err
      );
    });
})();
