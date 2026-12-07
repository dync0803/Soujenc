const menuButton = document.getElementById("menu-open");
const menuDialog = document.getElementById("site-menu");
const closeForm = menuDialog.querySelector('form[method="dialog"]');
const menuLinks = menuDialog.querySelectorAll(".menu-links a");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (window.gsap) {
  window.gsap.set(".footer-logo", { filter: "drop-shadow(0 0 14px rgb(245 238 236 / 0.45))" });
}

const menuAnimation = window.gsap ? window.gsap.timeline({ paused: true, onReverseComplete: () => menuDialog.close() }) : null;
if (menuAnimation) {
  menuAnimation
    .fromTo(menuDialog, { opacity: 0, "--menu-dim": 0 }, { opacity: 1, "--menu-dim": 0.53, duration: 0.35, ease: "power2.out" }, 0)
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
