document.addEventListener("DOMContentLoaded", function () {
  const lang = document.documentElement.lang === "en" ? "en" : "ru";
  const T = {
    copy: lang === "en" ? "Copy" : "Копировать",
    copied: lang === "en" ? "Copied" : "Скопировано",
    top: lang === "en" ? "↑ Top" : "↑ Наверх",
    shown: lang === "en" ? "Shown:" : "Показано:"
  };

  // 1. Кнопка "Наверх"
  const topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "back-to-top";
  topBtn.textContent = T.top;
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(topBtn);

  window.addEventListener("scroll", () => {
    topBtn.classList.toggle("visible", window.scrollY > 320);
  }, { passive: true });

  // 2. Кнопки копирования для всех <pre>
  document.querySelectorAll(".docs-content pre").forEach((pre) => {
    const wrap = document.createElement("div");
    wrap.className = "code-wrap";
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = T.copy;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        btn.textContent = T.copied;
        setTimeout(() => { btn.textContent = T.copy; }, 1500);
      } catch (_) {}
    });
    wrap.appendChild(btn);
  });

  // 3. Фильтр в левом боковом меню
  const tocFilter = document.getElementById("tocFilter");
  const tocLinks = Array.from(document.querySelectorAll(".toc-list a"));
  if (tocFilter) {
    tocFilter.addEventListener("input", () => {
      const q = tocFilter.value.trim().toLowerCase();
      tocLinks.forEach((a) => {
        a.parentElement.style.display = a.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
  }

  // 4. Подсветка активного пункта в сайдбаре при прокрутке (ScrollSpy)
  const sections = tocLinks
    .map((a) => document.getElementById(a.getAttribute("href")?.slice(1)))
    .filter(Boolean);

  if (sections.length) {
    const onScroll = () => {
      const y = window.scrollY + 90;
      let currentId = sections[0].id;
      for (const sec of sections) {
        if (sec.offsetTop <= y) currentId = sec.id;
      }
      tocLinks.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === "#" + currentId);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 5. Поиск и фильтры категорий для справочника кодов ошибок
  const searchInput = document.getElementById("diagSearch");
  const catButtons = Array.from(document.querySelectorAll(".cat-btn"));
  const onlyDocChk = document.getElementById("onlyDocumented");
  const cards = Array.from(document.querySelectorAll(".diag-card"));
  const counterEl = document.getElementById("diagCounter");

  if (cards.length) {
    let activeCat = "ALL";
    const applyDiagFilter = () => {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const onlyDoc = onlyDocChk ? onlyDocChk.checked : false;
      let visible = 0;

      cards.forEach((card) => {
        const cat = card.dataset.cat || "";
        const hasDoc = card.dataset.hasDoc === "1";
        const matchCat = activeCat === "ALL" || cat === activeCat;
        const matchDoc = !onlyDoc || hasDoc;
        const matchText = !q || card.textContent.toLowerCase().includes(q);
        const show = matchCat && matchDoc && matchText;

        card.style.display = show ? "" : "none";
        const tocItem = document.querySelector(`.toc-list a[href="#${card.id}"]`);
        if (tocItem) tocItem.parentElement.style.display = show ? "" : "none";
        if (show) visible++;
      });

      if (counterEl) counterEl.textContent = `${T.shown} ${visible} / ${cards.length}`;
    };

    catButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        catButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCat = btn.dataset.cat || "ALL";
        applyDiagFilter();
      });
    });

    if (searchInput) searchInput.addEventListener("input", applyDiagFilter);
    if (onlyDocChk) onlyDocChk.addEventListener("change", applyDiagFilter);
    applyDiagFilter();
  }
});

