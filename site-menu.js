const menuButton = document.getElementById("menu-open");
const menuDialog = document.getElementById("site-menu");
const closeForm = menuDialog.querySelector('form[method="dialog"]');
const menuLinks = menuDialog.querySelectorAll(".menu-links a");
const menuBars = menuButton.querySelectorAll("span");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function animateNavLabels(labels, step) {
  if (!window.gsap || reducedMotion.matches) return;

  window.gsap.fromTo(labels, { x: step * 10, opacity: 0.25 }, {
    x: 0,
    opacity: 1,
    duration: 0.25,
    ease: "power2.out",
    overwrite: true,
    clearProps: "transform,opacity",
  });
}

if (window.gsap) {
  const animatedNav = document.querySelector(".portfolio-category-bar, .section-nav");
  if (animatedNav) {
    const navMotion = window.gsap.matchMedia();
    const motionAllowed = "(prefers-reduced-motion: no-preference)";
    const query = animatedNav.matches(".section-nav")
      ? `(max-width: 767.98px) and ${motionAllowed}`
      : motionAllowed;

    navMotion.add(query, () => {
      const entrance = window.gsap.fromTo(animatedNav, { y: 8, opacity: 0.55 }, {
        y: 0,
        opacity: 1,
        duration: 0.45,
        ease: "power2.out",
        clearProps: "transform,opacity",
        immediateRender: false,
        paused: true,
      });
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        entrance.play();
        observer.disconnect();
      });
      observer.observe(animatedNav);
      return () => observer.disconnect();
    });
  }

  const hamburgerMotion = window.gsap.matchMedia();
  hamburgerMotion.add("(prefers-reduced-motion: no-preference)", () => {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const hover = window.gsap.timeline({ paused: true, defaults: { duration: 0.24, ease: "power2.out" } })
      .to(menuBars[0], { x: -3 }, 0)
      .to(menuBars[1], { scaleX: 0.72 }, 0)
      .to(menuBars[2], { x: 3 }, 0);

    menuButton.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") hover.play();
    }, options);
    menuButton.addEventListener("pointerleave", () => hover.reverse(), options);
    menuButton.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") hover.timeScale(2).play();
    }, options);
    const releaseTouch = (event) => {
      if (event.pointerType === "touch") hover.timeScale(1).reverse();
    };
    menuButton.addEventListener("pointerup", releaseTouch, options);
    menuButton.addEventListener("pointercancel", releaseTouch, options);
    menuButton.addEventListener("focus", () => {
      if (menuButton.matches(":focus-visible")) hover.play();
    }, options);
    menuButton.addEventListener("blur", () => hover.reverse(), options);

    return () => listeners.abort();
  });

  const contactIntro = document.querySelector(".contact-intro");
  const successPanel = document.querySelector(".commission-success-panel");
  const heroTitle = document.querySelector(".hero-title, .about-page-hero h1, .contact-intro h1, .portfolio-hero-title, .services-hero h1, .commission-title, .commission-success-panel h1");
  const heroArtwork = document.querySelector(".hero-character, .about-page-name, .contact-intro-character, .services-tickets, .commission-status, .commission-success-tick");
  const heroBackground = document.querySelector(".hero-background, .about-page-hero img, .commission-success-art img");
  const heroLine = document.querySelector(".hero-line, .contact-intro-divider, .portfolio-hero-divider, .commission-title-divider, .commission-success-divider");
  const signature = document.querySelector(".about-name-signature");

  if (heroTitle) {
    const heroMotion = window.gsap.matchMedia();
    heroMotion.add("(prefers-reduced-motion: no-preference)", () => {
      const tablet = window.matchMedia("(min-width: 768px) and (max-width: 1024px)").matches;
      const entrance = window.gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      entrance.from(heroTitle, { xPercent: tablet ? 0 : -8, opacity: 0, duration: 0.65 }, 0);

      if (heroLine) {
        entrance.fromTo(heroLine, { clipPath: "inset(0 100% 0 0)" }, {
          clipPath: "inset(0 0% 0 0)",
          duration: 0.6,
          clearProps: "clipPath",
        }, 0.15);
      }

      if (heroArtwork) {
        entrance.from(heroArtwork, { xPercent: 6, yPercent: 5, opacity: 0, duration: 0.75 }, 0.12);
      }

      if (heroTitle.closest(".about-page-hero")) {
        entrance.timeScale(0.7);
      }

      if (contactIntro) {
        entrance.from(contactIntro.querySelectorAll(".contact-intro-question, .contact-intro p, .contact-intro-message"), {
          y: 8,
          opacity: 0,
          duration: 0.35,
          stagger: 0.08,
        }, 0.24);
        entrance.from(contactIntro.querySelector(".contact-intro-window"), {
          y: 16,
          opacity: 0,
          duration: 0.55,
        }, 0.3);
      }

      if (successPanel) {
        entrance.from(heroBackground, { opacity: 0.45, duration: 0.65 }, 0);
        entrance.from(successPanel.querySelectorAll("p, .commission-success-home"), {
          opacity: 0,
          duration: 0.4,
          stagger: 0.1,
        }, 0.3);
      }

      if (signature) {
        const strokes = Array.from(signature.querySelectorAll("mask path"), (path) => ({
          path,
          length: path.getTotalLength(),
          width: Number(path.getAttribute("stroke-width")),
        }));
        const fullSignature = signature.querySelector("mask rect");
        const totalDistance = strokes.reduce((total, { length, width }) => total + length + width, 0);
        let strokeStart = 0.42;

        strokes.forEach(({ path, length, width }) => {
          // Keep both rounded ends of the dash outside the path until the stroke starts.
          const duration = 1.14 * (length + width) / totalDistance;
          entrance.fromTo(path, {
            strokeDasharray: `${length} ${length + 2 * width}`,
            strokeDashoffset: length + width,
          }, {
            strokeDashoffset: 0,
            duration,
            ease: "none",
          }, strokeStart);
          strokeStart += duration;
        });
        entrance.fromTo(fullSignature, { opacity: 0 }, {
          opacity: 1,
          duration: 0.15,
          immediateRender: true,
        }, strokeStart);
      }

      const titleImage = heroTitle.querySelector("img");
      const subpageHero = heroTitle.closest(".contact-intro, .portfolio-hero, .commission-intro, .commission-success-panel");
      const images = new Set([heroBackground, heroArtwork, heroLine, titleImage, ...(subpageHero?.querySelectorAll("img") ?? [])]);
      const ready = Array.from(images, (image) => image?.decode?.());
      if (!titleImage) {
        ready.push(document.fonts?.load('400 1em "Extenda 30 Deca"', heroTitle.textContent.trim().toUpperCase()));
      }
      if (subpageHero) {
        ready.push(document.fonts?.load('400 1em "DM Sans"'), document.fonts?.load('700 1em "DM Sans"'));
      }

      let active = true;
      Promise.allSettled(ready).then(() => {
        if (!active) return;
        requestAnimationFrame(() => {
          if (active) entrance.play();
        });
      });

      return () => { active = false; };
    });
  }

  const buttons = document.querySelectorAll(
    ".about-cta, .portfolio-cta, .contact-action, .services-portfolio-link, .services-commission-link, .commission-submit, .commission-choice-options label, .commission-file-button, .commission-success-home"
  );
  const buttonFace = (button) => button.matches("label") ? button.lastElementChild : button;
  const buttonHasFocus = (button) => button.matches(":focus-visible, :has(:focus-visible)");
  const buttonMotion = window.gsap.matchMedia();
  buttonMotion.add("(prefers-reduced-motion: no-preference)", () => {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    buttons.forEach((button) => {
      const lift = window.gsap.quickTo(buttonFace(button), "y", { duration: 0.22, ease: "power2.out" });
      let hovered = false;
      let pressed = false;
      const update = () => lift(pressed ? 2 : hovered || buttonHasFocus(button) ? -3 : 0);

      button.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch") return;
        hovered = true;
        update();
      }, options);
      button.addEventListener("pointerleave", () => {
        hovered = false;
        update();
      }, options);
      button.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "touch") return;
        pressed = true;
        update();
      }, options);
      const releasePress = () => {
        pressed = false;
        update();
      };
      button.addEventListener("pointerup", releasePress, options);
      button.addEventListener("pointercancel", releasePress, options);
      button.addEventListener("focusin", update, options);
      button.addEventListener("focusout", () => lift(pressed ? 2 : hovered ? -3 : 0), options);
    });

    return () => listeners.abort();
  });

  buttonMotion.add("(max-width: 767.98px) and (prefers-reduced-motion: no-preference)", () => {
    const listeners = new AbortController();
    const pulses = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        pulses.get(target).restart();
        observer.unobserve(target);
      });
    });

    buttons.forEach((button) => {
      const face = buttonFace(button);
      const restingShadow = getComputedStyle(face).boxShadow;
      const glow = button.matches(".portfolio-cta") ? "rgba(9, 10, 14, 0.55)" : "rgba(245, 238, 236, 0.8)";
      const pulse = window.gsap.timeline({ paused: true })
        .to(face, { boxShadow: `0 0 18px ${glow}`, duration: 0.25, ease: "power2.out" })
        .to(face, { boxShadow: restingShadow, duration: 0.65, ease: "sine.out" });
      pulses.set(button, pulse);
      observer.observe(button);
      const options = { signal: listeners.signal };
      button.addEventListener("pointerdown", () => pulse.restart(), options);
      button.addEventListener("focusin", () => {
        if (buttonHasFocus(button)) pulse.restart();
      }, options);
    });

    return () => {
      observer.disconnect();
      listeners.abort();
    };
  });
}

