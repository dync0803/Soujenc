const serviceNames = {
  "digital-illustration": "Digital Illustration",
  "2d-animation": "2D Animation",
  "character-design": "Character Design",
  "graphic-design": "Graphic Design",
};

const serviceOffers = {
  "digital-illustration": {
    image: "illustration-examples",
    height: 1155,
    alt: "Three digital illustration examples, a shark encounter, a portrait holding a flame, and a horned character with a parasol.",
    prices: [["Headshots", "5~10"], ["Half Body", "15~20"], ["Full Body", "20~30"]],
  },
  "2d-animation": {
    image: "2d-animation-examples",
    height: 1142,
    alt: "Three frames from a 2D animation, showing a purple city, a character test, and the character in a finished scene.",
    prices: [["Simple Anim", "10~15"], ["Complex Anim", "20~30"], ["1+ Minutes", "40~50"]],
  },
  "character-design": {
    image: "character-design-examples",
    height: 1244,
    alt: "A Kuro character sheet, a rough character sketch, and a finished fantasy character design.",
    prices: [["Action Poses", "25~35"], ["Turnaround", "20~25"], ["Accessories", "5~10"]],
  },
  "graphic-design": {
    image: "graphic-design-examples",
    height: 1434,
    alt: "A website moodboard, a Peace and Justice poster, and a Mars Colonization 101 infographic.",
    prices: [["Photobash", "5~10"], ["Poster", "15~20"], ["Infographic", "20~30"]],
  },
};

const servicePage = document.querySelector(".services-page");
const serviceTickets = [...servicePage.querySelectorAll("[data-service]")];
const serviceButtons = [...servicePage.querySelectorAll("[data-show-service]")];
const serviceArrows = servicePage.querySelectorAll("[data-category-step]");
const serviceName = servicePage.querySelector(".portfolio-category-name");
const serviceOffer = servicePage.querySelector(".services-offer");
const serviceExamples = serviceOffer.querySelector(".services-example-art picture");
const desktopExamples = serviceExamples.querySelector("img");
const mobileExamples = serviceExamples.querySelector("source");
const servicePriceRows = serviceOffer.querySelectorAll(".services-prices dl > div");
let currentServiceIndex = 0;

function adjacentService(step) {
  return (currentServiceIndex + step + serviceTickets.length) % serviceTickets.length;
}

function showServiceOffer(slug) {
  if (serviceOffer.dataset.offerService === slug) return;

  const { image, height, alt, prices } = serviceOffers[slug];
  serviceOffer.dataset.offerService = slug;
  serviceOffer.setAttribute("aria-label", `${serviceNames[slug]} details`);
  desktopExamples.height = height;
  desktopExamples.alt = alt;
  mobileExamples.srcset = `assets/images/services-web/${image}-mobile.webp`;
  desktopExamples.src = `assets/images/services-web/${image}.webp`;

  servicePriceRows.forEach((row, index) => {
    const [label, amount] = prices[index];
    row.querySelector("dt").textContent = label;
    row.querySelector("dd").textContent = `$${amount}`;
  });
}

function showService(index, step = 0) {
  const ticket = serviceTickets[index];
  const slug = ticket.dataset.service;
  currentServiceIndex = index;

  if (ticket.dataset.src && !ticket.hasAttribute("src")) ticket.src = ticket.dataset.src;
  serviceTickets.forEach((item) => { item.hidden = item !== ticket; });
  showServiceOffer(slug);
  if (step && window.gsap && !reducedMotion.matches) {
    window.gsap.fromTo([ticket, serviceExamples], { x: step * 18, opacity: 0 }, {
      x: 0,
      opacity: 1,
      duration: 0.36,
      ease: "power2.out",
      overwrite: true,
      clearProps: "transform,opacity",
    });
  }
  serviceButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.showService === slug));
  });
  serviceName.textContent = serviceNames[slug];

  serviceArrows.forEach((button) => {
    const step = Number(button.dataset.categoryStep);
    const neighbor = serviceNames[serviceTickets[adjacentService(step)].dataset.service];
    button.querySelector(".portfolio-category-neighbor").textContent = neighbor;
    button.setAttribute("aria-label", `${step < 0 ? "Previous" : "Next"} service: ${neighbor}`);
  });
}

function showServiceFromHash() {
  const index = serviceTickets.findIndex((ticket) => ticket.dataset.service === location.hash.slice(1));
  const nextIndex = Math.max(0, index);
  if (nextIndex !== currentServiceIndex) {
    showService(nextIndex, Math.sign(nextIndex - currentServiceIndex));
  }
}

function selectService(index, step) {
  if (index === currentServiceIndex) return;
  location.hash = serviceTickets[index].dataset.service;
  showService(index, step);
  animateNavLabels(serviceName, step);
}

serviceButtons.forEach((button, index) => {
  button.addEventListener("click", () => selectService(index, Math.sign(index - currentServiceIndex)));
});
serviceArrows.forEach((button) => {
  button.disabled = false;
  button.addEventListener("click", () => {
    const step = Number(button.dataset.categoryStep);
    selectService(adjacentService(step), step);
  });
});

servicePage.querySelector(".services-pagination").hidden = false;
window.addEventListener("hashchange", showServiceFromHash);
showService(Math.max(0, serviceTickets.findIndex((ticket) => ticket.dataset.service === location.hash.slice(1))));
