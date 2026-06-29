const revealItems = document.querySelectorAll("[data-reveal]");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

revealItems.forEach((item) => revealObserver.observe(item));

function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3);
}

function easeInCubic(x) {
  return x * x * x;
}

function animateValue({ start = 0, end = 100, duration = 1000, delay = 0, ease = easeOutCubic, onUpdate, onEnd }) {
  const startTime = performance.now() + delay;

  function tick() {
    const elapsed = performance.now() - startTime;
    const t = Math.min(elapsed / duration, 1);
    onUpdate(start + (end - start) * ease(t));
    if (t < 1) {
      requestAnimationFrame(tick);
    } else if (onEnd) {
      onEnd();
    }
  }

  window.setTimeout(() => requestAnimationFrame(tick), delay);
}

function getCenterOfElement(element) {
  const { width, height } = element.getBoundingClientRect();
  return [width / 2, height / 2];
}

function getEdgeProximity(element, x, y) {
  const [centerX, centerY] = getCenterOfElement(element);
  const dx = x - centerX;
  const dy = y - centerY;
  const kx = dx === 0 ? Infinity : centerX / Math.abs(dx);
  const ky = dy === 0 ? Infinity : centerY / Math.abs(dy);
  return Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);
}

function getCursorAngle(element, x, y) {
  const [centerX, centerY] = getCenterOfElement(element);
  const dx = x - centerX;
  const dy = y - centerY;
  if (dx === 0 && dy === 0) return 0;
  let degrees = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
  if (degrees < 0) degrees += 360;
  return degrees;
}

document.querySelectorAll(".work-image-button").forEach((button, index) => {
  button.addEventListener("pointermove", (event) => {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const edge = getEdgeProximity(button, x, y);
    const angle = getCursorAngle(button, x, y);
    button.style.setProperty("--edge-proximity", (edge * 100).toFixed(3));
    button.style.setProperty("--cursor-angle", `${angle.toFixed(3)}deg`);
  });

  button.addEventListener("pointerleave", () => {
    button.style.setProperty("--edge-proximity", "0");
  });

  if (index < 2 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const angleStart = 110;
    const angleEnd = 465;
    button.classList.add("is-sweep-active");
    button.style.setProperty("--cursor-angle", `${angleStart}deg`);

    animateValue({ duration: 500, delay: 500 + index * 220, onUpdate: (value) => button.style.setProperty("--edge-proximity", value) });
    animateValue({
      ease: easeInCubic,
      duration: 1500,
      delay: 500 + index * 220,
      end: 50,
      onUpdate: (value) => {
        button.style.setProperty("--cursor-angle", `${(angleEnd - angleStart) * (value / 100) + angleStart}deg`);
      }
    });
    animateValue({
      ease: easeOutCubic,
      delay: 2000 + index * 220,
      duration: 2250,
      start: 50,
      end: 100,
      onUpdate: (value) => {
        button.style.setProperty("--cursor-angle", `${(angleEnd - angleStart) * (value / 100) + angleStart}deg`);
      }
    });
    animateValue({
      ease: easeInCubic,
      delay: 3000 + index * 220,
      duration: 1500,
      start: 100,
      end: 0,
      onUpdate: (value) => button.style.setProperty("--edge-proximity", value),
      onEnd: () => button.classList.remove("is-sweep-active")
    });
  }
});

const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox?.querySelector("img");
const lightboxTitle = lightbox?.querySelector("h2");
const lightboxMeta = lightbox?.querySelector("p");
const closeButton = lightbox?.querySelector(".lightbox-close");

document.querySelectorAll(".preview-image-button").forEach((button) => {
  const image = button.querySelector("img");
  const panel = button.closest("[data-title], [data-meta]");

  button.addEventListener("click", () => {
    if (!lightbox || !lightboxImage || !lightboxTitle || !lightboxMeta || !image) return;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightboxTitle.textContent = button.dataset.title || panel?.dataset.title || image.alt || "";
    lightboxMeta.textContent = button.dataset.meta || panel?.dataset.meta || "";
    lightbox.showModal();
  });
});

closeButton?.addEventListener("click", () => {
  lightbox?.close();
});

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.close();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox?.open) {
    lightbox.close();
  }
});
