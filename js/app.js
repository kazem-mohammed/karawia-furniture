/* ===== أثاث كراوية الراقي — سكربت الموقع ===== */
(function () {
  "use strict";
  var D = window.KARAWIA;

  /* دمج أي تعديلات اتعملت من اللوحة التجريبية على نفس الجهاز */
  try {
    var ovr = JSON.parse(localStorage.getItem("karawia_overrides_v1") || "{}");
    D.products.forEach(function (p) {
      var o = ovr[p.id];
      if (!o) return;
      if (typeof o.price === "number") p.price = o.price;
      if (typeof o.available === "boolean") p.available = o.available;
    });
  } catch (e) {}
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function catName(id) {
    for (var i = 0; i < D.categories.length; i++) if (D.categories[i].id === id) return D.categories[i].name;
    return "";
  }
  function product(id) {
    for (var i = 0; i < D.products.length; i++) if (D.products[i].id === id) return D.products[i];
    return null;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- toast ---------- */
  var toastEl = $("#toast"), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  /* ---------- nav ---------- */
  var burger = $("#burger"), mnav = $("#mobileNav");
  if (burger && mnav) {
    burger.addEventListener("click", function () {
      var open = mnav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", mnav).forEach(function (a) {
      a.addEventListener("click", function () {
        mnav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- reveal on scroll ---------- */
  var revs = $$(".reveal");
  if (revs.length) {
    var ticking = false;
    function revealCheck() {
      var h = window.innerHeight || 800;
      for (var i = revs.length - 1; i >= 0; i--) {
        var el = revs[i];
        if (el.classList.contains("in")) { revs.splice(i, 1); continue; }
        if (el.getBoundingClientRect().top < h * 0.94) el.classList.add("in");
      }
      ticking = false;
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(revealCheck); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    revealCheck();
    setTimeout(revealCheck, 400);
  }

  /* ---------- price block ---------- */
  function priceHTML(p) {
    var off = p.old && p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
    return '<div class="price">' +
      (p.old ? '<s>' + money(p.old) + '</s>' : "") +
      "<b>" + money(p.price) + "</b><span class=\"cur\">ج.م</span>" +
      '<span class="chip-sample">سعر تجريبي</span>' +
      (off ? '<span class="card-off" style="position:static;margin-inline-start:auto">-' + off + "%</span>" : "") +
      "</div>";
  }

  /* ---------- product card ---------- */
  function cardHTML(p) {
    return '<a class="card reveal" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
      '<span class="card-media"><img src="' + p.img + '" alt="' + esc(p.name) + ' — صورة توضيحية" loading="lazy">' +
      '<span class="card-tag">' + esc(catName(p.cat)) + "</span></span>" +
      '<span class="card-body"><h3>' + esc(p.name) + "</h3>" +
      '<span class="spec">' + esc(p.specs && p.specs["المقاسات"] ? p.specs["المقاسات"] : "") + "</span>" +
      priceHTML(p) +
      '<span class="card-cta">استفسر عن القطعة' + ARROW + "</span></span></a>";
  }

  /* ---------- index: categories ---------- */
  var catGrid = $("#catGrid");
  if (catGrid) {
    catGrid.innerHTML = D.categories.map(function (c) {
      return '<a class="cat-card reveal" href="catalog.html?cat=' + c.id + '">' +
        '<img src="' + c.img + '" alt="' + esc(c.name) + ' — صورة توضيحية" loading="lazy">' +
        '<span class="cat-body"><h3>' + esc(c.name) + "</h3><p>" + esc(c.desc) + "</p>" +
        '<span class="cat-go">شوف القسم' + ARROW + "</span></span></a>";
    }).join("");
  }

  /* ---------- index: featured ---------- */
  var fGrid = $("#featuredGrid");
  if (fGrid) {
    var picks = ["bed-1", "din-1", "ant-1", "ruk-1", "maj-1", "sof-2", "bed-4", "ant-3"];
    fGrid.innerHTML = picks.map(function (id) { return cardHTML(product(id)); }).join("");
  }

  /* ---------- index: offers ---------- */
  var oGrid = $("#offersGrid");
  if (oGrid) {
    oGrid.innerHTML = D.offers.map(function (o) {
      var off = Math.round((1 - o.price / o.old) * 100);
      return '<article class="offer reveal"><img src="' + o.img + '" alt="' + esc(o.title) + ' — صورة توضيحية" loading="lazy">' +
        '<div class="offer-body"><h3>' + esc(o.title) + "</h3>" +
        '<div class="price"><s>' + money(o.old) + "</s><b>" + money(o.price) + '</b><span class="cur">ج.م</span>' +
        '<span class="chip-sample">سعر تجريبي</span><span class="card-off" style="position:static;margin-inline-start:auto">-' + off + "%</span></div>" +
        '<p class="offer-note">العرض ده نموذج توضيحي، وتاريخ انتهائه بيتحدد لما المعرض يبعت العروض الحقيقية.</p>' +
        '<a class="offer-link" href="product.html?id=' + o.product + '">شوف القطعة' + ARROW + "</a></div></article>";
    }).join("");
  }

  /* ---------- index: instagram strip ---------- */
  var ig = $("#igStrip");
  if (ig) {
    var shots = ["gram-1", "gram-2", "gram-3", "gram-4", "gram-5", "gram-6"];
    ig.innerHTML = shots.map(function (n) {
      return '<a href="https://www.instagram.com/karawia_furniture96/" target="_blank" rel="noopener" aria-label="حساب المعرض على إنستجرام">' +
        '<img src="img/' + n + '.webp" alt="صورة توضيحية من ديكور منزلي" loading="lazy"></a>';
    }).join("");
  }

  /* ---------- lead form ---------- */
  var LEADS = "karawia_leads_v1";
  function getLeads() {
    try { return JSON.parse(localStorage.getItem(LEADS) || "[]"); } catch (e) { return []; }
  }
  function saveLead(l) {
    var all = getLeads(); all.unshift(l);
    try { localStorage.setItem(LEADS, JSON.stringify(all.slice(0, 200))); } catch (e) {}
  }
  var EGYPT = /^01[0125][0-9]{8}$/;
  function normPhone(v) { return String(v || "").replace(/[^\d]/g, "").replace(/^0020/, "0").replace(/^20/, "0"); }

  function wireForm(form, opts) {
    if (!form) return;
    opts = opts || {};
    var status = $(".form-status", form);
    if (opts.item) {
      var itemField = $('[name="item"]', form);
      if (itemField && !itemField.value) itemField.value = opts.item;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      var name = $('[name="name"]', form), phone = $('[name="phone"]', form),
          type = $('[name="type"]', form), area = $('[name="area"]', form);
      function mark(el, good) {
        var f = el.closest(".field");
        if (!f) return;
        f.classList.toggle("invalid", !good);
        if (!good) ok = false;
      }
      mark(name, name.value.trim().length >= 2);
      mark(phone, EGYPT.test(normPhone(phone.value)));
      if (type) mark(type, !!type.value);
      if (area) mark(area, area.value.trim().length >= 2);

      if (!ok) {
        if (status) {
          status.className = "form-status warn";
          status.textContent = "راجع الحقول اللي فوق: الاسم، ورقم موبايل مصري (11 رقم يبدأ بـ 01)، والنوع والمنطقة.";
        }
        var bad = $(".field.invalid input, .field.invalid select", form);
        if (bad) bad.focus();
        return;
      }
      var lead = {
        name: name.value.trim(),
        phone: normPhone(phone.value),
        type: type ? type.value : "",
        budget: ($('[name="budget"]', form) || {}).value || "",
        area: area ? area.value.trim() : "",
        item: ($('[name="item"]', form) || {}).value || "",
        details: ($('[name="details"]', form) || {}).value || "",
        at: new Date().toISOString(),
        source: opts.source || "site"
      };
      saveLead(lead);
      if (status) {
        status.className = "form-status ok";
        status.innerHTML = "تم حفظ طلبك يا <b>" + esc(lead.name) + "</b>. " +
          "في النسخة التجريبية الطلب محفوظ على جهازك بس (في «اللوحة التجريبية» تقدر تشوفه). " +
          "أول ما رقم المعرض يتأكد، زرار الواتساب هيظهر والطلب هيتبعت على طول.";
      }
      form.reset();
      if (opts.item) {
        var it = $('[name="item"]', form); if (it) it.value = opts.item;
      }
      toast("الطلب اتحفظ على جهازك");
      if (status) status.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    $$("input, select, textarea", form).forEach(function (el) {
      el.addEventListener("input", function () {
        var f = el.closest(".field"); if (f) f.classList.remove("invalid");
      });
    });
  }
  window.Karawia = { cardHTML: cardHTML, priceHTML: priceHTML, money: money, esc: esc, product: product, catName: catName, data: D, ARROW: ARROW };
  window.KarawiaForm = { wireForm: wireForm, getLeads: getLeads, money: money, esc: esc };
  var autoForm = $("#leadForm");
  if (autoForm && !autoForm.hasAttribute("data-manual")) wireForm(autoForm, { source: "home" });
})();
