// One script for every page. Each part only runs if that part is on the page.

// ===== Menu: frosted once you scroll (home page) =====
const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll);
onScroll();

// ===== Mobile menu =====
const navToggle = document.getElementById("navToggle");
function setMenu(open) {
  nav.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", open);
  document.body.style.overflow = open ? "hidden" : "";
}
navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
// Close the menu if the window gets wide again, or on Escape
window.addEventListener("resize", () => { if (window.innerWidth > 760 && nav.classList.contains("open")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) setMenu(false); });

// ===== Fade photos and session cards in as you scroll =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); }
  });
}, { threshold: 0.1 });
document.querySelectorAll(".g-item, .session").forEach((el) => observer.observe(el));

// ===== Gallery page: filters + lightbox =====
const gallery = document.getElementById("gallery");
const lightbox = document.getElementById("lightbox");

if (gallery) {
  const filters = document.querySelectorAll("[data-filter]");
  const items = [...gallery.querySelectorAll(".g-item")];
  // Only photos that exist (empty screenshot spots are skipped)
  const shown = () => items.filter((i) => !i.classList.contains("hide") && i.querySelector("img"));

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Tapping the section that's already open goes back to "View all"
      const f = btn.classList.contains("active") && btn.dataset.filter !== "all" ? "all" : btn.dataset.filter;
      filters.forEach((b) => b.classList.toggle("active", b.dataset.filter === f));
      gallery.classList.toggle("has-pick", f !== "all");
      gallery.classList.toggle("filtered", f !== "all");
      items.forEach((item) => {
        item.classList.toggle("hide", f !== "all" && item.dataset.cat !== f);
        item.classList.add("visible");
      });
    });
  });

  if (lightbox) {
    const lbImg = document.getElementById("lbImg");
    const lbCount = document.getElementById("lbCount");
    const EASE = "cubic-bezier(.22,.8,.24,1)";
    let current = 0;
    let sliding = false;

    function setPhoto(i) {
      const list = shown();
      current = (i + list.length) % list.length;
      const img = list[current].querySelector("img");
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCount.textContent = `${current + 1} / ${list.length}`;
    }

    // Current photo glides out one way, next one glides in from the other side
    async function slide(dir) {
      if (sliding || shown().length < 2) return;
      sliding = true;
      const dist = Math.min(window.innerWidth * 0.25, 220);
      await lbImg.animate(
        [{ transform: "translateX(0)", opacity: 1 }, { transform: `translateX(${-dir * dist}px)`, opacity: 0 }],
        { duration: 260, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" }
      ).finished;
      setPhoto(current + dir);
      try { await lbImg.decode(); } catch (e) {}
      await lbImg.animate(
        [{ transform: `translateX(${dir * dist}px)`, opacity: 0 }, { transform: "translateX(0)", opacity: 1 }],
        { duration: 480, easing: EASE, fill: "forwards" }
      ).finished;
      sliding = false;
    }

    function openLightbox(item) {
      setPhoto(shown().indexOf(item));
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      lbImg.animate(
        [{ transform: "scale(.94)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }],
        { duration: 450, easing: EASE, fill: "forwards" }
      );
      document.body.style.overflow = "hidden";
      document.body.classList.add("lb-open");
    }
    function closeLightbox() {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      document.body.classList.remove("lb-open");
    }

    items.forEach((item) => item.addEventListener("click", () => { if (item.querySelector("img")) openLightbox(item); }));
    document.getElementById("lbClose").addEventListener("click", closeLightbox);
    document.getElementById("lbPrev").addEventListener("click", (e) => { e.stopPropagation(); slide(-1); });
    document.getElementById("lbNext").addEventListener("click", (e) => { e.stopPropagation(); slide(1); });
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("lb-stage")) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") slide(1);
      if (e.key === "ArrowLeft") slide(-1);
    });

    // Swipe left/right on phones
    let touchX = null;
    lightbox.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) slide(dx < 0 ? 1 : -1);
      touchX = null;
    });
  }
}

// ===== Contact pop-up (works on every page) =====
// The pop-up is built here, so its text only lives in one place. Edit it below.
// Your email and LinkedIn are in here.
const contactModal = document.createElement("div");
contactModal.className = "book-modal";
contactModal.id = "contactModal";
contactModal.setAttribute("aria-hidden", "true");
contactModal.setAttribute("role", "dialog");
contactModal.setAttribute("aria-labelledby", "contactTitle");
contactModal.innerHTML = `
  <div class="book-panel">
    <button class="book-close" id="contactClose" aria-label="Close">×</button>
    <p class="label">Let's work together</p>
    <h2 id="contactTitle">Say <em>hello</em></h2>
    <p class="book-soon">Open to internships, projects and collaborations ♡</p>
    <div class="book-actions">
      <a href="mailto:asensojulia@gmail.com" class="pill-btn">Email me</a>
      <a href="https://www.linkedin.com/in/juanita-asenso-031828303/" target="_blank" rel="noopener" class="link-arrow">LinkedIn <span>→</span></a>
    </div>
  </div>`;
document.body.appendChild(contactModal);

function openContact() {
  setMenu(false);
  contactModal.classList.add("open");
  contactModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeContact() {
  contactModal.classList.remove("open");
  contactModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (location.hash === "#contact") history.replaceState(null, "", location.pathname + location.search);
}
document.querySelectorAll('a[href="#contact"]').forEach((a) =>
  a.addEventListener("click", (e) => { e.preventDefault(); openContact(); })
);
document.getElementById("contactClose").addEventListener("click", closeContact);
contactModal.addEventListener("click", (e) => { if (e.target === contactModal) closeContact(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && contactModal.classList.contains("open")) closeContact(); });
if (location.hash === "#contact") openContact();

// ===== Back-to-top button =====
const floatNav = document.getElementById("floatNav");
if (floatNav) {
  const update = () => floatNav.classList.toggle("show", window.scrollY > 400);
  window.addEventListener("scroll", update);
  update();
  document.getElementById("toTop").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ===== Footer year =====
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();