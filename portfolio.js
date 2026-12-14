const categories = ["All Categories", "Digital Illustration", "2D Animation", "Character Design", "Graphic Design"];
const discStage = document.querySelector(".portfolio-disc-stage");
const discControl = document.querySelector(".portfolio-disc-control");
const categoryBar = document.querySelector(".portfolio-category-bar");
const categoryName = categoryBar.querySelector(".portfolio-category-name");
const categoryButtons = Array.from(categoryBar.querySelectorAll("[data-category-step]"), (button) => ({
  button,
  step: Number(button.dataset.categoryStep),
  label: button.querySelector(".portfolio-category-neighbor"),
}));
const categoryLabels = [categoryButtons[0].label, categoryName, categoryButtons[1].label];
const discMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let currentDisc = discStage.querySelector("img");
let currentCategory = 0;
let requestedCategory = currentCategory;
let requestNumber = 0;
let transition;
let discDrag;
let discWasDragged = false;
let categoryPreview;
const loadedDiscs = new Map([[currentCategory, Promise.resolve(currentDisc.cloneNode())]]);

function adjacentCategory(category, step) {
  return (category + step + categories.length) % categories.length;
}

function showCategory(category) {
  categoryName.textContent = categories[category];
  categoryButtons.forEach(({ button, step, label }) => {
    const neighbor = categories[adjacentCategory(category, step)];
    label.textContent = neighbor;
    button.setAttribute("aria-label", `${step < 0 ? "Previous" : "Next"} category: ${neighbor}`);
  });
}

function clearCategoryPreview() {
  if (!categoryPreview) return;
  window.gsap.killTweensOf(categoryPreview);
  categoryPreview.track.remove();
  categoryBar.classList.remove("is-dragging-categories");
  categoryPreview = undefined;
}

function renderCategoryPreview(preview) {
  preview.labels.forEach((label, index) => {
    const position = index - preview.progress;
    const left = Math.max(0, Math.min(3, Math.floor(position)));
    const fraction = position - left;
    const start = preview.centers[left];
    const end = preview.centers[left + 1];
    const emphasis = Math.max(0, 1 - Math.abs(position - 2));
    const x = start + (end - start) * fraction;
    const scale = preview.sideScale + (1 - preview.sideScale) * emphasis;
    label.style.transform = `translate3d(${x}px, -50%, 0) translateX(-50%) scale(${scale})`;
    label.style.opacity = Math.max(0, Math.min(1, 2 - Math.abs(position - 2))) * (0.62 + 0.38 * emphasis);
    label.classList.toggle("is-centered", emphasis >= 0.75);
  });
}

function previewCategoryDrag(rotation) {
  if (!categoryPreview) {
    const gsap = window.gsap;
    gsap.killTweensOf(categoryLabels);
    gsap.set(categoryLabels, { clearProps: "transform,opacity" });
    const bar = categoryBar.getBoundingClientRect();
    const labelBounds = categoryLabels.map((label) => label.getBoundingClientRect());
    const centerBounds = labelBounds[1];
    const centerSize = parseFloat(getComputedStyle(categoryName).fontSize);
    const sideScale = parseFloat(getComputedStyle(categoryLabels[0]).fontSize) / centerSize;
    const centers = labelBounds.map(({ left, width }) => left + width / 2 - bar.left);
    const track = document.createElement("div");
    track.className = "portfolio-category-preview";
    track.setAttribute("aria-hidden", "true");
    track.style.setProperty("--category-center-y", `${(centerBounds.top + centerBounds.height / 2 - bar.top) / bar.height * 100}%`);
    track.style.fontSize = `${centerSize}px`;
    const labelWidth = Math.min(centerBounds.width, labelBounds[0].width / sideScale, labelBounds[2].width / sideScale);
    const labels = [-2, -1, 0, 1, 2].map((offset) => {
      const label = document.createElement("span");
      label.textContent = categories[adjacentCategory(currentCategory, offset)];
      label.style.width = `${labelWidth}px`;
      track.append(label);
      return label;
    });
    categoryPreview = {
      track,
      labels,
      centers: [-bar.width * 0.12, ...centers, bar.width * 1.12],
      sideScale,
      progress: 0,
    };
    categoryBar.append(track);
    categoryBar.classList.add("is-dragging-categories");
  }
  categoryPreview.progress = Math.max(-0.9, Math.min(0.9, rotation / 44));
  renderCategoryPreview(categoryPreview);
}

