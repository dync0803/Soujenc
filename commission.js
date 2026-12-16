const commissionForm = document.getElementById("commission-request");
const referenceFiles = document.getElementById("commission-files");
const fileList = document.getElementById("commission-file-list");
const attachmentStatus = document.getElementById("commission-attachment-status");
const availabilitySign = document.querySelector(".commission-status");
const availabilityStates = ["available", "flexible", "occupied"];
const configuredAvailability = availabilitySign.dataset.availability;
const availability = configuredAvailability === "random"
  ? availabilityStates[Math.floor(Math.random() * availabilityStates.length)]
  : configuredAvailability;

if (availability === "flexible" || availability === "occupied") {
  const label = availability === "flexible" ? "Flexible" : "Occupied (busy)";
  availabilitySign.alt = `Current commission availability: ${label}`;
  availabilitySign.src = `assets/images/hero-web/commission-${availability}.webp`;
}

function renderReferenceFiles() {
  referenceFiles.setCustomValidity("");
  fileList.replaceChildren();

  Array.from(referenceFiles.files).forEach((file, index) => {
    const row = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = file.name;
    name.title = file.name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${file.name}`);
    remove.addEventListener("click", () => {
      const remaining = new DataTransfer();
      Array.from(referenceFiles.files).forEach((entry, entryIndex) => {
        if (entryIndex !== index) remaining.items.add(entry);
      });
      referenceFiles.files = remaining.files;
      renderReferenceFiles();

      const nextIndex = Math.min(index, referenceFiles.files.length - 1);
      const nextButton = fileList.children[nextIndex]?.querySelector("button");
      (nextButton ?? referenceFiles).focus();
      attachmentStatus.textContent = `Removed ${file.name}.`;
    });
    row.append(name, remove);
    fileList.append(row);
  });
}

referenceFiles.addEventListener("change", () => {
  renderReferenceFiles();
  const count = referenceFiles.files.length;
  attachmentStatus.textContent = `${count} reference ${count === 1 ? "file" : "files"} selected.`;
});
renderReferenceFiles();

function setupDeadlinePicker() {
  const picker = document.querySelector(".commission-date-picker");
  const toggle = document.getElementById("commission-deadline");
  const toggleText = document.getElementById("commission-deadline-text");
  const value = document.getElementById("commission-deadline-value");
  const calendar = document.getElementById("commission-calendar");
  const monthTitle = document.getElementById("commission-calendar-month");
  const days = document.getElementById("commission-calendar-days");
  const formatMonth = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });
  const formatDay = new Intl.DateTimeFormat("en", { dateStyle: "long" });
  const arrowSteps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  let selectedDate = value.value ? new Date(`${value.value}T00:00:00`) : null;
  let focusedDate;

  function updateDeadline() {
    toggleText.textContent = selectedDate ? formatDay.format(selectedDate) : "Deadline?";
    toggle.classList.toggle("has-date", Boolean(selectedDate));
  }

  function renderCalendar() {
    const year = focusedDate.getFullYear();
    const month = focusedDate.getMonth();
    const today = new Date().toDateString();
    const selected = selectedDate?.toDateString();
    const heading = formatMonth.format(focusedDate);
    if (monthTitle.textContent !== heading) monthTitle.textContent = heading;
    days.replaceChildren();

    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateString = date.toDateString();
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.day = day;
      button.textContent = day;
      button.tabIndex = day === focusedDate.getDate() ? 0 : -1;
      button.setAttribute("aria-label", formatDay.format(date));
      button.setAttribute("aria-pressed", dateString === selected);
      if (dateString === today) button.setAttribute("aria-current", "date");
      if (day === 1) button.style.gridColumnStart = firstWeekday + 1;
      days.append(button);
    }
  }

  function closeCalendar(restoreFocus) {
    calendar.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }

  function chooseDate(date) {
    selectedDate = date;
    value.value = date ? [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((part) => String(part).padStart(2, "0")).join("-") : "";
    updateDeadline();
    closeCalendar(true);
  }

  toggle.addEventListener("click", () => {
    if (!calendar.hidden) {
      closeCalendar(false);
      return;
    }
    focusedDate = selectedDate ?? new Date();
    renderCalendar();
    calendar.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    days.querySelector('[tabindex="0"]').focus({ preventScroll: true });
    calendar.scrollIntoView({ block: "nearest" });
  });

  calendar.querySelectorAll("[data-month-step]").forEach((button) => {
    button.addEventListener("click", () => {
      focusedDate = new Date(focusedDate.getFullYear(), focusedDate.getMonth() + Number(button.dataset.monthStep), 1);
      renderCalendar();
    });
  });
  calendar.querySelector("[data-calendar-clear]").addEventListener("click", () => chooseDate(null));
  calendar.querySelector("[data-calendar-today]").addEventListener("click", () => chooseDate(new Date()));

  days.addEventListener("click", (event) => {
    const button = event.target.closest("[data-day]");
    if (button) chooseDate(new Date(focusedDate.getFullYear(), focusedDate.getMonth(), Number(button.dataset.day)));
  });
  days.addEventListener("keydown", (event) => {
    const step = arrowSteps[event.key];
    if (!step) return;
    event.preventDefault();
    focusedDate = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), Number(event.target.dataset.day) + step);
    renderCalendar();
    days.querySelector('[tabindex="0"]').focus();
  });
  picker.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !calendar.hidden) {
      event.preventDefault();
      closeCalendar(true);
    }
  });
  picker.addEventListener("focusout", ({ relatedTarget }) => {
    if (relatedTarget && !picker.contains(relatedTarget)) closeCalendar(false);
  });
  document.addEventListener("click", (event) => {
    if (!calendar.hidden && !picker.contains(event.target)) closeCalendar(false);
  });
  updateDeadline();
}

setupDeadlinePicker();

const successUrl = document.getElementById("commission-success-url");
const formUrl = document.getElementById("commission-form-url");
const isServedPage = location.protocol === "https:" || location.protocol === "http:";
if (isServedPage) {
  successUrl.value = new URL("commission-success.html", location.href).href;
  successUrl.disabled = false;
  formUrl.value = new URL("commission.html", location.href).href;
  formUrl.disabled = false;
}

commissionForm.addEventListener("submit", (event) => {
  if (!isServedPage) {
    event.preventDefault();
    document.getElementById("commission-submit-error").hidden = false;
    return;
  }

  for (const input of commissionForm.querySelectorAll("[required]")) {
    const message = input.value.trim() ? "" : "Please fill in this field.";
    input.setCustomValidity(message);
  }

  const attachmentBytes = Array.from(referenceFiles.files).reduce((sum, file) => sum + file.size, 0);
  referenceFiles.setCustomValidity(attachmentBytes > 10_000_000 ? "Attachments must total 10 MB or less." : "");
  if (!commissionForm.reportValidity()) event.preventDefault();
});

commissionForm.addEventListener("formdata", ({ formData }) => {
  formData.delete(referenceFiles.name);
  Array.from(referenceFiles.files).forEach((file, index) => {
    formData.append(`reference_${index + 1}`, file);
  });
});

commissionForm.addEventListener("input", ({ target }) => {
  if (target.required) target.setCustomValidity("");
});

commissionForm.querySelector(".commission-submit").disabled = false;

if (window.gsap) {
  const windowMotion = window.gsap.matchMedia();
  windowMotion.add("(prefers-reduced-motion: no-preference)", (context) => {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const textFields = commissionForm.querySelectorAll(
      '.commission-fields input[type="text"], .commission-fields input[type="tel"], .commission-fields textarea, .commission-deadline-toggle'
    );
    textFields.forEach((field) => {
      const focusMotion = window.gsap.to(field, {
        backgroundColor: "#e8e0e2",
        boxShadow: "inset 0 -3px #ad315a",
        duration: 0.22,
        ease: "power2.out",
        paused: true,
      });
      if (document.activeElement === field) focusMotion.progress(1);
      field.addEventListener("focus", () => focusMotion.play(), options);
      field.addEventListener("blur", () => focusMotion.reverse(), options);
    });

    const enterWindow = context.add(null, (panel) => {
      window.gsap.fromTo(panel, {
        x: panel.matches(".commission-window--details") ? -20 : 20,
        y: 12,
        opacity: 0.55,
      }, {
        x: 0,
        y: 0,
        opacity: 1,
        duration: 0.55,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        enterWindow(target);
      });
    }, { threshold: 0.12 });
    commissionForm.querySelectorAll(".commission-window").forEach((panel) => observer.observe(panel));
    return () => {
      observer.disconnect();
      listeners.abort();
    };
  });
}
