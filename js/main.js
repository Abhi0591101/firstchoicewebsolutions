const menuToggle = document.getElementById("menu-toggle");
const nav = document.getElementById("site-nav");
const navClose = document.getElementById("nav-close");
const navOverlay = document.getElementById("nav-overlay");
const year = document.getElementById("year");
const form = document.getElementById("contact-form");
const formNote = document.getElementById("form-note");
const navLinks = [...document.querySelectorAll(".nav a")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if (year) {
  year.textContent = String(new Date().getFullYear());
}

const setMenuOpen = (open) => {
  if (!menuToggle || !nav) return;

  nav.classList.toggle("open", open);
  menuToggle.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.setAttribute("aria-hidden", window.innerWidth <= 980 && !open ? "true" : "false");

  if (navOverlay) {
    navOverlay.hidden = !open;
    navOverlay.classList.toggle("open", open);
  }
};

if (menuToggle && nav) {
  setMenuOpen(false);

  menuToggle.addEventListener("click", () => {
    setMenuOpen(!nav.classList.contains("open"));
  });

  navClose?.addEventListener("click", () => setMenuOpen(false));
  navOverlay?.addEventListener("click", () => setMenuOpen(false));

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuOpen(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) setMenuOpen(false);
  });
}

const setActiveLink = () => {
  const offset = window.scrollY + 120;
  let current = sections[0];

  sections.forEach((section) => {
    if (section.offsetTop <= offset) current = section;
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current.id}`);
  });
};

window.addEventListener("scroll", setActiveLink, { passive: true });
setActiveLink();

const processGrid = document.getElementById("process-steps");
const processSteps = processGrid ? [...processGrid.querySelectorAll(".process-step")] : [];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let processManual = false;

const setProcessActive = (index) => {
  processManual = true;
  processSteps.forEach((step, stepIndex) => {
    step.classList.toggle("is-active", stepIndex === index);
    step.classList.toggle("is-reached", stepIndex <= index);
  });

  const progress = processSteps.length <= 1 ? 1 : index / (processSteps.length - 1);
  processGrid.style.setProperty("--process-progress", String(progress));
};

const updateProcessProgress = () => {
  if (!processGrid || processManual) return;

  const rect = processGrid.getBoundingClientRect();
  const start = window.innerHeight * 0.82;
  const end = window.innerHeight * 0.28;
  const raw = (start - rect.top) / Math.max(start - end, 1);
  const progress = Math.min(1, Math.max(0, raw));

  processGrid.style.setProperty("--process-progress", String(progress));

  const reached = progress <= 0 ? -1 : Math.min(processSteps.length - 1, Math.floor(progress * processSteps.length));
  processSteps.forEach((step, index) => {
    step.classList.toggle("is-reached", index <= reached);
    step.classList.toggle("is-active", index === reached);
  });
};

if (processGrid && processSteps.length) {
  if (!reduceMotion) {
    processGrid.classList.add("animate-ready");
  }

  const processObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          processGrid.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.28 }
  );

  processObserver.observe(processGrid);

  processSteps.forEach((step, index) => {
    step.addEventListener("mouseenter", () => setProcessActive(index));
    step.addEventListener("focus", () => setProcessActive(index));
    step.addEventListener("click", () => setProcessActive(index));
  });

  processGrid.addEventListener("mouseleave", () => {
    if (!processGrid.contains(document.activeElement)) {
      processManual = false;
      updateProcessProgress();
    }
  });

  processGrid.addEventListener("focusout", (event) => {
    if (!processGrid.contains(event.relatedTarget)) {
      processManual = false;
      updateProcessProgress();
    }
  });

  window.addEventListener("scroll", updateProcessProgress, { passive: true });
  window.addEventListener("resize", updateProcessProgress);
  updateProcessProgress();
}

if (form) {
  const submitButton = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (formNote) {
      formNote.textContent = "Sending your enquiry...";
      formNote.classList.remove("success", "error");
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: new FormData(form),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to send enquiry.");
      }

      form.reset();
      if (formNote) {
        formNote.textContent = "Thank you. Your enquiry has been sent. We will contact you soon.";
        formNote.classList.add("success");
      }
    } catch (error) {
      if (formNote) {
        formNote.textContent = "Could not send the enquiry. Please call or WhatsApp +91 8433488313.";
        formNote.classList.add("error");
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send Enquiry";
      }
    }
  });
}
