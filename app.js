"use strict";

const CART_KEY = "bloomValley.cart.v1";
const REQUEST_PREFIX = "bloomValley.request.";
const feedbackDialog = document.querySelector("#feedback-dialog");
const feedbackMessage = document.querySelector("#feedback-message");

function showFeedback(message) {
  feedbackMessage.textContent = message;
  feedbackDialog.showModal();
}

const menuButton = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");
menuButton.hidden = false;
primaryNavigation.dataset.collapsed = "true";

menuButton.addEventListener("click", () => {
  const expanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!expanded));
  primaryNavigation.dataset.collapsed = String(expanded);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    menuButton.setAttribute("aria-expanded", "false");
    primaryNavigation.dataset.collapsed = "true";
    menuButton.focus();
  }
});

const newsletterForm = document.querySelector("#newsletter-form");
newsletterForm.querySelector("button").disabled = false;
newsletterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = newsletterForm.elements.email;
  email.value = email.value.trim();
  if (!newsletterForm.reportValidity()) return;
  showFeedback("Thank you for subscribing.");
  newsletterForm.reset();
});

const cartDialog = document.querySelector("#cart-dialog");

if (cartDialog) {
  const productButtons = [...document.querySelectorAll(".add-to-cart")];
  const productNames = new Map(productButtons.map((button) => [
    button.dataset.productId,
    button.closest("article").querySelector("h2").textContent
  ]));
  const cartItems = document.querySelector("#cart-items");
  const cartNotice = document.querySelector("#cart-notice");
  const emptyCartMessage = document.querySelector("#empty-cart-message");
  const viewCartButton = document.querySelector("#view-cart");
  let cart = [];

  function readCart() {
    cart = [];
    try {
    const stored = JSON.parse(sessionStorage.getItem(CART_KEY) || "[]");
    const valid = Array.isArray(stored) && stored.length <= productNames.size &&
      stored.every((item) => item && productNames.has(item.id) &&
        Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99);
    if (!valid || new Set(stored.map((item) => item.id)).size !== stored.length) {
      throw new Error("Invalid cart data");
    }
      cart = stored;
      cartNotice.textContent = "";
    } catch {
      cartNotice.textContent = "Saved cart data could not be read. Use Clear Cart to reset it.";
    }
  }
  readCart();

  function renderCart() {
    cartItems.replaceChildren();
    for (const item of cart) {
      const entry = document.createElement("li");
      entry.textContent = `${productNames.get(item.id)} × ${item.quantity}`;
      cartItems.append(entry);
    }
    emptyCartMessage.hidden = cart.length > 0;
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    viewCartButton.textContent = `View Shopping Cart (${count})`;
  }

  function saveCart(nextCart) {
    try {
      if (nextCart.length) {
        sessionStorage.setItem(CART_KEY, JSON.stringify(nextCart));
      } else {
        sessionStorage.removeItem(CART_KEY);
      }
      cart = nextCart;
      cartNotice.textContent = "";
      renderCart();
      return true;
    } catch {
      showFeedback("The cart could not be saved in this browser. Check browser storage permissions and try again.");
      return false;
    }
  }

  for (const button of productButtons) {
    button.disabled = false;
    button.addEventListener("click", () => {
      const nextCart = cart.map((item) => ({ ...item }));
      const existing = nextCart.find((item) => item.id === button.dataset.productId);
      if (existing && existing.quantity >= 99) {
        showFeedback("You can add up to 99 of each item.");
        return;
      }
      if (existing) {
        existing.quantity += 1;
      } else {
        nextCart.push({ id: button.dataset.productId, quantity: 1 });
      }
      if (saveCart(nextCart)) showFeedback("Item added.");
    });
  }

  viewCartButton.disabled = false;
  viewCartButton.addEventListener("click", () => {
    readCart();
    renderCart();
    cartDialog.showModal();
  });

  const clearCartButton = document.querySelector("#clear-cart");
  clearCartButton.disabled = false;
  clearCartButton.addEventListener("click", () => {
    const wasEmpty = cart.length === 0;
    cartDialog.close();
    if (saveCart([])) {
      showFeedback(wasEmpty ? "Your cart is already empty." : "Your cart has been cleared.");
    }
  });

  const processOrderButton = document.querySelector("#process-order");
  processOrderButton.disabled = false;
  processOrderButton.addEventListener("click", () => {
    cartDialog.close();
    if (!cart.length) {
      showFeedback("Your cart is empty. Add an item before processing an order.");
      return;
    }
    if (saveCart([])) showFeedback("Thank you for your order.");
  });

  renderCart();
}

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  const savedList = document.querySelector("#saved-request-list");
  const savedCount = document.querySelector("#saved-request-count");
  const formStatus = document.querySelector("#form-status");
  const requestTypes = new Set([
    "feedback", "custom-order", "product-question", "community-question"
  ]);

  function readRequests() {
    const records = [];
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(REQUEST_PREFIX)) continue;
      const record = JSON.parse(localStorage.getItem(key));
      const valid = record &&
        ["name", "email", "phone", "message", "createdAt"].every((field) =>
          typeof record[field] === "string") && requestTypes.has(record.requestType);
      if (valid) records.push(record);
    }
    return records.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }

  function renderRequests() {
    try {
      const records = readRequests();
      savedCount.textContent = String(records.length);
      savedList.replaceChildren();
      for (const record of records) {
        const entry = document.createElement("li");
        const title = document.createElement("strong");
        title.textContent = `${record.name} (${record.requestType.replaceAll("-", " ")})`;
        const message = document.createElement("p");
        message.textContent = record.message;
        const date = document.createElement("p");
        date.textContent = `Saved ${new Date(record.createdAt).toLocaleString()}`;
        entry.append(title, message, date);
        savedList.append(entry);
      }
    } catch {
      formStatus.textContent = "Saved requests could not be read from browser storage. You can delete saved requests and try again.";
    }
  }

  for (const field of contactForm.querySelectorAll("input, textarea")) {
    field.addEventListener("input", () => field.setCustomValidity(""));
  }

  contactForm.querySelector("button[type=submit]").disabled = false;
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = contactForm.elements;
    fields.customerName.value = fields.customerName.value.trim();
    fields.email.value = fields.email.value.trim();
    fields.message.value = fields.message.value.trim();
    fields.customerName.setCustomValidity(fields.customerName.value ? "" : "Enter your name.");
    fields.message.setCustomValidity(fields.message.value ? "" : "Enter a message.");
    if (!contactForm.reportValidity()) return;
    if (!requestTypes.has(fields.requestType.value)) return;

    const record = {
      name: fields.customerName.value,
      email: fields.email.value,
      phone: fields.phone.value.trim(),
      requestType: fields.requestType.value,
      message: fields.message.value,
      createdAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(REQUEST_PREFIX + crypto.randomUUID(), JSON.stringify(record));
    } catch {
      formStatus.textContent = "Your request could not be saved. Check browser storage permissions and try again.";
      return;
    }
    formStatus.textContent = "Your request was saved in this browser.";
    contactForm.reset();
    renderRequests();
    showFeedback("Your request was saved in this browser.");
  });

  document.querySelector("#delete-requests").addEventListener("click", () => {
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith(REQUEST_PREFIX)) localStorage.removeItem(key);
      }
      formStatus.textContent = "Saved requests were deleted from this browser.";
    } catch {
      formStatus.textContent = "Some requests could not be deleted. Check browser storage permissions and try again.";
    }
    renderRequests();
  });

  window.addEventListener("storage", (event) => {
    if (event.key === null || event.key.startsWith(REQUEST_PREFIX)) renderRequests();
  });

  renderRequests();
}
