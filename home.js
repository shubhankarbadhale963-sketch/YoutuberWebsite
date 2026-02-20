// ===== Elements =====
const themeToggle = document.getElementById("themeToggle");
const navToggle = document.getElementById("navToggle");
const nav = document.getElementById("siteNav");
const statsBox = document.querySelector(".stats");

// ===== Theme (saved) =====
function applyTheme(mode) {
  if (mode === "light") {
    document.body.classList.add("light");
    themeToggle.textContent = "☀︎";
    localStorage.setItem("theme", "light"); // [web:144]
  } else {
    document.body.classList.remove("light");
    themeToggle.textContent = "⏾";
    localStorage.setItem("theme", "dark"); // [web:144]
  }
}

// Load saved theme [web:145][web:146]
applyTheme(localStorage.getItem("theme") === "light" ? "light" : "dark");

// Smooth wave transition if supported [web:112]
function toggleThemeWithWave(e) {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  const run = () => applyTheme(next);

  if (!document.startViewTransition) {
    run();
    return;
  }

  const x = e?.clientX ?? innerWidth - 40;
  const y = e?.clientY ?? 40;

  const t = document.startViewTransition(() => run()); // [web:112]
  t.ready.then(() => {
    const endRadius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y)
    );

    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
      {
        duration: 520,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        pseudoElement: "::view-transition-new(root)"
      }
    );
  });
}

themeToggle.addEventListener("click", toggleThemeWithWave);

// ===== Mobile Nav =====
navToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close nav after clicking a link (mobile)
nav.querySelectorAll("a").forEach(a => {
  a.addEventListener("click", () => {
    if (nav.classList.contains("open")) {
      nav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
});

// ===== Manual stats from HTML data-* =====
// dataset reads data-* attributes as strings [web:149]
function formatCompact(v) {
  if (v === undefined || v === null) return "—";
  const s = String(v).trim();
  if (!s) return "—";

  // If you already wrote 139K / 74.2M, show as is
  if (/[kKmMbB]$/.test(s)) return s.toUpperCase();

  // Otherwise format numbers like 74214888 -> 74.2M
  const num = Number(s);
  if (!Number.isFinite(num)) return s;

  return Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(num);
}

function renderManualStats() {
  if (!statsBox) return;

  const subs = statsBox.dataset.subs;
  const videos = statsBox.dataset.videos;
  const views = statsBox.dataset.views;
  const joined = statsBox.dataset.joined;
  const country = statsBox.dataset.country;

  const elSubs = document.getElementById("statSubs");
  const elVideos = document.getElementById("statVideos");
  const elViews = document.getElementById("statViews");
  const meta = document.getElementById("channelMeta");

  if (elSubs) elSubs.textContent = formatCompact(subs);
  if (elVideos) elVideos.textContent = formatCompact(videos);
  if (elViews) elViews.textContent = formatCompact(views);

  if (meta) meta.textContent = `Joined ${joined || "—"} • ${country || "—"}`;
}

renderManualStats();
