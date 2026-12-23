"use strict";

/* ==========================================
   CRISPY CORNER - MAIN JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  initializeNavigation();
  updateFooterYear();
  initializeMenuFilters();
  initializeShoppingCart();
});

/* NAVIGATION */

function initializeNavigation() {
  const button = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".nav-links");

  if (!button || !navigation) return;

  button.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");

    button.setAttribute("aria-expanded", String(isOpen));
    button.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Open navigation");
    });
  });
}

/* FOOTER YEAR */

function updateFooterYear() {
  const year = document.getElementById("current-year");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
}

/* MENU FILTERING */

function initializeMenuFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".menu-card");

  if (!buttons.length || !cards.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;

      buttons.forEach((item) => {
        const active = item === button;

        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      cards.forEach((card) => {
        card.hidden =
          category !== "all" &&
          card.dataset.category !== category;
      });
    });
  });
}

/* ==========================================
   SHOPPING CART
========================================== */

function initializeShoppingCart() {
  const modal = document.getElementById("cart-modal");
  const cartButton = document.getElementById("cart-floating-btn");
  const closeButton = document.getElementById("cart-close");
  const overlay = document.getElementById("cart-overlay");

  const cartItemsContainer = document.getElementById("cart-items");
  const cartCount = document.getElementById("cart-count");
  const cartTotal = document.getElementById("cart-total");
  const clearButton = document.getElementById("clear-cart");
  const checkoutButton = document.getElementById("cart-checkout");

  const addButtons = document.querySelectorAll(".order-btn");

  if (
    !modal ||
    !cartButton ||
    !closeButton ||
    !overlay ||
    !cartItemsContainer ||
    !cartCount ||
    !cartTotal ||
    !clearButton ||
    !checkoutButton
  ) {
    return;
  }

  const cart = new Map();
const CART_STORAGE_KEY = "crispyCornerCart";
  const MAX_QUANTITY = 20;
  const MAX_PRICE = 100000;

  let previousFocus = null;
  /* SAVE CART TO LOCAL STORAGE */

function saveCart() {
  try {
    const cartData = Array.from(cart.values()).map((item) => ({
      name: item.name,
      quantity: item.quantity
    }));

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(cartData)
    );
  } catch (error) {
    console.warn("Unable to save cart.");
  }
}

/* LOAD SAVED CART */