function settleCategoryPreview(progress, duration) {
  if (!categoryPreview) return;
  const preview = categoryPreview;
  window.gsap.to(preview, {
    progress,
    duration,
    ease: "power3.out",
    overwrite: true,
    onUpdate: () => renderCategoryPreview(preview),
    onComplete: clearCategoryPreview,
  });
}

function loadDisc(category) {
  if (!loadedDiscs.has(category)) {
    const image = new Image();
    image.alt = "";
    image.decoding = "async";
    image.src = `assets/images/portfolio-disc-${category + 1}.webp`;
    loadedDiscs.set(category, image.decode().then(() => image).catch((error) => {
      loadedDiscs.delete(category);
      throw error;
    }));
  }
  return loadedDiscs.get(category);
}

function settleDisc() {
  if (!window.gsap || discMotion.matches) return;
  window.gsap.to(currentDisc, { rotation: 0, duration: 0.3, ease: "power2.out", clearProps: "transform" });
  settleCategoryPreview(0, 0.3);
}

async function changeCategory(step, releaseSpeed) {
  if (discDrag) return;
  if (releaseSpeed === undefined) clearCategoryPreview();
  const category = adjacentCategory(requestedCategory, step);
  requestedCategory = category;
  const request = ++requestNumber;
  if (category === currentCategory) {
    settleDisc();
    return;
  }

  let image;
  try {
    image = await loadDisc(category);
  } catch {
    if (request === requestNumber) {
      requestedCategory = currentCategory;
      settleDisc();
    }
    return;
  }
  if (request !== requestNumber) return;

  transition?.progress(1);
  const outgoing = currentDisc;
  currentDisc = image.cloneNode();
  currentCategory = category;
  showCategory(category);
  if (!categoryPreview) animateNavLabels(categoryLabels, step);
  discStage.append(currentDisc);

  const swapGallery = () => {
    renderGallery(category);
    galleryScroll.scrollTop = 0;
  };

  if (window.gsap && !discMotion.matches) {
    const gsap = window.gsap;
    const angle = releaseSpeed === undefined ? 60 : Math.min(115, 32 + releaseSpeed * 95);
    const duration = releaseSpeed === undefined ? 0.55 : 0.44 + angle / 370;
    const swapTime = duration * 0.45;
    settleCategoryPreview(step, duration);
    gsap.killTweensOf(outgoing, "rotation");
    transition = window.gsap.timeline({
      defaults: { duration, ease: releaseSpeed === undefined ? "power2.inOut" : "power3.out" },
      onComplete: () => outgoing.remove(),
    })
      .to(outgoing, { rotation: `+=${step * angle}` }, 0)
      .to(outgoing, { opacity: 0, duration: duration * 0.65 }, 0)
      .fromTo(currentDisc, { rotation: -step * angle }, {
        rotation: 0,
        clearProps: "transform",
      }, 0)
      .fromTo(currentDisc, { opacity: 0 }, { opacity: 1, duration: duration * 0.65, clearProps: "opacity" }, 0)
      .to(galleryGrid, { x: -step * 16, opacity: 0, duration: swapTime }, 0)
      .call(swapGallery, [], swapTime)
      .fromTo(galleryGrid, { x: step * 16, opacity: 0 }, {
        x: 0,
        opacity: 1,
        duration: duration - swapTime,
        immediateRender: false,
        clearProps: "transform,opacity",
      }, swapTime);
  } else {
    swapGallery();
    outgoing.remove();
  }
}

categoryButtons.forEach(({ button, step }) => {
  button.disabled = false;
  button.addEventListener("click", () => changeCategory(step));
});

categoryBar.parentElement.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  changeCategory(event.key === "ArrowLeft" ? -1 : 1);
});

function pointerAngle(event, centerX, centerY) {
  return Math.atan2(event.clientY - centerY, event.clientX - centerX) * 180 / Math.PI;
}

discControl.disabled = false;
discControl.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  requestNumber++;
  requestedCategory = currentCategory;
  discWasDragged = false;
  transition?.progress(1);
  clearCategoryPreview();
  const gsap = window.gsap;
  gsap?.killTweensOf(currentDisc, "rotation");
  const { left, top, width, height } = discStage.getBoundingClientRect();
  const centerX = left + width / 2;
  const centerY = top + height / 2;
  discDrag = {
    pointerId: event.pointerId,
    centerX,
    centerY,
    lastAngle: pointerAngle(event, centerX, centerY),
    lastMotionAt: event.timeStamp,
    rotation: 0,
    speed: 0,
    initialRotation: Number(gsap?.getProperty(currentDisc, "rotation") ?? 0),
  };
  discControl.setPointerCapture(event.pointerId);
});

