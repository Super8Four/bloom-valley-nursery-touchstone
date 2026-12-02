"use strict";

// Task 3.1 practices event handlers and alert messages.
// The final site at the project root adds cart logic and browser storage.
const newsletterForm = document.querySelector("#newsletter-form");
newsletterForm.querySelector("button").disabled = false;
newsletterForm.querySelector("button").addEventListener("click", (event) => {
  event.preventDefault();
  if (!newsletterForm.reportValidity()) return;
  alert("Thank you for subscribing.");
});

for (const button of document.querySelectorAll(".add-to-cart")) {
  button.disabled = false;
  button.addEventListener("click", () => alert("Item added to the cart."));
}

const viewCart = document.querySelector("#view-cart");
if (viewCart) {
  const dialog = document.querySelector("#cart-dialog");
  // Expose the placeholder controls without implementing a cart or modal.
  dialog.removeAttribute("hidden");
  viewCart.disabled = false;
  viewCart.addEventListener("click", () => {
    document.querySelector("#clear-cart").focus();
  });
  const clearCart = document.querySelector("#clear-cart");
  const processOrder = document.querySelector("#process-order");
  clearCart.disabled = false;
  processOrder.disabled = false;
  clearCart.addEventListener("click", () => alert("Cart cleared."));
  processOrder.addEventListener("click", () => alert("Thank you for your order."));
}

const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  contactForm.querySelector("button[type=submit]").disabled = false;
  contactForm.querySelector("button[type=submit]").addEventListener("click", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    alert("Thank you for your message.");
  });
}
