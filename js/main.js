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
