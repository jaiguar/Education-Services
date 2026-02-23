// Fixed nav shadow on scroll + year
const header = document.getElementById("siteHeader");
const yearEl = document.getElementById("year");
yearEl.textContent = new Date().getFullYear();

function onScroll() {
  if (window.scrollY > 8) header.classList.add("scrolled");
  else header.classList.remove("scrolled");
}
window.addEventListener("scroll", onScroll);
onScroll();

// Mobile menu
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  // Close menu on link click (mobile)
  navLinks.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      if (navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
      }
    });
  });
}

// Back to top
const backTop = document.getElementById("backTop");
if (backTop) {
  backTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Search (filters course cards)
const searchForm = document.querySelector(".search");
const searchInput = document.getElementById("searchInput");
const coursesGrid = document.getElementById("coursesGrid");

if (searchForm && searchInput && coursesGrid) {
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    searchInput.blur();
  });

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    const cards = coursesGrid.querySelectorAll(".course-card");

    cards.forEach((card) => {
      const title = (card.getAttribute("data-title") || "").toLowerCase();
      const text = (card.innerText || "").toLowerCase();
      const match = title.includes(q) || text.includes(q);
      card.style.display = match ? "" : "none";
    });
  });
}

// Reveal on scroll
const revealEls = Array.from(document.querySelectorAll(".reveal"));
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("visible");
  });
}, { threshold: 0.15 });

revealEls.forEach(el => io.observe(el));

// Carousel logic (accessible)
const track = document.getElementById("carouselTrack");
const viewport = document.querySelector(".carousel-viewport");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const dots = Array.from(document.querySelectorAll(".carousel-dots .dot"));

let index = 0;

function cardWidth() {
  const card = track?.querySelector(".prep-card");
  if (!card) return 320;
  const styles = getComputedStyle(track);
  const gap = parseFloat(styles.gap || "14");
  return card.getBoundingClientRect().width + gap;
}

function maxIndex() {
  const total = track?.querySelectorAll(".prep-card")?.length || 0;
  return Math.max(0, total - 1);
}

function updateCarousel(newIndex, smooth = true) {
  if (!track) return;
  index = Math.max(0, Math.min(maxIndex(), newIndex));

  const x = -index * cardWidth();
  track.style.transition = smooth ? "transform .45s cubic-bezier(.2,.8,.2,1)" : "none";
  track.style.transform = `translateX(${x}px)`;

  dots.forEach((d, i) => d.classList.toggle("active", i === index));
}

prevBtn?.addEventListener("click", () => updateCarousel(index - 1));
nextBtn?.addEventListener("click", () => updateCarousel(index + 1));

// Keyboard navigation
viewport?.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    updateCarousel(index - 1);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    updateCarousel(index + 1);
  }
});

// Drag/swipe support (mouse + touch)
let isDown = false;
let startX = 0;
let startTransformX = 0;

function getTranslateX() {
  const t = track?.style.transform || "translateX(0px)";
  const match = t.match(/translateX\(([-0-9.]+)px\)/);
  return match ? parseFloat(match[1]) : 0;
}

function pointerDown(clientX) {
  if (!track) return;
  isDown = true;
  startX = clientX;
  startTransformX = getTranslateX();
  track.style.transition = "none";
}

function pointerMove(clientX) {
  if (!isDown || !track) return;
  const dx = clientX - startX;
  track.style.transform = `translateX(${startTransformX + dx}px)`;
}

function pointerUp(clientX) {
  if (!isDown || !track) return;
  isDown = false;

  const dx = clientX - startX;
  const threshold = 50;

  if (dx > threshold) updateCarousel(index - 1);
  else if (dx < -threshold) updateCarousel(index + 1);
  else updateCarousel(index);
}

viewport?.addEventListener("mousedown", (e) => pointerDown(e.clientX));
window.addEventListener("mousemove", (e) => pointerMove(e.clientX));
window.addEventListener("mouseup", (e) => pointerUp(e.clientX));

viewport?.addEventListener("touchstart", (e) => pointerDown(e.touches[0].clientX), { passive: true });
viewport?.addEventListener("touchmove", (e) => pointerMove(e.touches[0].clientX), { passive: true });
viewport?.addEventListener("touchend", (e) => pointerUp((e.changedTouches?.[0]?.clientX) ?? startX));

// Recalc on resize
window.addEventListener("resize", () => updateCarousel(index, false));
updateCarousel(0, false);