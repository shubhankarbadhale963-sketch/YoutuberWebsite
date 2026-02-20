/* =========================================================
   Catagories.js (FINAL)
   - Loads projects.json [web:244][web:245]
   - Renders cards: ONLY project title
   - Filter chips + search (input + search event) [web:350]
   - Opens fullscreen viewer with smooth animations (WAAPI) [web:344]
   ========================================================= */

(function stopHashJump() {
  if (location.hash === "#projects") {
    try { history.replaceState(null, "", location.pathname + location.search); } catch {}
  }
})();

const grid = document.getElementById("projectGrid");
const chips = Array.from(document.querySelectorAll(".chip"));
const searchInput = document.getElementById("searchInput");

const viewer = document.getElementById("viewer");
const viewerClose = document.getElementById("viewerClose");

const vTitle = document.getElementById("vTitle");
const vIframe = document.getElementById("vIframe");
const vHeading = document.getElementById("vHeading");

const vIntro = document.getElementById("vintroduction");
const vApparatus = document.getElementById("vApparatus");
const vProcedure = document.getElementById("vProcedure");
const vCode = document.getElementById("vCode");
const vCircuit = document.getElementById("vCircuit");
const vEvaluation = document.getElementById("vEvaluation");
const vReferralLinks = document.getElementById("vReferralLinks");

const vCodeWrap = document.getElementById("vCodeWrap");
const vCircuitWrap = document.getElementById("vCircuitWrap");
const vReferralWrap = document.getElementById("vReferralWrap");

let PROJECTS = [];
let activeFilter = "all";
let activeQuery = "";

function safeStr(x){ return (x === undefined || x === null) ? "" : String(x); }
function normalize(s){ return safeStr(s).trim().toLowerCase(); }
function escapeHtml(str){
  return safeStr(str)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function setText(el, value, fallback="—"){
  if (!el) return;
  const s = safeStr(value).trim();
  el.textContent = s ? s : fallback;
}

function setPre(el, value, fallback="—"){
  if (!el) return;
  const s = safeStr(value);
  el.textContent = s.trim() ? s : fallback;
}

function joinList(value){
  if (Array.isArray(value)) return value.map(x => safeStr(x).trim()).filter(Boolean).join(", ");
  return safeStr(value).trim();
}

function joinSteps(value){
  if (Array.isArray(value)) return value.map(x => safeStr(x).trim()).filter(Boolean).join("\n");
  const raw = safeStr(value).trim();
  if (!raw) return "";
  if (raw.includes("|")) return raw.split("|").map(s => s.trim()).filter(Boolean).join("\n");
  return raw;
}

function renderReferralLinks(links){
  if (!vReferralLinks) return;
  
  if (!Array.isArray(links) || links.length === 0){
    vReferralLinks.innerHTML = '<p class="muted">No referral links available for this project.</p>';
    if (vReferralWrap) vReferralWrap.style.display = "none";
    return;
  }

  if (vReferralWrap) vReferralWrap.style.display = "";

  const html = links.map(link => {
    const name = escapeHtml(safeStr(link.name || link.title || "Product"));
    const url = escapeHtml(safeStr(link.url || link.link || "#"));
    const description = escapeHtml(safeStr(link.description || ""));
    
    return `
      <div class="referral-item">
        <a href="${url}" target="_blank" rel="noopener noreferrer" class="referral-link">
          <div class="referral-name">${name}</div>
          ${description ? `<div class="referral-desc">${description}</div>` : ''}
          <div class="referral-icon">↗</div>
        </a>
      </div>
    `;
  }).join("");

  vReferralLinks.innerHTML = html;
}

function matchesFilters(p){
  if (activeFilter === "all") return true;
  return normalize(p.category) === activeFilter;
}

function matchesSearch(p){
  if (!activeQuery) return true;
  return normalize(p.title).includes(activeQuery);
}

/* ----------- Effects (animations) ----------- */
function animateIn(el){
  if (!el || !el.animate) return;
  el.animate(
    [
      { opacity: 0, transform: "translateY(10px)" },
      { opacity: 1, transform: "translateY(0px)" }
    ],
    { duration: 220, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
  ); // WAAPI [web:344]
}

function animateViewerOpen(){
  if (!viewer || !viewer.animate) return;
  viewer.animate(
    [
      { opacity: 0, transform: "scale(0.985)" },
      { opacity: 1, transform: "scale(1)" }
    ],
    { duration: 220, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
  ); // WAAPI [web:344]
}

/* ----------- Card template (ONLY title) ----------- */
function cardTemplate(p){
  const id = escapeHtml(p.id);
  const cat = escapeHtml(p.category);
  const title = escapeHtml(p.title || "Untitled");
  const thumb = escapeHtml(p.thumb || "");

  return `
    <article class="yt-card" data-id="${id}" data-category="${cat}">
      <button class="yt-hit" type="button" aria-label="Open ${title}">
        <div class="yt-thumb" style="--img:url('${thumb}')"></div>

        <div class="yt-meta">
          <div class="yt-text">
            <div class="yt-title yt-title-only">${title}</div>
          </div>
        </div>
      </button>
    </article>
  `;
}

function renderGrid(){
  if (!grid) return;

  const visible = PROJECTS.filter(p => matchesFilters(p) && matchesSearch(p));

  if (!visible.length){
    grid.innerHTML = `<div class="muted" style="padding:12px 2px;">No projects found.</div>`;
    return;
  }

  grid.innerHTML = visible.map(cardTemplate).join("");

  // animate cards in
  requestAnimationFrame(() => {
    grid.querySelectorAll(".yt-card").forEach((card, i) => {
      // tiny stagger
      setTimeout(() => animateIn(card), i * 18);
    });
  });

  // attach click
  grid.querySelectorAll(".yt-card .yt-hit").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const card = e.currentTarget.closest(".yt-card");
      const id = card?.dataset?.id;
      if (id) openViewerById(id);
    });
  });
}

