/* ===== صفحة الكتالوج: بحث + فلترة + ترتيب ===== */
(function () {
  "use strict";
  var K = window.Karawia, D = K.data;
  var qEl = document.getElementById("q"),
      sortEl = document.getElementById("sort"),
      chipsEl = document.getElementById("chips"),
      resEl = document.getElementById("results"),
      countEl = document.getElementById("count");

  var params = new URLSearchParams(location.search);
  var state = { cat: params.get("cat") || "all", q: "", sort: "default" };

  /* chips */
  var chips = [{ id: "all", name: "كل الأقسام" }].concat(D.categories);
  chipsEl.innerHTML = chips.map(function (c) {
    return '<button class="chip" type="button" data-cat="' + c.id + '" aria-pressed="false">' + K.esc(c.name) + "</button>";
  }).join("");

  function syncChips() {
    Array.prototype.forEach.call(chipsEl.querySelectorAll(".chip"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-cat") === state.cat ? "true" : "false");
    });
  }

  function match(p) {
    if (state.cat !== "all" && p.cat !== state.cat) return false;
    if (!state.q) return true;
    var hay = (p.name + " " + K.catName(p.cat) + " " + p.desc + " " +
      Object.keys(p.specs || {}).map(function (k) { return p.specs[k]; }).join(" ")).toLowerCase();
    return state.q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function sorted(list) {
    var l = list.slice();
    if (state.sort === "price-asc") l.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "price-desc") l.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "discount") l.sort(function (a, b) {
      return (1 - a.price / a.old) < (1 - b.price / b.old) ? 1 : -1;
    });
    return l;
  }

  function grid(list) {
    return '<div class="grid-products">' + list.map(K.cardHTML).join("") + "</div>";
  }

  function render() {
    syncChips();
    var list = D.products.filter(match);
    var grouped = state.cat === "all" && !state.q && state.sort === "default";

    countEl.textContent = list.length ? list.length + " قطعة" : "مفيش نتائج";

    if (!list.length) {
      resEl.innerHTML = '<div class="empty"><b>مفيش قطعة بالاسم ده</b>' +
        "جرّب كلمة تانية، أو اختار قسم من فوق، أو <a href=\"index.html#contact\" style=\"color:var(--blue);font-weight:700\">ابعتلنا اللي بتدور عليه</a>.</div>";
      return;
    }

    if (grouped) {
      resEl.innerHTML = D.categories.map(function (c) {
        var items = list.filter(function (p) { return p.cat === c.id; });
        if (!items.length) return "";
        return '<section class="cat-block" id="cat-' + c.id + '">' +
          '<div class="cat-block-head"><h2>' + K.esc(c.name) + "</h2><span>" + items.length + " قطع</span>" +
          '<a class="link-more" href="index.html#contact">اسأل عن المتاح في ' + K.esc(c.name) + K.ARROW + "</a></div>" +
          grid(items) + "</section>";
      }).join("");
    } else {
      resEl.innerHTML = grid(sorted(list));
    }
    Array.prototype.forEach.call(resEl.querySelectorAll(".reveal"), function (el) { el.classList.add("in"); });

    if (state.cat !== "all") {
      var block = document.getElementById("cat-" + state.cat);
      if (block) block.scrollIntoView({ block: "start" });
    }
  }

  chipsEl.addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    state.cat = b.getAttribute("data-cat");
    history.replaceState(null, "", state.cat === "all" ? "catalog.html" : "catalog.html?cat=" + state.cat);
    render();
  });

  var t;
  qEl.addEventListener("input", function () {
    clearTimeout(t);
    t = setTimeout(function () { state.q = qEl.value.trim().toLowerCase(); render(); }, 140);
  });
  sortEl.addEventListener("change", function () { state.sort = sortEl.value; render(); });

  render();
  if (state.cat !== "all") {
    setTimeout(function () { window.scrollTo({ top: 0 }); }, 60);
  }
})();