function rotateDiscWithPointer(event) {
  if (event.pointerId !== discDrag?.pointerId) return;
  const angle = pointerAngle(event, discDrag.centerX, discDrag.centerY);
  // Unwrap the angle so crossing the half-turn continues in the same direction.
  const delta = (angle - discDrag.lastAngle + 540) % 360 - 180;
  if (Math.abs(delta) < 0.1) return;
  discDrag.rotation += delta;
  discDrag.lastAngle = angle;
  discDrag.speed = delta / Math.max(8, event.timeStamp - discDrag.lastMotionAt);
  discDrag.lastMotionAt = event.timeStamp;
  if (window.gsap && !discMotion.matches) {
    window.gsap.set(currentDisc, { rotation: discDrag.initialRotation + discDrag.rotation });
    previewCategoryDrag(discDrag.rotation);
  }
}

discControl.addEventListener("pointermove", rotateDiscWithPointer);

discControl.addEventListener("pointerup", (event) => {
  if (event.pointerId !== discDrag?.pointerId) return;
  rotateDiscWithPointer(event);
  const { rotation, speed, lastMotionAt } = discDrag;
  discDrag = undefined;
  const releaseSpeed = event.timeStamp - lastMotionAt < 90 ? speed : 0;
  const projectedRotation = rotation + Math.max(-22, Math.min(22, releaseSpeed * 45));
  discWasDragged = Math.abs(rotation) >= 4;
  if (discWasDragged && Math.abs(projectedRotation) >= 14) {
    changeCategory(Math.sign(projectedRotation), Math.abs(releaseSpeed));
  } else {
    settleDisc();
  }
});

discControl.addEventListener("lostpointercapture", (event) => {
  if (event.pointerId !== discDrag?.pointerId) return;
  discDrag = undefined;
  discWasDragged = true;
  settleDisc();
});

discControl.addEventListener("click", (event) => {
  if (!discWasDragged || event.detail === 0) changeCategory(1);
});

discMotion.addEventListener("change", (event) => {
  if (!event.matches) return;
  transition?.progress(1);
  clearCategoryPreview();
  window.gsap?.killTweensOf(currentDisc, "rotation");
  window.gsap?.set(currentDisc, { clearProps: "transform" });
  if (discDrag) discDrag.initialRotation = -discDrag.rotation;
});

const galleryScroll = document.querySelector(".portfolio-gallery-scroll");
const galleryGrid = galleryScroll.querySelector(".portfolio-gallery-grid");
const galleryScrollbar = document.querySelector(".portfolio-gallery-scrollbar");
const galleryItems = [...galleryGrid.children];
const galleryMobile = window.matchMedia("(max-width: 767.98px)");
const inspector = document.querySelector(".artwork-inspector");
const inspectorStack = inspector.querySelector(".artwork-inspector-stack");
const inspectorWindow = document.querySelector("#artwork-inspector-window");
let inspectorAnimation;
const inspectProjects = {
  multiversal: { title: "Animated short: Multiversal Encounter", date: "2026-09-17" },
  outfit: { title: "Character outfit turnarounds", date: "2026-04-26" },
  kuro: { title: "Kuro Ginga character design", date: "2026-08-21" },
  sword: { title: "Sword character design", date: "2026-10-09" },
  mars: { title: "Mars Colonization process book", date: "2025-11-18" },
};
const inspectDateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});
const inspectShortDateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "2-digit",
  year: "2-digit",
  timeZone: "UTC",
});
const galleryTiles = new Map(galleryItems.map((item) => {
  const button = document.createElement("button");
  const title = item.alt || item.getAttribute("aria-label");
  button.type = "button";
  button.className = "artwork-inspect-trigger";
  button.setAttribute("aria-label", `Inspect ${title}`);
  button.setAttribute("aria-haspopup", "dialog");
  button.addEventListener("click", () => openArtworkInspector(item));

  if (item instanceof HTMLVideoElement) {
    const tile = document.createElement("div");
    tile.className = "artwork-video-tile";
    button.setAttribute("aria-label", `Play ${inspectProjects[item.dataset.inspectProject]?.title || title}`);
    item.controls = false;
    item.tabIndex = 0;

    tile.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") item.controls = true;
    });
    tile.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch" && !item.matches(":focus-visible") && document.fullscreenElement !== item) {
        item.controls = false;
      }
    });
    item.addEventListener("focus", () => { item.controls = true; });
    item.addEventListener("blur", () => {
      if (!tile.matches(":hover") && document.fullscreenElement !== item) item.controls = false;
    });
    item.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") item.controls = true;
    });

    tile.append(button, item);
    return [item, tile];
  }
  button.append(item);
  return [item, button];
}));

