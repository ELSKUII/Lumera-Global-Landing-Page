const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const navLinks = document.querySelectorAll(".main-nav a");
const revealItems = document.querySelectorAll(".reveal");
const hero = document.querySelector(".hero");

const aboutWindow = document.querySelector(".about-slider-window");
const aboutPrev = document.querySelector(".about-nav.prev");
const aboutNext = document.querySelector(".about-nav.next");
const aboutPhoto = document.querySelector(".about-photo");
const firstAboutCard = document.querySelector(".about-track .highlight-card");
const desktopAboutLayout = window.matchMedia("(min-width: 981px)");

const reasonItems = document.querySelectorAll(".reason-item");
const reasonImage = document.getElementById("reason-image");
const reasonCaption = document.getElementById("reason-caption");

const showcaseTabs = document.querySelectorAll(".showcase-tab");
const showcaseCards = document.querySelectorAll(".showcase-card");
const showcaseGrid = document.querySelector(".showcase-grid");

const newsletterForm = document.querySelector(".newsletter-form");
const newsletterFeedback = document.querySelector(".newsletter-feedback");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const showcaseMotionEnabled = true;

const handleHeaderState = () => {
  if (!header) {
    return;
  }

  header.classList.toggle("is-scrolled", window.scrollY > 16);
};

handleHeaderState();
window.addEventListener("scroll", handleHeaderState, { passive: true });

if (menuToggle && header) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    header.classList.toggle("menu-open", !expanded);
    document.body.classList.toggle("menu-open", !expanded);
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (!menuToggle || !header || !nav) {
      return;
    }

    menuToggle.setAttribute("aria-expanded", "false");
    header.classList.remove("menu-open");
    document.body.classList.remove("menu-open");
  });
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
      rootMargin: "0px 0px -28px 0px"
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("in-view"));
}

const slideAbout = (direction) => {
  if (!aboutWindow) {
    return;
  }

  const card = aboutWindow.querySelector(".highlight-card");
  if (!card) {
    return;
  }

  const style = window.getComputedStyle(aboutWindow.querySelector(".about-track"));
  const gap = Number.parseFloat(style.columnGap || style.gap || "0");
  const distance = (card.getBoundingClientRect().width + gap) * direction;

  aboutWindow.scrollBy({
    left: distance,
    behavior: "smooth"
  });
};

if (aboutPrev) {
  aboutPrev.addEventListener("click", () => slideAbout(-1));
}

if (aboutNext) {
  aboutNext.addEventListener("click", () => slideAbout(1));
}

const syncAboutPhotoHeight = () => {
  if (!aboutPhoto || !firstAboutCard) {
    return;
  }

  if (!desktopAboutLayout.matches) {
    aboutPhoto.style.removeProperty("height");
    return;
  }

  aboutPhoto.style.removeProperty("height");

  const photoRect = aboutPhoto.getBoundingClientRect();
  const cardRect = firstAboutCard.getBoundingClientRect();
  const targetHeight = Math.round(cardRect.bottom - photoRect.top);
  const clampedHeight = Math.max(420, Math.min(980, targetHeight));

  aboutPhoto.style.height = `${clampedHeight}px`;
};

