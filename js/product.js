/* ===== صفحة القطعة ===== */
(function () {
  "use strict";
  var K = window.Karawia, D = K.data;
  var id = new URLSearchParams(location.search).get("id");
  var p = K.product(id) || D.products[0];

  document.title = p.name + " | أثاث كراوية الراقي";

  /* gallery: القطعة + غلاف القسم + قطعتين من نفس القسم */
  var cat = null;
  D.categories.forEach(function (c) { if (c.id === p.cat) cat = c; });
  var same = D.products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; });
  var shots = [{ src: p.img, label: p.name }];
  if (cat) shots.push({ src: cat.img, label: cat.name });
  same.slice(0, 2).forEach(function (x) { shots.push({ src: x.img, label: x.name }); });

  var main = document.getElementById("mainImg");
  main.src = shots[0].src;
  main.alt = p.name + " — صورة توضيحية";
  document.getElementById("thumbs").innerHTML = shots.map(function (s, i) {
    return '<button type="button" data-src="' + s.src + '" aria-pressed="' + (i === 0) + '" aria-label="' + K.esc(s.label) + '">' +
      '<img src="' + s.src + '" alt="' + K.esc(s.label) + '" loading="lazy"></button>';
  }).join("");
  document.getElementById("thumbs").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    main.src = b.getAttribute("data-src");
    Array.prototype.forEach.call(this.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", "false"); });
    b.setAttribute("aria-pressed", "true");
  });

  /* info */
  var specs = p.specs || {};
  var rows = Object.keys(specs).map(function (k) {
    return "<tr><th>" + K.esc(k) + "</th><td>" + K.esc(specs[k]) + "</td></tr>";
  }).join("");
  document.getElementById("pdpInfo").innerHTML =
    '<span class="pdp-cat">' + K.esc(K.catName(p.cat)) + "</span>" +
    "<h1>" + K.esc(p.name) + "</h1>" +
    '<p class="pdp-desc">' + K.esc(p.desc) + "</p>" +
    '<div class="pdp-price"><s>' + K.money(p.old) + '</s><b>' + K.money(p.price) + '</b><span class="cur">ج.م</span>' +
    '<span class="chip-sample">سعر تجريبي</span></div>' +
    (p.available === false ? '<span class="avail" style="color:#7A5A10;background:#FFF6E6;border-color:#F0DBA8">مقفولة مؤقتًا — اسأل عن المتاح</span>' : '<span class="avail">متاحة للاستفسار</span>') +
    (rows ? '<table class="spec-table"><caption class="sr">مواصفات توضيحية</caption>' + rows + "</table>" : "") +
    '<div class="pdp-actions">' +
    '<a class="btn btn-primary" href="#ask">استفسر عن القطعة' + K.ARROW + "</a>" +
    '<a class="btn btn-outline" href="catalog.html?cat=' + p.cat + '">شوف باقي ' + K.esc(K.catName(p.cat)) + "</a>" +
    "</div>" +
    '<div class="pdp-note">المقاسات والخامات اللي فوق <b>توضيحية</b> لحد ما المعرض يبعت مواصفات كل قطعة.</div>';

  document.getElementById("crumb").textContent = p.name;
  document.getElementById("askName").textContent = p.name;

  /* related */
  if (same.length) {
    document.getElementById("related").hidden = false;
    document.getElementById("relGrid").innerHTML = same.slice(0, 4).map(K.cardHTML).join("");
    Array.prototype.forEach.call(document.querySelectorAll("#relGrid .reveal"), function (el) { el.classList.add("in"); });
  }

  /* form */
  var typeSel = document.getElementById("fType");
  var map = { bedrooms: "غرفة نوم", dining: "غرفة سفرة", antereya: "انتريه", rukna: "ركنة", majlis: "مجلس", sofas: "كنبة" };
  if (typeSel && map[p.cat]) typeSel.value = map[p.cat];
  window.KarawiaForm.wireForm(document.getElementById("leadForm"), { item: p.name, source: "product:" + p.id });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