function openArtworkInspector(item) {
  if (inspector.open) return;
  inspectorAnimation?.revert();
  inspectorAnimation = undefined;
  const project = inspectProjects[item.dataset.inspectProject];
  const title = project?.title || item.alt || item.getAttribute("aria-label");
  const date = project?.date || item.dataset.inspectDate;
  galleryGrid.querySelectorAll("video").forEach((video) => video.pause());
  const artwork = inspectorWindow.content.firstElementChild.cloneNode(true);
  artwork.style.setProperty("--artwork-shadow", item.dataset.artworkShadow);
  const heading = artwork.querySelector("h2");
  if (item.dataset.inspectProject === "multiversal") {
    const prefix = document.createElement("span");
    prefix.className = "artwork-title-prefix";
    prefix.textContent = "Animated short: ";
    heading.append(prefix, "Multiversal Encounter");
  } else {
    heading.textContent = title;
  }
  heading.title = title;
  const dateField = artwork.querySelector("time");
  dateField.dateTime = date;
  const workDate = new Date(date);
  dateField.querySelector(".artwork-date-long").textContent = inspectDateFormat.format(workDate);
  dateField.querySelector(".artwork-date-short").textContent = inspectShortDateFormat.format(workDate);
  const media = item.cloneNode(true);
  if (media instanceof HTMLImageElement) media.loading = "eager";
  if (media instanceof HTMLVideoElement) media.controls = true;
  artwork.querySelector(".artwork-inspector-media").append(media);
  const windows = [artwork];

  const process = document.getElementById(item.dataset.inspectProcess);
  for (const sketch of process?.content.children ?? []) {
    const panel = document.createElement("figure");
    panel.className = "artwork-inspector-process";
    panel.tabIndex = -1;
    panel.setAttribute("aria-label", sketch.alt);
    const image = sketch.cloneNode(true);
    image.loading = "lazy";
    image.decoding = "async";
    panel.append(image);
    windows.push(panel);
  }

  windows.forEach((frame, index) => {
    const next = windows[index + 1];
    if (!next) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "artwork-inspector-next";
    button.setAttribute("aria-label", `Show ${next.getAttribute("aria-label")}`);
    button.addEventListener("click", () => {
      frame.querySelector("video")?.pause();
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: "start", behavior: discMotion.matches ? "instant" : "smooth" });
    });
    frame.append(button);
  });

  inspectorStack.replaceChildren(...windows);
  inspector.classList.toggle("has-next-view", windows.length > 1);
  inspector.showModal();
  inspector.scrollTop = 0;
  updateInspectorScroll();
  if (media instanceof HTMLVideoElement) {
    media.play().catch(() => {
      media.focus({ preventScroll: true });
    });
  }

  if (window.gsap && !discMotion.matches) {
    inspectorAnimation = window.gsap.timeline({
      defaults: { duration: 0.26, ease: "power2.out" },
      onReverseComplete: () => inspector.close(),
    })
      .fromTo(inspector, { "--inspector-backdrop-opacity": 0 }, { "--inspector-backdrop-opacity": 1 }, 0)
      .fromTo(inspectorStack, { opacity: 0, y: 12, scale: 0.985 }, { opacity: 1, y: 0, scale: 1 }, 0);
  }
}

function updateInspectorScroll() {
  if (!inspector.open) return;

  const bounds = inspector.getBoundingClientRect();
  const padding = getComputedStyle(inspector);
  const contentTop = bounds.top + parseFloat(padding.paddingTop);
  const contentBottom = bounds.top + inspector.clientHeight - parseFloat(padding.paddingBottom);
  const atEnd = inspector.scrollHeight - inspector.clientHeight - inspector.scrollTop <= 2;
  inspector.classList.toggle("has-bottom-fade", inspector.classList.contains("has-next-view") && !atEnd);

  inspectorStack.querySelectorAll(".artwork-inspector-process").forEach((panel) => {
    const { top, bottom } = panel.getBoundingClientRect();
    const isReached = top <= contentTop + 2 || (atEnd && inspector.scrollTop > 2 && bottom <= contentBottom + 2);
    panel.classList.toggle("is-reached", isReached);
  });
}

