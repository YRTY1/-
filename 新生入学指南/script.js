/* =====================================================================
   ① 配置区：改这里就能换成你的学校
   所有带 data-bind 的文字都会自动替换，不会写死在页面里
   ===================================================================== */
const CONFIG = {
  school:     "XX 大学",          // 学校全名
  campus:     "XX 校区",          // 校区
  year:       "2026",
  reportDate: "2026-09-05",       // 报到日
  militaryDate: "2026-09-08",     // 军训开始
  classDate:  "2026-09-21",       // 正式上课
  mapImage:   "assets/campus-map.jpg", // 校园地图，放同目录 assets 文件夹
  spots: {
    reportSpot: "待补充：一般在体育馆或主楼广场",
    dormSpot:   "待补充：按录取通知书的楼栋号"
  }
};

/* ② 材料清单：想加想删直接改这个数组 */
const DOCS = [
  { name: "录取通知书", note: "原件，别只带复印件" },
  { name: "身份证及复印件", note: "正反面各 4 份" },
  { name: "一寸 / 二寸证件照", note: "各 8 张，蓝白底都要" },
  { name: "党团组织关系材料", note: "团员证或介绍信" },
  { name: "学籍档案", note: "保持密封，不要自行拆开" },
  { name: "户口迁移证", note: "不迁户口则不需要" },
  { name: "银行卡", note: "学校指定银行，用于缴学费" },
  { name: "家庭经济情况证明", note: "申请资助、助学贷款用" },
  { name: "体检报告 / 疫苗记录", note: "按学校通知要求" },
  { name: "床上用品", note: "先确认宿舍床的尺寸" },
  { name: "插排 + 充电器", note: "宿舍插座永远不够用" },
  { name: "常用药", note: "感冒药、退烧药、创可贴" }
];

/* ③ 页面注册表：增删页面只改这里 */
const PAGES = [
  { id: "home",   label: "首页",     en: "00" },
  { id: "arrive", label: "报到流程", en: "01" },
  { id: "docs",   label: "材料清单", en: "02" },
  { id: "map",    label: "校园地图", en: "03" },
  { id: "life",   label: "生活指南", en: "04" },
  { id: "faq",    label: "常见问题", en: "05" }
];

/* ===================== 应用逻辑，一般不用动 ===================== */

/* --- 配置注入 --- */
document.querySelectorAll("[data-bind]").forEach(el => {
  const k = el.getAttribute("data-bind");
  if (CONFIG[k] != null) el.textContent = CONFIG[k];
});
document.getElementById("today").textContent =
  new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" });

/* --- 报到倒计时 --- */
(function () {
  const target = new Date(CONFIG.reportDate + "T00:00:00");
  const diff = Math.ceil((target - new Date()) / 86400000);
  const el = document.getElementById("days");
  if (isNaN(diff)) { el.textContent = "--"; return; }
  el.textContent = diff > 0 ? diff : diff === 0 ? "今天" : "已开始";
  if (diff <= 0) el.nextElementSibling.textContent = "已完成报到";
})();

/* --- 生成导航 --- */
(function () {
  const snav = document.getElementById("snav");
  const mnav = document.getElementById("mnav");
  PAGES.forEach((p, i) => {
    const a = document.createElement("a");
    a.href = "#/" + p.id;
    a.dataset.page = p.id;
    a.innerHTML = '<span>' + p.en + '</span>' + p.label;
    snav.appendChild(a);

    const m = document.createElement("a");
    m.href = "#/" + p.id;
    m.dataset.page = p.id;
    m.textContent = p.label;
    mnav.appendChild(m);
  });
})();

/* --- 生成清单 --- */
(function () {
  const box = document.getElementById("doclist");
  const KEY = "freshman-docs-v2";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { saved = {}; }

  DOCS.forEach((d, i) => {
    const el = document.createElement("div");
    el.className = "item" + (saved[i] ? " on" : "");
    el.innerHTML = '<span class="box"></span><span><span class="name">' +
      d.name + '</span><span class="note">' + d.note + '</span></span>';
    el.addEventListener("click", () => {
      el.classList.toggle("on");
      saved[i] = el.classList.contains("on");
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
      updateProgress();
    });
    box.appendChild(el);
  });

  function updateProgress() {
    const done = document.querySelectorAll("#doclist .item.on").length;
    const total = DOCS.length;
    document.getElementById("barfill").style.width = (done / total * 100) + "%";
    document.getElementById("count").textContent = done + " / " + total;
  }
  window.__updateProgress = updateProgress;
  updateProgress();
})();

/* --- 地图图片按存在与否自动切换 --- */
(function () {
  const frame = document.getElementById("mapFrame");
  const img = new Image();
  img.onload = () => {
    frame.innerHTML = "";
    img.alt = "校园地图";
    frame.appendChild(img);
  };
  img.onerror = () => {}; // 找不到就保留占位提示
  img.src = CONFIG.mapImage;
})();

/* --- 路由 --- */
function render() {
  let id = (location.hash.replace(/^#\/?/, "") || "home").split("?")[0];
  if (!PAGES.some(p => p.id === id)) id = "home";

  document.querySelectorAll(".page").forEach(s => s.classList.remove("on"));
  const page = document.getElementById("p-" + id);
  if (page) page.classList.add("on");

  document.querySelectorAll("[data-page]").forEach(a => {
    a.classList.toggle("on", a.dataset.page === id);
  });

  // 上/下一页
  const idx = PAGES.findIndex(p => p.id === id);
  const prev = PAGES[(idx - 1 + PAGES.length) % PAGES.length];
  const next = PAGES[(idx + 1) % PAGES.length];
  document.getElementById("pager").innerHTML =
    '<a href="#/' + prev.id + '">← ' + prev.label + '</a>' +
    '<a href="#/' + next.id + '">' + next.label + ' →</a>';

  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}
window.addEventListener("hashchange", render);
render();

/* --- FAQ 折叠 --- */
document.querySelectorAll(".q > button").forEach(btn => {
  btn.addEventListener("click", () => {
    const q = btn.parentElement;
    const a = q.querySelector(".a");
    const open = q.classList.contains("open");
    document.querySelectorAll(".q").forEach(x => {
      x.classList.remove("open");
      x.querySelector(".a").style.maxHeight = null;
    });
    if (!open) {
      q.classList.add("open");
      a.style.maxHeight = a.scrollHeight + "px";
    }
  });
});