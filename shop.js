const PRODUCTS = {
  apple: { name: "Apple", emoji: "🍏" },
  banana: { name: "Banana", emoji: "🍌" },
  lemon: { name: "Lemon", emoji: "🍋", allergies: ["citrus allergy"] },
  strawberry: { name: "Strawberry", emoji: "🍓" },
};

function getBasket() {
  try {
    const basket = localStorage.getItem("basket");
    if (!basket) return [];
    const parsed = JSON.parse(basket);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Error parsing basket from localStorage:", error);
    return [];
  }
}

function addToBasket(product) {
  const basket = getBasket();

  // Enforce incompatibility: strawberries and bananas cannot be together
  const hasBanana = basket.includes("banana");
  const hasStrawberry = basket.includes("strawberry");

  if (product === "strawberry" && hasBanana) {
    // user-friendly message
    alert("Strawberries and bananas cannot be combined.");
    return;
  }
  if (product === "banana" && hasStrawberry) {
    alert("Strawberries and bananas cannot be combined.");
    return;
  }

  basket.push(product);
  localStorage.setItem("basket", JSON.stringify(basket));
}

function clearBasket() {
  localStorage.removeItem("basket");
}

function renderBasket() {
  const basket = getBasket();
  const basketList = document.getElementById("basketList");
  const cartButtonsRow = document.querySelector(".cart-buttons-row");
  if (!basketList) return;
  basketList.innerHTML = "";
  if (basket.length === 0) {
    basketList.innerHTML = "<li>No products in basket.</li>";
    if (cartButtonsRow) cartButtonsRow.style.display = "none";
    return;
  }
  basket.forEach((product) => {
    const item = PRODUCTS[product];
    if (item) {
      const li = document.createElement("li");
      li.innerHTML = `<span class='basket-emoji'>${item.emoji}</span> <span>${item.name}</span>`;
      basketList.appendChild(li);
    }
  });
  if (cartButtonsRow) cartButtonsRow.style.display = "flex";
}

/**
 * Render allergy warnings for a product into a container on the page.
 * Usage on product pages:
 *   <div id="allergyInfo"></div>
 *   <script>renderAllergies('lemon', '#allergyInfo');</script>
 */
function renderAllergies(productKey, containerSelector) {
  try {
    const product = PRODUCTS[productKey];
    const container = document.querySelector(containerSelector);
    if (!container) return;
    container.innerHTML = '';
    if (!product || !product.allergies || !Array.isArray(product.allergies) || product.allergies.length === 0) {
      return;
    }
    // create warning list
    const wrapper = document.createElement('div');
    wrapper.className = 'allergy-wrapper';
    const title = document.createElement('div');
    title.className = 'allergy-title';
    title.textContent = 'Allergy information:';
    wrapper.appendChild(title);
    const ul = document.createElement('ul');
    ul.className = 'allergy-list';
    product.allergies.forEach((a) => {
      const li = document.createElement('li');
      li.className = 'allergy-warning';
      li.textContent = a;
      ul.appendChild(li);
    });
    wrapper.appendChild(ul);
    container.appendChild(wrapper);
  } catch (err) {
    console.warn('renderAllergies error:', err);
  }
}

function renderBasketIndicator() {
  const basket = getBasket();
  let indicator = document.querySelector(".basket-indicator");
  if (!indicator) {
    const basketLink = document.querySelector(".basket-link");
    if (!basketLink) return;
    indicator = document.createElement("span");
    indicator.className = "basket-indicator";
    basketLink.appendChild(indicator);
  }
  if (basket.length > 0) {
    indicator.textContent = basket.length;
    indicator.style.display = "flex";
  } else {
    indicator.style.display = "none";
  }
}

// Call this on page load and after basket changes
if (document.readyState !== "loading") {
  renderBasketIndicator();
} else {
  document.addEventListener("DOMContentLoaded", renderBasketIndicator);
}

// Patch basket functions to update indicator
const origAddToBasket = window.addToBasket;
window.addToBasket = function (product) {
  origAddToBasket(product);
  renderBasketIndicator();
};
const origClearBasket = window.clearBasket;
window.clearBasket = function () {
  origClearBasket();
  renderBasketIndicator();
};
