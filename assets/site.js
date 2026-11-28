"use strict";

const hero = document.querySelector("#hero");
const cover = hero.querySelector(".hero-photo");
const loader = hero.querySelector(".bakery-loader");

function playOpening() {
  const hash = window.location.hash;
  if ((hash && hash !== "#hero") || window.scrollY > hero.offsetTop + hero.offsetHeight) return;

  hero.setAttribute("data-opening", "");
  loader.hidden = false;

  function revealHero() {
    hero.setAttribute("data-introduced", "");
    loader.classList.add("is-leaving");
    const finish = (event) => {
      if (event && event.target !== loader) return;
      loader.hidden = true;
      hero.removeAttribute("data-opening");
      loader.removeEventListener("animationend", finish);
      window.clearTimeout(exitDeadline);
    };
    const exitDeadline = window.setTimeout(finish, 550);
    loader.addEventListener("animationend", finish);
  }

  const deadline = window.setTimeout(revealHero, 800);
  cover.decode().catch(() => {}).then(() => {
    window.clearTimeout(deadline);
    if (!hero.hasAttribute("data-introduced")) revealHero();
  });
}

playOpening();

const mobileMenu = document.querySelector(".bakery-mobile-menu");
const mobileSummary = mobileMenu.querySelector("summary");
mobileMenu.addEventListener("click", (event) => {
  const anchor = event.target.closest("a[href^='#']");
  if (!anchor) return;
  mobileMenu.open = false;
  const section = document.getElementById(anchor.hash.slice(1));
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
});
mobileMenu.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileMenu.open) {
    mobileMenu.open = false;
    mobileSummary.focus();
  }
});
document.addEventListener("pointerdown", (event) => {
  if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
});

const readingRule = document.querySelector(".reading-rule");
let frame;
function updateReadingRule() {
  if (frame) return;
  frame = window.requestAnimationFrame(() => {
    const remaining = document.documentElement.scrollHeight - window.innerHeight;
    const progress = remaining > 0 ? Math.min(1, Math.max(0, window.scrollY / remaining)) : 0;
    readingRule.style.transform = "scaleX(" + progress + ")";
    frame = undefined;
  });
}
window.addEventListener("scroll", updateReadingRule, { passive: true });
window.addEventListener("resize", updateReadingRule);
window.addEventListener("pageshow", updateReadingRule);
document.fonts?.ready.then(updateReadingRule);
updateReadingRule();

if ("IntersectionObserver" in window) {
  const initialTarget = document.getElementById(window.location.hash.slice(1));
  const enter = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      enter.unobserve(target);
      target.classList.add("is-revealing");
    }
  });

  for (const element of document.querySelectorAll("[data-reveal]")) {
    if (!initialTarget?.contains(element)) enter.observe(element);
  }

  function finishEntrance(event) {
    if (event.animationName.startsWith("ak-")) event.target.classList.remove("is-revealing");
  }

  document.addEventListener("animationend", finishEntrance);
  document.addEventListener("animationcancel", finishEntrance);
}

const dialog = document.querySelector("#pickup-dialog");
const form = document.querySelector("#pickup-form");
const result = document.querySelector("#pickup-result");
const bread = document.querySelector("#pickup-bread");

function showForm() {
  form.hidden = false;
  result.hidden = true;
}

for (const button of document.querySelectorAll("[data-reserve]")) {
  button.addEventListener("click", () => {
    mobileMenu.open = false;
    form.reset();
    showForm();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}

for (const button of dialog.querySelectorAll("[data-close-pickup]")) {
  button.addEventListener("click", () => dialog.close());
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const product = bread.selectedOptions[0];
  const quantity = Number(form.elements.quantity.value);
  if (!product || product.disabled || !product.dataset.price || quantity < 1 || quantity > 6) return;

  document.querySelector("#pickup-product").textContent = bread.value + " × " + quantity + "個";
  document.querySelector("#pickup-receive").textContent = form.elements.time.value;
  document.querySelector("#pickup-total").textContent = "¥" + (Number(product.dataset.price) * quantity).toLocaleString("ja-JP");
  form.hidden = true;
  result.hidden = false;
  document.querySelector("#pickup-result-title").focus();
  dialog.scrollTop = 0;
});

document.querySelector("#pickup-edit").addEventListener("click", () => {
  showForm();
  bread.focus();
});