if (aboutPhoto && firstAboutCard) {
  const runAboutPhotoSync = () => {
    window.requestAnimationFrame(syncAboutPhotoHeight);
  };

  runAboutPhotoSync();
  window.addEventListener("load", runAboutPhotoSync);
  window.addEventListener("resize", runAboutPhotoSync, { passive: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(runAboutPhotoSync);
  }
}

const activateReason = (item) => {
  reasonItems.forEach((node) => node.classList.remove("active"));
  item.classList.add("active");

  if (!reasonImage || !reasonCaption) {
    return;
  }

  const nextImage = item.dataset.image || "";
  const nextAlt = item.dataset.alt || "Lumera Global value illustration";
  const nextCaption = item.dataset.caption || "Lumera Global";

  reasonImage.src = nextImage;
  reasonImage.alt = nextAlt;
  reasonCaption.textContent = nextCaption;
};

reasonItems.forEach((item) => {
  item.addEventListener("click", () => activateReason(item));
});

const showcaseTransitionState = {
  currentFilter: null,
  runId: 0,
  timers: []
};

const clearShowcaseTimers = () => {
  showcaseTransitionState.timers.forEach((timerId) => {
    window.clearTimeout(timerId);
  });
  showcaseTransitionState.timers = [];
};

const setShowcaseTabState = (activeTab) => {
  showcaseTabs.forEach((tab) => {
    const isActive = tab === activeTab;
    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
    tab.setAttribute("tabindex", isActive ? "0" : "-1");
    tab.setAttribute("role", "tab");
  });
};

const applyShowcaseFilterInstant = (selected) => {
  if (!selected) {
    return;
  }

  const cardsInOrder = Array.from(showcaseCards);

  cardsInOrder.forEach((card) => {
    const category = card.dataset.category || "";
    const show = category.includes(selected);

    card.style.setProperty("--card-delay", "0ms");
    card.classList.remove("is-outgoing", "is-prep", "is-incoming", "is-visible");

    if (!show) {
      card.classList.add("is-hidden");
      return;
    }

    card.classList.remove("is-hidden");
    card.classList.add("is-visible");
  });

  showcaseTransitionState.currentFilter = selected;

  if (showcaseGrid) {
    showcaseGrid.classList.remove("is-filtering");
  }
};

const animateShowcaseFilter = (selected) => {
  if (!selected) {
    return;
  }

  if (!showcaseMotionEnabled) {
    applyShowcaseFilterInstant(selected);
    return;
  }

  clearShowcaseTimers();
  showcaseTransitionState.runId += 1;
  const runId = showcaseTransitionState.runId;
  showcaseTransitionState.currentFilter = selected;

  const cardsInOrder = Array.from(showcaseCards);
  const nextVisibleCards = cardsInOrder.filter((card) => {
    const category = card.dataset.category || "";
    return category.includes(selected);
  });

  if (showcaseGrid) {
    showcaseGrid.classList.remove("is-filtering");
    void showcaseGrid.offsetWidth;
    showcaseGrid.classList.add("is-filtering");
  }

  const currentVisibleCards = cardsInOrder.filter((card) => !card.classList.contains("is-hidden"));
  currentVisibleCards.forEach((card) => {
    card.style.setProperty("--card-delay", "0ms");
    card.classList.remove("is-prep", "is-incoming", "is-visible");
    card.classList.add("is-outgoing");
  });

  const outPhaseDuration = currentVisibleCards.length > 0 ? 220 : 0;
  const phaseTwoTimer = window.setTimeout(() => {
    if (runId !== showcaseTransitionState.runId) {
      return;
    }

    cardsInOrder.forEach((card) => {
      const category = card.dataset.category || "";
      const show = category.includes(selected);

      card.classList.remove("is-outgoing", "is-prep", "is-incoming", "is-visible");

      if (!show) {
        card.style.setProperty("--card-delay", "0ms");
        card.classList.add("is-hidden");
        return;
      }

      const showOrder = nextVisibleCards.indexOf(card);
      const delayMs = showOrder > -1 ? showOrder * 85 : 0;
      card.style.setProperty("--card-delay", `${delayMs}ms`);
      card.classList.remove("is-hidden");
      card.classList.add("is-prep");
    });

    window.requestAnimationFrame(() => {
      if (runId !== showcaseTransitionState.runId) {
        return;
      }

      window.requestAnimationFrame(() => {
        if (runId !== showcaseTransitionState.runId) {
          return;
        }

        nextVisibleCards.forEach((card) => {
          card.classList.remove("is-prep");
          card.classList.add("is-incoming", "is-visible");
        });
      });
    });
  }, outPhaseDuration);

  const unlockTimer = window.setTimeout(() => {
    if (runId !== showcaseTransitionState.runId) {
      return;
    }

    if (showcaseGrid) {
      showcaseGrid.classList.remove("is-filtering");
    }
  }, outPhaseDuration + 560);

  const cleanupTimer = window.setTimeout(() => {
    if (runId !== showcaseTransitionState.runId) {
      return;
    }

    cardsInOrder.forEach((card) => {
      card.classList.remove("is-outgoing", "is-prep", "is-incoming");
    });

    showcaseTransitionState.timers = [];
  }, outPhaseDuration + 1120);

  showcaseTransitionState.timers.push(phaseTwoTimer, unlockTimer, cleanupTimer);
};

if (showcaseTabs.length > 0 && showcaseCards.length > 0) {
  const initialTab = Array.from(showcaseTabs).find((tab) => tab.classList.contains("active")) || showcaseTabs[0];
  if (initialTab) {
    setShowcaseTabState(initialTab);
    applyShowcaseFilterInstant(initialTab.dataset.filter || "");
  }

  showcaseTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selected = tab.dataset.filter || "";
      if (!selected || selected === showcaseTransitionState.currentFilter) {
        return;
      }

      setShowcaseTabState(tab);
      animateShowcaseFilter(selected);
    });
  });
}

if (newsletterForm && newsletterFeedback) {
  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();

    newsletterFeedback.textContent = "Terima kasih, email kamu sudah terdaftar untuk update Lumera Global.";
    newsletterFeedback.classList.add("visible");
    newsletterForm.reset();
  });
}

if (hero && !prefersReducedMotion) {
  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 16;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 12;

    hero.style.setProperty("--hero-x", `${x}px`);
    hero.style.setProperty("--hero-y", `${y}px`);
  });

  hero.addEventListener("pointerleave", () => {
    hero.style.setProperty("--hero-x", "0px");
    hero.style.setProperty("--hero-y", "0px");
  });
}

const yearNode = document.getElementById("year");
if (yearNode) {
  yearNode.textContent = String(new Date().getFullYear());
}