const menuAnimation = window.gsap ? window.gsap.timeline({ paused: true, onReverseComplete: () => menuDialog.close() }) : null;
if (menuAnimation) {
  const closeButton = closeForm.querySelector(".menu-close");
  const bars = Array.from(menuBars, (bar) => document.createElement(bar.localName));
  bars.forEach((bar) => bar.setAttribute("aria-hidden", "true"));
  closeButton.replaceChildren(...bars);
  closeButton.classList.add("menu-close-animated");

  menuAnimation
    .fromTo(menuDialog, { opacity: 0, "--menu-dim": 0 }, { opacity: 1, "--menu-dim": 0.53, duration: 0.35, ease: "power2.out" }, 0)
    .to(bars[0], { y: 0, rotation: 45, duration: 0.25, ease: "power2.inOut" }, 0)
    .to(bars[1], { scaleX: 0, opacity: 0, duration: 0.16 }, 0)
    .to(bars[2], { y: 0, rotation: -45, duration: 0.25, ease: "power2.inOut" }, 0)
    .fromTo(menuLinks, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.24, stagger: 0.045, ease: "power2.out" }, 0.08);
}

menuButton.addEventListener("click", (event) => {
  menuDialog.toggleAttribute("data-pointer-open", event.detail > 0);
  menuDialog.showModal();
  if (!menuAnimation) return;
  if (reducedMotion.matches) { menuAnimation.pause().progress(1); } else { menuAnimation.timeScale(1).restart(); }
});

menuDialog.addEventListener("keydown", () => {
  menuDialog.removeAttribute("data-pointer-open");
});

function closeMenu(event) {
  event.preventDefault();
  if (!menuAnimation || reducedMotion.matches || menuAnimation.time() === 0) {
    menuAnimation?.pause();
    menuDialog.close();
    return;
  }
  menuAnimation.timeScale(1).reverse();
}

closeForm.addEventListener("submit", closeMenu);
menuDialog.addEventListener("cancel", closeMenu);
