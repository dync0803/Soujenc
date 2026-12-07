# AGENTS.md — Soujenc Portfolio Website

## Project Overview
Personal portfolio website for **Soujenc** (illustrator, 2D animator, graphic & character designer). Built with semantic HTML5, Bootstrap 5.3.3 grid utilities, custom CSS (`site.css`), and GSAP 3.13.0 for entrance and menu animations.

### Key Architecture & Conventions
- **File Structure:**
  - `index.html` — Main homepage.
  - `site.css` — Global stylesheet (located at root alongside `index.html`; assets live in `assets/images/` and `assets/fonts/`).
  - Planned subpages linked in navigation: `about.html`, `services.html`, `portfolio.html`, `contact.html`, `commission.html`.
- **Responsive Scaling Strategy:**
  - Because `about-services-bg.png` uses `background-size: 100% auto` (scaling strictly with viewport width), desktop layout coordinates (`>= 992px`) inside `.about-services-wrap` use pure `vw` units rather than `px` or capped `clamp()` values so text and overlapping elements stay locked to the background artwork across screen sizes.
  - Desktop rules are written directly in the main CSS blocks, with mobile overrides (`<= 991.98px` and `<= 767.98px`) isolated at the bottom of each section for easier manual tuning.
- **Brand Tokens (`:root`):**
  - `--paper: #f5eeec`
  - `--ink: #090a0e`
  - `--pink: #fc2554`
  - Display Font: `"Extenda 30 Deca"` (`assets/fonts/Extenda 30 Deca.ttf`)
  - Body Font: `"DM Sans"` (Google Fonts)

---

## What Is Done
1. **Top Header & Fullscreen Navigation Drawer (`<header class="site-header">`):**
   - Gradient bar with halftone dot overlay (`nav-dots.png`), brand logo (`nav-logo.png`), and responsive hamburger button.
   - Accessible `<dialog class="menu-overlay">` with splash background (`menu-splash.png`), staggered GSAP open/reverse-close animations, and `prefers-reduced-motion` support.
2. **Hero Banner (`<section class="hero">`):**
   - Aspect-ratio locked (`1440 / 511`) container with `hero-background.png`, outlined `SOUJENC` display title, `hero-line.png` accent, and `hero-character.png` foreground artwork with GSAP entrance animations.
3. **Section Quick-Navigation Bar (`.section-nav-wrap`):**
   - Positioned between the hero banner and `.about-services-wrap` at `90%` width to align with the hero line.
   - Custom background plate (`section-nav.png`) with proportional `vw` typography and dot separators on desktop, collapsing into a rounded `--ink` pill container on mobile (`<= 767.98px`).
   - Isolated vertical spacing controls (`margin-top` and `margin-bottom` on `.section-nav-wrap`, `padding-bottom` on `.section-nav-inner`).
4. **Shared `About & Services` Wrapper & `About Me` Section (`#about`):**
   - Shared background container (`.about-services-wrap` with `about-services-bg.png` and `min-height: 115vw`).
   - **Left Column (`.about-window-stack`):** Overlapping retro OS window frames (`about-window-back.png` and `about-window-front.png`) with embedded social links (`icon-x.png`, `icon-behance.png`, `icon-discord.png`, `icon-email.png`).
   - **Right Column (`.about-content`):** Independent `vw`-based positioning and sizing for `.about-title` (`ABOUT ME`), `.about-line` (`hero-line2.png`), `.about-bio` paragraph, and `.about-cta` (`View More`) pill button.

---

## Current Issues & Fine-Tuning Notes
1. **Manual `vw` Calibration on `#about`:**
   - `.about-title` is currently set to `font-size: 13vw` and `.about-content` is set to `margin-top: 40.9vw`. Verify on target desktop viewports that `.about-line` (`hero-line2.png`) aligns cleanly with the star graphic on the right edge of `about-services-bg.png`, and adjust `margin-top` / `transform: translateX()` on `.about-content` or `.about-title` if needed.
2. **Angled Edge Visual Balance Around `.section-nav`:**
   - The top edge of `about-services-bg.png` slopes downward from right to left. `.section-nav-wrap` currently uses `margin-top: 6vw` and `margin-bottom: 1vw`; tweak `margin-bottom` if the gap above the sloped pink edge needs further visual balancing.
3. **Placeholder Links & Assets:**
   - Social links in `#about` currently point to generic domains (`https://x.com`, `https://www.behance.net`, `https://discord.com`, `mailto:soujenc@example.com`) and need Soujenc's actual profile URLs/email.
   - Check if `hero-line2.png` in `#about` should be swapped to `hero-line3.png` depending on final exported assets.

---

## What Is Not Done (Next Steps)
1. **Homepage Sections (Remaining inside & below `.about-services-wrap`):**
   - `#services` — Services showcase section (shares the lower half of `.about-services-wrap` / `about-services-bg.png`).
   - `#portfolio` — Featured works / portfolio preview section.
   - `#contact` — Contact section / quick inquiry callout.
   - `#commission` — Commission status, pricing/info preview, and CTA.
   - **Site Footer (`<footer>`):** Global footer with copyright, quick links, and social icons.
2. **Secondary HTML Pages:**
   - Build out `about.html`, `services.html`, `portfolio.html`, `contact.html`, and `commission.html` using the established header, menu dialog, and brand design system.
3. **Polish & QA:**
   - Cross-browser and multi-resolution testing (1280px, 1440px, 1920px, tablet, and mobile breakpoints).
   - Add scroll-triggered GSAP animations for `#about` and subsequent homepage sections.