function closeArtworkInspector(event) {
  event.preventDefault();
  if (!inspectorAnimation || discMotion.matches || inspectorAnimation.time() === 0) {
    inspector.close();
    return;
  }
  inspectorAnimation.timeScale(1.25).reverse();
}

const inspectorResize = new ResizeObserver(updateInspectorScroll);
inspectorResize.observe(inspector);
inspectorResize.observe(inspectorStack);
inspector.addEventListener("scroll", updateInspectorScroll, { passive: true });
inspector.addEventListener("submit", closeArtworkInspector);
inspector.addEventListener("cancel", closeArtworkInspector);
inspector.addEventListener("click", (event) => {
  if (event.target === inspector) closeArtworkInspector(event);
});
inspector.addEventListener("close", () => {
  if (inspector.open) return;
  inspectorAnimation?.revert();
  inspectorAnimation = undefined;
  inspectorStack.querySelectorAll("video").forEach((video) => video.pause());
  inspectorStack.replaceChildren();
});

discMotion.addEventListener("change", (event) => {
  if (!event.matches || !inspectorAnimation) return;
  if (inspectorAnimation.reversed()) {
    inspector.close();
  } else {
    inspectorAnimation.progress(1);
  }
});

function appendGalleryColumns(items, count, getPreferredColumn) {
  const columns = Array.from({ length: count }, () => {
    const element = document.createElement("div");
    element.className = "portfolio-gallery-column";
    return { element, height: 0 };
  });
  galleryGrid.append(...columns.map(({ element }) => element));
  columns.forEach((column) => {
    column.width = column.element.getBoundingClientRect().width;
  });
  const gap = parseFloat(getComputedStyle(galleryGrid).rowGap);

  items.forEach((item, index) => {
    const preferred = columns[getPreferredColumn?.(item, index)];
    const column = preferred ?? columns.reduce((shortest, next) => next.height < shortest.height ? next : shortest);
    column.element.append(galleryTiles.get(item));
    column.height += column.width * Number(item.getAttribute("height")) / Number(item.getAttribute("width")) + gap;
  });
}

function renderGallery(category) {
  const items = galleryItems.filter((item) => {
    const visible = category === 0 || item.dataset.galleryCategory === categories[category];
    if (!visible && item instanceof HTMLVideoElement) item.pause();
    return visible;
  });
  galleryGrid.replaceChildren();

  if (!galleryMobile.matches) {
    appendGalleryColumns(items, 3, (item) => Number(item.dataset.galleryColumn) - 1);
    return;
  }

  const featured = items.filter((item) => item.dataset.galleryMobileOrder)
    .sort((first, next) => Number(first.dataset.galleryMobileOrder) - Number(next.dataset.galleryMobileOrder));
  if (featured.length) {
    appendGalleryColumns(featured.slice(0, 4), 2, (item, index) => index % 2);
    galleryGrid.append(...featured.slice(4).map((item) => galleryTiles.get(item)));
  }
  appendGalleryColumns(items.filter((item) => !item.dataset.galleryMobileOrder), 2);
}

function syncGalleryScrollbar() {
  galleryScrollbar.value = galleryScroll.scrollTop;
}

galleryScroll.classList.add("has-gallery-scrollbar");
renderGallery(currentCategory);
galleryMobile.addEventListener("change", () => renderGallery(currentCategory));
galleryScroll.addEventListener("scroll", syncGalleryScrollbar, { passive: true });
galleryScrollbar.addEventListener("input", () => {
  galleryScroll.scrollTop = galleryScrollbar.valueAsNumber;
});

const galleryResize = new ResizeObserver(() => {
  const scrollRange = Math.max(0, galleryScroll.scrollHeight - galleryScroll.clientHeight);
  galleryScrollbar.max = scrollRange;
  galleryScrollbar.disabled = scrollRange === 0;
  galleryScrollbar.hidden = scrollRange === 0 && !galleryMobile.matches;
  syncGalleryScrollbar();
});
galleryResize.observe(galleryScroll);
galleryResize.observe(galleryGrid);