/* ----------- Viewer open/close ----------- */
function openViewerById(id){
  const p = PROJECTS.find(x => safeStr(x.id) === safeStr(id));
  if (!p) return;

  // Only project name
  setText(vTitle, p.title);
  setText(vHeading, p.title);

  // Video
  const video = safeStr(p.video).trim();
  vIframe.src = video ? video : "";

  // Details
  setText(vIntro, p.intro);
  setText(vApparatus, joinList(p.apparatus));
  setText(vProcedure, joinSteps(p.procedure));
  setText(vEvaluation, p.evaluation || p.notes || "");

  // Referral links
  renderReferralLinks(p.referralLinks || []);

  // Arduino-only
  const isArduino = normalize(p.category) === "arduino";
  if (vCodeWrap) vCodeWrap.style.display = isArduino ? "" : "none";
  if (vCircuitWrap) vCircuitWrap.style.display = isArduino ? "" : "none";

  if (isArduino){
    setPre(vCode, p.code);
    setText(vCircuit, p.circuit);
  } else {
    setPre(vCode, "");
    setText(vCircuit, "");
  }

  // Open fullscreen dialog
  if (viewer && typeof viewer.showModal === "function"){
    viewer.showModal();
    // Prevent body scroll to avoid double scrolling on mobile
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.width = "100%";
    animateViewerOpen();
  }

  // Keep URL (optional)
  try { history.replaceState(null, "", `#watch=${encodeURIComponent(p.id)}`); } catch {}
}

function closeViewer(){
  if (!viewer) return;

  if (typeof viewer.close === "function") viewer.close(); // [web:260]
  vIframe.src = "";
  // Restore body scroll
  document.body.style.overflow = "";
  document.body.style.position = "";
  document.body.style.width = "";

  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
}

viewerClose?.addEventListener("click", closeViewer);

// IMPORTANT: fullscreen viewer should NOT close on random clicks
// so we intentionally do NOT add any backdrop click close handler.

viewer?.addEventListener("close", () => {
  vIframe.src = "";
  // Restore body scroll
  document.body.style.overflow = "";
  document.body.style.position = "";
  document.body.style.width = "";
});

/* ----------- Filters + search ----------- */
chips.forEach(chip => {
  chip.addEventListener("click", () => {
    chips.forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    activeFilter = normalize(chip.dataset.filter || "all");
    renderGrid();
  });
});

// typing search
searchInput?.addEventListener("input", () => {
  activeQuery = normalize(searchInput.value);
  renderGrid();
});

// when user clicks the X clear button in search input (Chrome)
searchInput?.addEventListener("search", () => {
  activeQuery = normalize(searchInput.value);
  renderGrid();
}); // search event [web:350]

/* ----------- Load JSON ----------- */
async function loadProjects(){
  const res = await fetch("projects.json", { cache: "no-store" }); // [web:244]
  if (!res.ok) throw new Error(`projects.json HTTP ${res.status}`);

  const data = await res.json(); // [web:245]
  if (!Array.isArray(data)) throw new Error("projects.json must be an array");

  PROJECTS = data.map(p => ({
    id: safeStr(p.id),
    category: normalize(p.category) || "misc",
    title: safeStr(p.title),
    thumb: safeStr(p.thumb),
    video: safeStr(p.video),

    intro: safeStr(p.introduction),
    apparatus: p.apparatus,
    procedure: p.procedure,

    code: safeStr(p.code),
    circuit: safeStr(p.circuit),

    evaluation: safeStr(p.evaluation || p.notes),
    referralLinks: Array.isArray(p.referralLinks) ? p.referralLinks : []
  }));

  renderGrid();

  // Check for category filter in URL parameter
  const urlParams = new URLSearchParams(window.location.search);
  const categoryParam = urlParams.get('category');
  if (categoryParam) {
    const category = normalize(categoryParam);
    // Find and activate the matching chip
    const matchingChip = chips.find(c => normalize(c.dataset.filter) === category);
    if (matchingChip) {
      chips.forEach(c => c.classList.remove("active"));
      matchingChip.classList.add("active");
      activeFilter = category;
      renderGrid();
    }
  }

  // Open direct link
  const m = location.hash.match(/watch=([^&]+)/);
  if (m && m[1]) {
    const id = decodeURIComponent(m[1]);
    if (PROJECTS.some(p => p.id === id)) openViewerById(id);
  }
}

loadProjects().catch(err => {
  console.error(err);
  if (grid) {
    grid.innerHTML = `
      <div class="muted" style="padding:12px 2px;">
        Failed to load projects.json. Use Live Server and keep projects.json in same folder.
      </div>
    `;
  }
});
