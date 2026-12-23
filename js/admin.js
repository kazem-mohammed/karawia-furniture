/* ===== لوحة تجريبية (محلية) ===== */
(function () {
  "use strict";
  var K = window.Karawia, D = K.data;
  var OVR = "karawia_overrides_v1";
  var leads = window.KarawiaForm.getLeads();

  function loadOvr() { try { return JSON.parse(localStorage.getItem(OVR) || "{}"); } catch (e) { return {}; } }
  function saveOvr(o) { try { localStorage.setItem(OVR, JSON.stringify(o)); } catch (e) {} }
  var ovr = loadOvr();

  document.getElementById("stLeads").textContent = leads.length;
  document.getElementById("stProducts").textContent = D.products.length;
  document.getElementById("stOffers").textContent = D.offers.length;
  document.getElementById("year").textContent = new Date().getFullYear();

  /* leads */
  function renderLeads() {
    var box = document.getElementById("leadsBox");
    if (!leads.length) {
      box.innerHTML = '<p class="hint" style="margin:0">مفيش استفسارات محفوظة. جرّب تبعت فورم من <a href="index.html#contact" style="color:var(--blue);font-weight:700">صفحة التواصل</a>.</p>';
      return;
    }
    box.innerHTML = leads.map(function (l) {
      var when = "";
      try { when = new Date(l.at).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { when = l.at; }
      return '<div class="lead-row"><b>' + K.esc(l.name) + " — " + K.esc(l.phone) + "</b>" +
        '<div class="meta">' + K.esc(l.type || "—") + " · " + K.esc(l.area || "—") +
        (l.budget ? " · ميزانية: " + K.esc(l.budget) : "") + " · " + K.esc(when) + "</div>" +
        (l.item ? '<div class="meta">القطعة: ' + K.esc(l.item) + "</div>" : "") +
        (l.details ? '<div class="msg">' + K.esc(l.details) + "</div>" : "") + "</div>";
    }).join("");
  }
  renderLeads();

  document.getElementById("csvBtn").addEventListener("click", function () {
    if (!leads.length) { alert("مفيش استفسارات للتصدير"); return; }
    var head = ["الاسم", "الهاتف", "النوع", "المنطقة", "الميزانية", "القطعة", "تفاصيل", "التاريخ"];
    var rows = leads.map(function (l) {
      return [l.name, l.phone, l.type, l.area, l.budget, l.item, l.details, l.at].map(function (v) {
        return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
      }).join(",");
    });
    var csv = "\ufeff" + head.join(",") + "\n" + rows.join("\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "karawia-leads.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.getElementById("clearBtn").addEventListener("click", function () {
    if (!confirm("تمسح كل الاستفسارات المحفوظة على الجهاز؟")) return;
    localStorage.removeItem("karawia_leads_v1");
    leads = [];
    renderLeads();
    document.getElementById("stLeads").textContent = "0";
  });

  /* products table */
  var tbody = document.querySelector("#prodTbl tbody");
  function priceOf(p) { return ovr[p.id] && typeof ovr[p.id].price === "number" ? ovr[p.id].price : p.price; }
  function availOf(p) { return ovr[p.id] && typeof ovr[p.id].available === "boolean" ? ovr[p.id].available : true; }

  function renderTable() {
    tbody.innerHTML = D.products.map(function (p) {
      return "<tr><td>" + K.esc(p.name) + '<div class="meta" style="font-size:11.5px;color:var(--muted)">' + K.esc(K.catName(p.cat)) + "</div></td>" +
        '<td><input type="number" min="0" step="100" value="' + priceOf(p) + '" data-id="' + p.id + '" aria-label="سعر ' + K.esc(p.name) + '"> ج.م</td>' +
        '<td><button class="mini ' + (availOf(p) ? "on" : "") + '" data-av="' + p.id + '" type="button">' + (availOf(p) ? "متاح" : "مقفول") + "</button></td></tr>";
    }).join("");
  }
  renderTable();

  tbody.addEventListener("change", function (e) {
    var inp = e.target.closest("input[data-id]");
    if (!inp) return;
    var id = inp.getAttribute("data-id");
    ovr[id] = ovr[id] || {};
    ovr[id].price = Math.max(0, parseInt(inp.value, 10) || 0);
    saveOvr(ovr);
    window.KarawiaToast && window.KarawiaToast("السعر اتحفظ على جهازك");
    var t = document.getElementById("toast");
    if (t) { t.textContent = "السعر اتحفظ على جهازك"; t.classList.add("show"); setTimeout(function () { t.classList.remove("show"); }, 2200); }
  });

  tbody.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-av]");
    if (!b) return;
    var id = b.getAttribute("data-av");
    ovr[id] = ovr[id] || {};
    ovr[id].available = !availOf(D.products.filter(function (p) { return p.id === id; })[0]);
    saveOvr(ovr);
    renderTable();
  });

  document.getElementById("exportBtn").addEventListener("click", function () {
    var out = JSON.parse(JSON.stringify(D));
    out.products.forEach(function (p) {
      if (ovr[p.id]) {
        if (typeof ovr[p.id].price === "number") p.price = ovr[p.id].price;
        if (typeof ovr[p.id].available === "boolean") p.available = ovr[p.id].available;
      }
    });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
    a.download = "karawia-data.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.getElementById("resetBtn").addEventListener("click", function () {
    if (!confirm("ترجع الأسعار والتوفر للبيانات الأصلية؟")) return;
    localStorage.removeItem(OVR);
    ovr = {};
    renderTable();
  });
})();
