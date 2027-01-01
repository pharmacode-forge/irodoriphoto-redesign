/* ==========================================================================
   IrodoriPhoto 衣装レンタルカタログ（76着・公式URL参照のみ）
   ========================================================================== */

(function () {
  "use strict";

  const IMG_BASE = "https://www.irodoriphoto.com/assets/img/";

  const CATS = [
    { id: "all", label: "すべて（76着）" },
    { id: "k3g", label: "3歳 女の子（13）" },
    { id: "k3b", label: "3歳 男の子（8）" },
    { id: "k5", label: "5歳 男の子（10）" },
    { id: "k7", label: "7歳 女の子（13）" },
    { id: "baby", label: "お宮参り掛け着（4）" },
    { id: "hakama", label: "卒業袴（9）" },
    { id: "mother", label: "お母様 訪問着（13）" },
    { id: "father", label: "お父様 着物（6）" }
  ];

  const LETTERS = "ABCDEFGHIJKLM".split("");
  const ITEMS = [];

  function addPairGroup(cat, catLabel, prefix, count, startIdx, priceText, customFn) {
    for (let i = 0; i < count; i++) {
      const type = LETTERS[i];
      const num = String((startIdx + i) * 2).padStart(2, "0");
      const extra = customFn ? customFn(i, type) : {};
      ITEMS.push({
        cat: cat,
        catLabel: catLabel,
        type: "Type " + type,
        img: IMG_BASE + prefix + "_" + num + ".jpg",
        price: extra.price || priceText,
        note: extra.note || ""
      });
    }
  }

  addPairGroup("k3g", "3歳 女の子（被布）", "k3", 13, 0, "通常 ¥3,300（撮影＋着付で半額 ¥1,650）", function (i) {
    return i === 0 ? { note: "正絹のため +¥2,000" } : {};
  });
  addPairGroup("k3b", "3歳 男の子", "k3", 8, 13, "通常 ¥3,300（撮影＋着付で半額 ¥1,650）", function (i) {
    return i >= 5 ? { note: "袴タイプ", price: "通常 ¥4,400（撮影＋着付で半額 ¥2,200）" } : { note: "被布・袴" };
  });
  addPairGroup("k5", "5歳 男の子（羽織袴）", "k5", 10, 0, "通常 ¥4,400（撮影＋着付で半額 ¥2,200）");
  addPairGroup("k7", "7歳 女の子（四つ身）", "k7", 13, 0, "通常 ¥6,600（撮影＋着付で半額 ¥3,300）");
  addPairGroup("baby", "お宮参り 掛け着", "kakegi", 4, 0, "スタジオ撮影 無料 ／ 出張 ¥2,750");
  addPairGroup("hakama", "小学校 卒業袴", "hakama", 9, 0, "通常 ¥6,600（撮影＋着付で半額 ¥3,300）／式典含む ¥9,900（半額対象外）");
  addPairGroup("mother", "お母様（訪問着）", "mother", 13, 0, "通常 ¥11,000（撮影＋着付で半額 ¥5,500）");

  for (let i = 0; i < 6; i++) {
    const type = LETTERS[i];
    ITEMS.push({
      cat: "father",
      catLabel: "お父様（着物・羽織）",
      type: "Type " + type,
      img: i < 5 ? IMG_BASE + "father_" + String(i).padStart(2, "0") + ".jpg" : "",
      price: "通常 ¥7,700（撮影＋着付で半額 ¥3,850）",
      note: i === 5 ? "写真準備中" : ""
    });
  }

  const tabsEl = document.querySelector("[data-costume-tabs]");
  const gridEl = document.querySelector("[data-costume-grid]");
  if (!tabsEl || !gridEl) return;

  let currentCat = "all";

  function renderTabs() {
    tabsEl.innerHTML = CATS.map(function (c) {
      const active = c.id === currentCat ? " is-active" : "";
      return (
        '<button type="button" class="filter-tab' +
        active +
        '" data-cat="' +
        c.id +
        '">' +
        c.label +
        "</button>"
      );
    }).join("");
  }

  function renderGrid() {
    const list =
      currentCat === "all"
        ? ITEMS
        : ITEMS.filter(function (it) {
            return it.cat === currentCat;
          });

    gridEl.innerHTML = list
      .map(function (it) {
        const media = it.img
          ? '<img src="' + it.img + '" alt="' + it.catLabel + " " + it.type + '" loading="lazy">'
          : "<span>写真準備中</span>";
        return (
          '<article class="cost-card">' +
          '<div class="cost-card__media">' +
          media +
          "</div>" +
          '<div class="cost-card__body">' +
          '<span class="cost-card__cat">' +
          it.catLabel +
          "</span>" +
          '<h3 class="cost-card__title">' +
          it.type +
          (it.note ? "（" + it.note + "）" : "") +
          "</h3>" +
          '<p class="cost-card__price">' +
          it.price +
          "</p>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  tabsEl.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    currentCat = btn.getAttribute("data-cat");
    renderTabs();
    renderGrid();
  });

  renderTabs();
  renderGrid();
})();
