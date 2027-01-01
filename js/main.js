/* ==========================================================================
   IrodoriPhoto Common Interactive Script
   - モバイルメニュー開閉
   - 平日／土日祝 料金表示切替
   - 各撮影ページ専用 料金シミュレーター＆公開中Googleフォーム引き継ぎ
   - FAQアコーディオン
   ========================================================================== */

(function () {
  "use strict";

  const FORM_BASE =
    "https://docs.google.com/forms/d/e/1FAIpQLSfR88ErV7mx8KrG9xxQgq3tCOC5Iaqcitq01eAyNdhv9hmtqg/viewform";
  const FORM_PLANS = [
    "miniスタジオ",
    "miniロケ",
    "スタジオ",
    "ロケーション／出張",
    "miniスタジオ＆miniロケ",
    "スタジオ＆miniロケ",
    "miniスタジオ＆ロケ",
    "スタジオ＆ロケ",
    "Friends",
    "スマッシュケーキプラン"
  ];

  function formatYen(num) {
    return "¥" + Number(num).toLocaleString("ja-JP");
  }

  function buildFormUrl(menu, lines, total) {
    const firstLabel = lines[0] ? lines[0][0] : "";
    const raw = firstLabel.replace(/（.*$/, "").trim();
    let formPlan = "";
    if (FORM_PLANS.indexOf(raw) !== -1) {
      formPlan = raw;
    } else if (/ロケーション|出張/.test(firstLabel)) {
      formPlan = "ロケーション／出張";
    } else if (/スタジオ/.test(firstLabel)) {
      formPlan = "スタジオ";
    }

    const summaryText =
      "メニュー：" +
      menu +
      "\n" +
      lines
        .map(function (l) {
          return "・" + l[0] + "：" + formatYen(l[1]);
        })
        .join("\n") +
      "\n概算合計（税込）：" +
      formatYen(total);

    const pairs = [
      ["entry.278589187", menu],
      ["entry.690114239", formPlan],
      ["entry.1719940341", summaryText]
    ];

    const q = pairs
      .filter(function (a) {
        return Boolean(a[1]);
      })
      .map(function (a) {
        return a[0] + "=" + encodeURIComponent(a[1]);
      })
      .join("&");

    return { url: FORM_BASE + "?usp=pp_url&" + q, text: summaryText };
  }

  /* 1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileDrawer = document.querySelector("[data-mobile-drawer]");
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileDrawer.classList.toggle("is-open", !expanded);
      document.body.style.overflow = !expanded ? "hidden" : "";
    });

    mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.classList.remove("is-open");
        document.body.style.overflow = "";
      });
    });
  }

  /* 2. Weekday / Weekend Price Toggle
     ------------------------------------------------------------------------ */
  let isWeekendMode = false;
  const dayButtons = document.querySelectorAll("[data-day-mode]");

  function updateTablePrices() {
    document.querySelectorAll("[data-price-weekday]").forEach(function (el) {
      const base = Number(el.getAttribute("data-price-weekday"));
      const add = Number(
        el.hasAttribute("data-weekend-add")
          ? el.getAttribute("data-weekend-add")
          : 3300
      );
      const suffix = el.getAttribute("data-price-suffix") || "";
      const val = isWeekendMode ? base + add : base;
      el.textContent = formatYen(val) + suffix;
    });
    document.querySelectorAll("[data-price-mode-label]").forEach(function (el) {
      el.textContent = isWeekendMode ? "土日祝（税込）" : "平日（税込）";
    });
  }

  dayButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      isWeekendMode = btn.getAttribute("data-day-mode") === "weekend";
      dayButtons.forEach(function (b) {
        const active =
          (b.getAttribute("data-day-mode") === "weekend") === isWeekendMode;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      updateTablePrices();
    });
  });

  /* 3. Per-Page Price Simulator (data-sim JSON driven, pre-fills Google Form)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-sim-box]").forEach(function (container) {
    let cfg;
    try {
      cfg = JSON.parse(container.getAttribute("data-sim-box"));
    } catch (e) {
      return;
    }

    const planOpts = cfg.plans
      .map(function (p, i) {
        return (
          '<option value="' +
          i +
          '">' +
          p.name +
          " " +
          formatYen(p.price) +
          "</option>"
        );
      })
      .join("");

    const extraChecks = (cfg.extras || [])
      .map(function (ex, i) {
        return (
          '<label class="sim-check">' +
          '<input type="checkbox" data-sim-extra="' +
          i +
          '">' +
          "<span>" +
          ex.label +
          "（+" +
          formatYen(ex.price) +
          "）</span>" +
          "</label>"
        );
      })
      .join("");

    const areaHtml = cfg.hasArea
      ? '<div class="sim-group">' +
        '<label class="sim-label">出張エリア（出張撮影を含む場合）</label>' +
        '<select class="sim-select" data-sim-area>' +
        '<option value="0">スタジオ撮影／中央区・南区・豊平区（無料）</option>' +
        '<option value="1100">清田区・白石区・西区（+¥1,100）</option>' +
        '<option value="1650">厚別区・北区・東区・手稲区（+¥1,650）</option>' +
        '<option value="2200">札幌市外（+¥2,200〜）</option>' +
        "</select>" +
        "</div>"
      : "";

    const kimonoHtml = cfg.kimono
      ? '<div class="sim-group">' +
        '<label class="sim-label">和装レンタル＋着付け <span class="sim-sublabel">（撮影＋お支度でレンタル料は半額計算）</span></label>' +
        '<select class="sim-select" data-sim-kimono>' +
        cfg.kimono
          .map(function (k, i) {
            return (
              '<option value="' +
              i +
              '">' +
              k.label +
              (k.price ? "（+" + formatYen(k.price) + "）" : "") +
              "</option>"
            );
          })
          .join("") +
        "</select>" +
        "</div>"
      : "";

    const weekendLabel =
      cfg.menu === "卒園・入学"
        ? "土日祝（+¥3,300 ※Friendsは1家族+¥1,100）"
        : "土日祝（+¥3,300）";

    container.innerHTML =
      '<div class="simulator">' +
      '<form class="sim-form" onsubmit="return false;">' +
      '<div class="sim-group">' +
      '<label class="sim-label">1. 撮影プランを選ぶ（値段順）</label>' +
      '<select class="sim-select" data-sim-plan>' +
      planOpts +
      "</select>" +
      "</div>" +
      '<div class="sim-group">' +
      '<span class="sim-label">2. ご希望の曜日</span>' +
      '<div class="sim-radios">' +
      '<label class="sim-radio"><input type="radio" name="simDay_' +
      cfg.menu +
      '" value="weekday" checked><span>平日（追加なし）</span></label>' +
      '<label class="sim-radio"><input type="radio" name="simDay_' +
      cfg.menu +
      '" value="weekend"><span>' +
      weekendLabel +
      "</span></label>" +
      "</div>" +
      "</div>" +
      areaHtml +
      kimonoHtml +
      '<div class="sim-checks">' +
      '<label class="sim-check"><input type="checkbox" data-sim-unlimited><span>枚数無制限の納品（+¥1,100／全プラン共通・主役追加時は必須）</span></label>' +
      extraChecks +
      "</div>" +
      "</form>" +
      '<aside class="sim-summary" aria-live="polite">' +
      '<p class="sim-summary__eyebrow">概算合計（税込）</p>' +
      '<p class="sim-summary__total" data-sim-total></p>' +
      '<div class="sim-summary__breakdown" data-sim-breakdown></div>' +
      '<div class="sim-summary__actions">' +
      '<button type="button" class="btn btn--primary" data-sim-to-form>この内容で予約フォームへ進む</button>' +
      '<a href="https://freecalend.com/open/mem168186/irodoriphoto/" target="_blank" rel="noopener noreferrer" class="btn btn--outline">空き状況カレンダーを見る</a>' +
      '<a href="https://lin.ee/bLDswo3" target="_blank" rel="noopener noreferrer" class="btn btn--line">公式LINEで相談する</a>' +
      "</div>" +
      '<p class="sim-copy-status" data-sim-status></p>' +
      "</aside>" +
      "</div>";

    const form = container.querySelector("form");
    const planSel = container.querySelector("[data-sim-plan]");
    const areaSel = container.querySelector("[data-sim-area]");
    const kimonoSel = container.querySelector("[data-sim-kimono]");
    const unlimChk = container.querySelector("[data-sim-unlimited]");
    const totalEl = container.querySelector("[data-sim-total]");
    const breakdownEl = container.querySelector("[data-sim-breakdown]");
    const toFormBtn = container.querySelector("[data-sim-to-form]");
    const statusEl = container.querySelector("[data-sim-status]");

    let currentLines = [];
    let currentTotal = 0;

    function recalc() {
      const plan = cfg.plans[Number(planSel.value)];
      const isWeekend =
        container.querySelector('input[type="radio"]:checked').value ===
        "weekend";
      const lines = [[plan.name, plan.price]];
      let total = plan.price;

      if (isWeekend) {
        const wAdd = plan.weekendAdd !== undefined ? plan.weekendAdd : 3300;
        lines.push(["土日祝料金", wAdd]);
        total += wAdd;
      }

      if (areaSel && Number(areaSel.value) > 0) {
        const aVal = Number(areaSel.value);
        lines.push([
          "出張料（" + areaSel.options[areaSel.selectedIndex].textContent + "）",
          aVal
        ]);
        total += aVal;
      }

      if (kimonoSel) {
        const k = cfg.kimono[Number(kimonoSel.value)];
        if (k && k.price > 0) {
          lines.push([k.label, k.price]);
          total += k.price;
        }
      }

      if (unlimChk && unlimChk.checked) {
        lines.push(["枚数無制限の納品", 1100]);
        total += 1100;
      }

      container.querySelectorAll("[data-sim-extra]").forEach(function (chk) {
        if (chk.checked) {
          const ex = cfg.extras[Number(chk.getAttribute("data-sim-extra"))];
          lines.push([ex.label, ex.price]);
          total += ex.price;
        }
      });

      currentLines = lines;
      currentTotal = total;

      totalEl.innerHTML =
        formatYen(total) + '<span class="sim-summary__tax">税込</span>';
      breakdownEl.innerHTML = lines
        .map(function (l) {
          return (
            '<div class="sim-summary__row"><span>' +
            l[0] +
            "</span><strong>" +
            formatYen(l[1]) +
            "</strong></div>"
          );
        })
        .join("");
    }

    form.addEventListener("change", recalc);
    recalc();

    toFormBtn.addEventListener("click", function () {
      const built = buildFormUrl(cfg.menu, currentLines, currentTotal);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(built.text).catch(function () {});
      }
      statusEl.textContent =
        "選んだ内容を引き継いで予約フォームを開きました（念のためメモもコピー済みです）。";
      window.open(built.url, "_blank", "noopener");
    });
  });

  /* 4. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-faq-trigger]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const item = trigger.closest(".faq-item");
      const open = item.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(open));
    });
  });
})();
