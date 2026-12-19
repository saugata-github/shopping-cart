const storageKey = "good-things-cart";
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const cartItems = document.querySelector("#cart-items");
const cartMessage = document.querySelector("#cart-message");
let products = [];
let cart = {};

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch (error) {
    console.error("Could not save cart:", error);
    cartMessage.textContent = "Your cart couldn't be saved in this browser.";
  }
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) throw new Error("Invalid cart data");
    for (const product of products) {
      if (Number.isSafeInteger(saved[product.id]) && saved[product.id] > 0 && saved[product.id] <= 999) {
        cart[product.id] = saved[product.id];
      }
    }
  } catch (error) {
    console.error("Could not load cart:", error);
    cartMessage.textContent = "Your saved cart couldn't be loaded.";
  }
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function updateQuantity(id, quantity) {
  if (quantity > 999) {
    cartMessage.textContent = "The maximum quantity per item is 999.";
    return;
  }
  cartMessage.textContent = "";
  if (quantity <= 0) delete cart[id];
  else cart[id] = quantity;
  saveCart();
  renderCart();
}

function productImage(product, className) {
  const image = element("div", `${className} ${product.color}`, product.emoji);
  image.setAttribute("aria-hidden", "true");
  return image;
}

function renderCart() {
  cartItems.replaceChildren();
  let count = 0;
  let subtotal = 0;
  for (const product of products) {
    const quantity = cart[product.id] || 0;
    if (!quantity) continue;
    count += quantity;
    subtotal += product.priceCents * quantity;

    const row = element("div", "cart-row");
    const info = element("div", "cart-info");
    info.append(element("h3", "", product.name), element("p", "", product.description));
    const remove = element("button", "remove", "Remove");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${product.name} from cart`);
    remove.addEventListener("click", () => updateQuantity(product.id, 0));
    info.append(remove);

    const actions = element("div", "cart-actions");
    const quantityControl = element("div", "quantity");
    const minus = element("button", "", "−");
    minus.type = "button";
    minus.setAttribute("aria-label", `Decrease ${product.name} quantity`);
    minus.addEventListener("click", () => updateQuantity(product.id, quantity - 1));
    const plus = element("button", "", "+");
    plus.type = "button";
    plus.setAttribute("aria-label", `Increase ${product.name} quantity`);
    plus.addEventListener("click", () => updateQuantity(product.id, quantity + 1));
    quantityControl.append(minus, element("span", "", String(quantity)), plus);
    actions.append(element("span", "price", money.format(product.priceCents * quantity / 100)), quantityControl);
    row.append(productImage(product, "cart-image"), info, actions);
    cartItems.append(row);
  }
  if (!count) cartItems.append(element("p", "empty", "Your cart is empty. Find something you love below."));
  const shipping = subtotal === 0 || subtotal > 10000 ? 0 : 800;
  const tax = Math.round(subtotal * 0.08);
  document.querySelector("#header-count").textContent = count;
  document.querySelector("#item-count").textContent = `${count} ${count === 1 ? "item" : "items"}`;
  document.querySelector("#subtotal").textContent = money.format(subtotal / 100);
  document.querySelector("#shipping").textContent = shipping ? money.format(shipping / 100) : "Free";
  document.querySelector("#tax").textContent = money.format(tax / 100);
  document.querySelector("#total").textContent = money.format((subtotal + shipping + tax) / 100);
  document.querySelector("#checkout").disabled = count === 0;
  document.querySelector("#clear-cart").disabled = count === 0;
}

function renderProducts() {
  const container = document.querySelector("#products");
  for (const product of products) {
    const card = element("article", "product");
    const details = element("div", "product-details");
    const info = element("div");
    info.append(element("h3", "", product.name), element("p", "", product.description));
    details.append(info, element("strong", "", money.format(product.priceCents / 100)));
    const add = element("button", "add-button", "+ Add to cart");
    add.type = "button";
    add.setAttribute("aria-label", `Add ${product.name} to cart`);
    add.addEventListener("click", () => updateQuantity(product.id, (cart[product.id] || 0) + 1));
    card.append(productImage(product, "product-image"), details, add);
    container.append(card);
  }
}

document.querySelector("#clear-cart").addEventListener("click", () => {
  cart = {};
  cartMessage.textContent = "";
  saveCart();
  renderCart();
});
document.querySelector("#checkout").addEventListener("click", () => {
  cartMessage.textContent = "This is a demo. Checkout and payment are not available.";
});

fetch("/api/products")
  .then(response => {
    if (!response.ok) throw new Error(`Products request failed (${response.status})`);
    return response.json();
  })
  .then(data => {
    products = data;
    loadCart();
    renderProducts();
    renderCart();
  })
  .catch(error => {
    console.error("Could not load products:", error);
    document.querySelector("#products-error").textContent = "We couldn't load products. Please refresh the page to try again.";
    document.querySelector("#checkout").disabled = true;
    document.querySelector("#clear-cart").disabled = true;
  });