function loadCart() {
  try {
    const savedData = localStorage.getItem(CART_STORAGE_KEY);

    if (!savedData) return;

    const items = JSON.parse(savedData);

    if (!Array.isArray(items)) return;

    const validMenuItems = new Map();

    addButtons.forEach((button) => {
      const name = button.dataset.item;
      const price = Number(button.dataset.price);

      if (
        typeof name === "string" &&
        name.trim().length > 0 &&
        name.length <= 100 &&
        Number.isSafeInteger(price) &&
        price > 0 &&
        price <= MAX_PRICE
      ) {
        validMenuItems.set(name, price);
      }
    });

    items.slice(0, validMenuItems.size).forEach((item) => {
      if (
        !item ||
        typeof item.name !== "string" ||
        !validMenuItems.has(item.name) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > MAX_QUANTITY
      ) {
        return;
      }

      cart.set(item.name, {
        name: item.name,
        price: validMenuItems.get(item.name),
        quantity: item.quantity
      });
    });
  } catch (error) {
    console.warn("Unable to load saved cart.");
  }
}

  function formatPrice(amount) {
    return "₹" + amount.toLocaleString("en-IN");
  }

  function getCartTotal() {
    let total = 0;

    cart.forEach((item) => {
      total += item.price * item.quantity;
    });

    return total;
  }

  function getCartCount() {
    let count = 0;

    cart.forEach((item) => {
      count += item.quantity;
    });

    return count;
  }

  function updateCart() {
    cartItemsContainer.replaceChildren();

    if (cart.size === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "cart-empty";
      emptyMessage.textContent =
        "Your cart is empty. Add something delicious!";
      cartItemsContainer.appendChild(emptyMessage);
    }

    cart.forEach((item, key) => {
      const row = document.createElement("div");
      row.className = "cart-item";

      const details = document.createElement("div");
      details.className = "cart-item-details";

      const name = document.createElement("h3");
      name.textContent = item.name;

      const price = document.createElement("p");
      price.textContent =
        formatPrice(item.price) + " each";

      details.append(name, price);

      const controls = document.createElement("div");
      controls.className = "cart-item-controls";

      const decrease = document.createElement("button");
      decrease.type = "button";
      decrease.textContent = "−";
      decrease.setAttribute(
        "aria-label",
        "Decrease " + item.name
      );

      const quantity = document.createElement("span");
      quantity.textContent = String(item.quantity);

      const increase = document.createElement("button");
      increase.type = "button";
      increase.textContent = "+";
      increase.setAttribute(
        "aria-label",
        "Increase " + item.name
      );

      decrease.disabled = item.quantity <= 1;
      increase.disabled = item.quantity >= MAX_QUANTITY;

      decrease.addEventListener("click", () => {
        if (item.quantity > 1) {
          item.quantity--;
          updateCart();
        }
      });

      increase.addEventListener("click", () => {
        if (item.quantity < MAX_QUANTITY) {
          item.quantity++;
          updateCart();
        }
      });

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "cart-remove";
      remove.textContent = "Remove";

      remove.addEventListener("click", () => {
        cart.delete(key);
        updateCart();
      });

      controls.append(decrease, quantity, increase);

      row.append(details, controls, remove);

      cartItemsContainer.appendChild(row);
    });

    cartCount.textContent = String(getCartCount());
    cartTotal.textContent = formatPrice(getCartTotal());

    clearButton.disabled = cart.size === 0;
    checkoutButton.disabled = cart.size === 0;

    saveCart();
  }

  function openCart() {
    previousFocus = document.activeElement;

    modal.hidden = false;
    document.body.classList.add("modal-open");

    closeButton.focus();
  }

  function closeCart() {
    modal.hidden = true;
    document.body.classList.remove("modal-open");

    if (
      previousFocus &&
      typeof previousFocus.focus === "function"
    ) {
      previousFocus.focus();
    }
  }

  addButtons.forEach((button) => {
    button.textContent = "Add to Cart";

    button.addEventListener("click", () => {
      const name = button.dataset.item;
      const price = Number(button.dataset.price);

      if (
        !name ||
        name.length > 100 ||
        !Number.isSafeInteger(price) ||
        price <= 0 ||
        price > MAX_PRICE
      ) {
        alert("This item is currently unavailable.");
        return;
      }

      if (cart.has(name)) {
        const item = cart.get(name);

        if (item.quantity < MAX_QUANTITY) {
          item.quantity++;
        } else {
          alert("Maximum quantity reached.");
          return;
        }
      } else {
        cart.set(name, {
          name: name,
          price: price,
          quantity: 1
        });
      }

      updateCart();

      cartButton.classList.remove("cart-bump");
      void cartButton.offsetWidth;
      cartButton.classList.add("cart-bump");
    });
  });

  cartButton.addEventListener("click", openCart);
  closeButton.addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);

  modal.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeCart();
    }

    if (event.key === "Tab") {
      const focusable = Array.from(
        modal.querySelectorAll("button:not([disabled])")
      );

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  clearButton.addEventListener("click", () => {
    if (cart.size === 0) return;

    if (window.confirm("Are you sure you want to clear your cart?")) {
      cart.clear();
      updateCart();
    }
  });

  checkoutButton.addEventListener("click", () => {
    if (cart.size === 0) return;

    const lines = [
      "Hello Crispy Corner!",
      "",
      "I would like to order:",
      ""
    ];

    cart.forEach((item) => {
      lines.push(
        item.name +
        " x " +
        item.quantity +
        " = " +
        formatPrice(item.price * item.quantity)
      );
    });

    lines.push(
      "",
      "Estimated Total: " + formatPrice(getCartTotal()),
      "",
      "Please confirm availability and final price."
    );

    const message = lines.join("\n");

    const url =
      "https://wa.me/?text=" +
      encodeURIComponent(message);

    window.open(url, "_blank", "noopener,noreferrer");
  });
loadCart();
  updateCart();
}