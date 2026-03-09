const CART_KEY = "charmit_cart";
const WELCOME_KEY = "charmit_seen_welcome";

function normalizeCart(rawCart) {
  if (!Array.isArray(rawCart)) {
    return [];
  }

  const validIds = new Set(CHARM_PRODUCTS.map((item) => item.id));
  return rawCart
    .filter((line) => line && typeof line.id === "string" && validIds.has(line.id))
    .map((line) => ({
      id: line.id,
      qty: Number.isFinite(Number(line.qty)) ? Math.max(1, Math.floor(Number(line.qty))) : 1
    }));
}

function isRootPage() {
  return !window.location.pathname.toLowerCase().includes("/pages/");
}

function getDetailUrl(productId) {
  return isRootPage() ? `pages/produit-detail.html?id=${productId}` : `produit-detail.html?id=${productId}`;
}

function resolveAssetUrl(relativePath) {
  const base = isRootPage() ? "assets/img/" : "../assets/img/";
  return `${base}${relativePath}`;
}

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const normalized = normalizeCart(parsed);
    if (JSON.stringify(parsed) !== JSON.stringify(normalized)) {
      localStorage.setItem(CART_KEY, JSON.stringify(normalized));
    }
    return normalized;
  } catch (error) {
    return [];
  }
}

function setCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  refreshCartBadge();
}

function refreshCartBadge() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = count;
  });
}

function addToCart(productId, qty = 1) {
  const product = CHARM_PRODUCTS.find((item) => item.id === productId);
  if (!product) {
    return;
  }

  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: productId, qty });
  }

  setCart(cart);
  showToast(`${product.name} ajoute au panier`);
}

function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  setCart(cart);
}

function updateQty(productId, delta) {
  const cart = getCart();
  const target = cart.find((item) => item.id === productId);
  if (!target) {
    return;
  }

  target.qty += delta;
  if (target.qty <= 0) {
    removeFromCart(productId);
    return;
  }

  setCart(cart);
}

function getDetailedCart() {
  return getCart()
    .map((line) => {
      const product = CHARM_PRODUCTS.find((item) => item.id === line.id);
      if (!product) {
        return null;
      }
      return {
        ...product,
        qty: line.qty,
        lineTotal: product.price * line.qty
      };
    })
    .filter(Boolean);
}

function getCartTotal() {
  return getDetailedCart().reduce((sum, line) => sum + line.lineTotal, 0);
}

function showToast(message) {
  const wrap = document.querySelector("[data-toast-wrap]");
  if (!wrap) {
    return;
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  wrap.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2400);
}

function productCardTemplate(product, isCategoryPage = false) {
  const detailUrl = getDetailUrl(product.id);
  const imageUrl = resolveAssetUrl(product.image);
  return `
    <article class="product-card reveal" data-open-product="${product.id}">
      <a href="${detailUrl}" aria-label="Voir ${product.name}">
        <div class="product-visual ${product.theme}">
          <img src="${imageUrl}" alt="${product.name}" loading="lazy">
        </div>
      </a>
      <span class="pill">${product.gps ? "GPS inclus" : "GPS optionnel"}</span>
      <h3>${product.name}</h3>
      <p class="product-meta">${product.subtitle}</p>
      <p class="product-meta">${product.material}</p>
      <div class="product-foot">
        <span class="price">${formatPrice(product.price)}</span>
        <div class="action-row">
          <a class="btn btn-secondary" href="${detailUrl}"><i class="bi bi-eye"></i>Voir</a>
          <button class="btn btn-primary" data-add="${product.id}"><i class="bi bi-bag-plus"></i>Ajouter</button>
        </div>
      </div>
    </article>
  `;
}

function getNavIconClass(href) {
  const link = href.toLowerCase();
  if (link.includes("index")) {
    return "bi-house-door";
  }
  if (link.includes("boutique")) {
    return "bi-bag-heart";
  }
  if (link.includes("categorie-luxe")) {
    return "bi-gem";
  }
  if (link.includes("categorie-tech")) {
    return "bi-geo-alt";
  }
  if (link.includes("panier")) {
    return "bi-handbag";
  }
  if (link.includes("commande")) {
    return "bi-shield-check";
  }
  if (link.includes("login") || link.includes("inscription")) {
    return "bi-person-circle";
  }
  return "bi-stars";
}

function injectUiIcons() {
  const toggle = document.querySelector("[data-nav-toggle]");
  if (toggle) {
    toggle.innerHTML = '<i class="bi bi-list"></i>';
  }

  document.querySelectorAll(".main-nav a").forEach((link) => {
    if (link.querySelector(".nav-icon")) {
      return;
    }
    const icon = document.createElement("i");
    icon.className = `bi ${getNavIconClass(link.getAttribute("href") || "")} nav-icon`;
    link.prepend(icon);
  });

  document.querySelectorAll(".btn").forEach((btn) => {
    if (btn.querySelector("i")) {
      return;
    }

    const text = btn.textContent.toLowerCase();
    let iconClass = "bi-arrow-right";

    if (text.includes("panier") || text.includes("achat")) {
      iconClass = "bi-handbag";
    } else if (text.includes("connect") || text.includes("compte") || text.includes("login")) {
      iconClass = "bi-person";
    } else if (text.includes("commande") || text.includes("confirmer")) {
      iconClass = "bi-shield-check";
    } else if (text.includes("retour") || text.includes("continuer")) {
      iconClass = "bi-arrow-left";
    } else if (text.includes("voir")) {
      iconClass = "bi-eye";
    } else if (text.includes("explorer")) {
      iconClass = "bi-stars";
    }

    btn.innerHTML = `<i class="bi ${iconClass}"></i>${btn.innerHTML}`;
  });
}

function attachAddToCart(root = document) {
  root.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToCart(btn.dataset.add, 1);
    });
  });
}

function attachProductCardClick(root = document) {
  root.querySelectorAll("[data-open-product]").forEach((card) => {
    card.addEventListener("click", (event) => {
      const interactive = event.target.closest("button, a, input, select, textarea");
      if (interactive) {
        return;
      }
      window.location.href = getDetailUrl(card.dataset.openProduct);
    });
  });
}

function initMenu() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-main-nav]");
  if (!toggle || !nav) {
    return;
  }
  toggle.addEventListener("click", () => {
    nav.classList.toggle("show");
  });
}

function initReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
}

function initWelcomeModal() {
  const modal = document.querySelector("[data-welcome-modal]");
  const close = document.querySelector("[data-close-welcome]");
  if (!modal || !close) {
    return;
  }

  const alreadySeen = localStorage.getItem(WELCOME_KEY);
  if (!alreadySeen) {
    setTimeout(() => {
      modal.classList.add("show");
      document.body.classList.add("modal-open");
    }, 550);
  }

  close.addEventListener("click", () => {
    modal.classList.remove("show");
    document.body.classList.remove("modal-open");
    localStorage.setItem(WELCOME_KEY, "1");
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.classList.remove("show");
      document.body.classList.remove("modal-open");
      localStorage.setItem(WELCOME_KEY, "1");
    }
  });
}

function initHomePage() {
  const mount = document.querySelector("[data-featured-grid]");
  if (!mount) {
    return;
  }

  const featured = CHARM_PRODUCTS.slice(0, 4);
  mount.innerHTML = featured.map((product) => productCardTemplate(product, false)).join("");
  attachAddToCart(mount);
  attachProductCardClick(mount);
  injectUiIcons();
  initReveal();
}

function applyBoutiqueFilters(products) {
  const search = document.querySelector("[data-filter-search]")?.value.trim().toLowerCase() || "";
  const category = document.querySelector("[data-filter-category]")?.value || "all";
  const gps = document.querySelector("[data-filter-gps]")?.value || "all";
  const sort = document.querySelector("[data-filter-sort]")?.value || "featured";

  let filtered = products.filter((item) => {
    const textMatch =
      item.name.toLowerCase().includes(search) ||
      item.subtitle.toLowerCase().includes(search) ||
      item.material.toLowerCase().includes(search);

    const categoryMatch = category === "all" || item.category === category;
    const gpsMatch = gps === "all" || (gps === "yes" ? item.gps : !item.gps);

    return textMatch && categoryMatch && gpsMatch;
  });

  if (sort === "price-asc") {
    filtered = filtered.sort((a, b) => a.price - b.price);
  }

  if (sort === "price-desc") {
    filtered = filtered.sort((a, b) => b.price - a.price);
  }

  return filtered;
}

function initBoutiquePage(defaultCategory = "all") {
  const mount = document.querySelector("[data-boutique-grid]");
  if (!mount) {
    return;
  }

  const categorySelect = document.querySelector("[data-filter-category]");
  if (categorySelect && defaultCategory !== "all") {
    categorySelect.value = defaultCategory;
  }

  const render = () => {
    const list = applyBoutiqueFilters(CHARM_PRODUCTS);
    if (!list.length) {
      mount.innerHTML = `<div class="panel">Aucun produit ne correspond a ce filtre.</div>`;
      return;
    }

    mount.innerHTML = list.map((product) => productCardTemplate(product, true)).join("");
    attachAddToCart(mount);
    attachProductCardClick(mount);
    injectUiIcons();
    initReveal();
  };

  render();

  document.querySelectorAll("[data-filter]").forEach((field) => {
    field.addEventListener("input", render);
    field.addEventListener("change", render);
  });
}

function initProductPage() {
  const mount = document.querySelector("[data-product-detail]");
  if (!mount) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const product = CHARM_PRODUCTS.find((item) => item.id === id) || CHARM_PRODUCTS[0];
  const imageUrl = resolveAssetUrl(product.image);

  mount.innerHTML = `
    <section class="layout-two">
      <div class="panel reveal">
        <div class="product-visual ${product.theme}" style="min-height:360px;">
          <img src="${imageUrl}" alt="${product.name}">
        </div>
      </div>
      <div class="panel reveal">
        <span class="pill">${product.gps ? "GPS integre" : "GPS en option"}</span>
        <h1 style="margin-top:0.5rem;">${product.name}</h1>
        <p class="product-meta">${product.subtitle}</p>
        <p>${product.material}</p>
        <ul>
          <li>Insert multi-compartiments amovible</li>
          <li>Design anti-basculement et finition premium</li>
          <li>Application mobile (simulation) pour suivi GPS</li>
        </ul>
        <p class="price" style="font-size:1.45rem;">${formatPrice(product.price)}</p>
        <div class="action-row">
          <button class="btn btn-primary" data-add="${product.id}">Ajouter au panier</button>
          <a class="btn btn-secondary" href="boutique.html">Retour boutique</a>
        </div>
      </div>
    </section>
  `;

  attachAddToCart(mount);
  injectUiIcons();
  initReveal();
}

function initCartPage() {
  const listNode = document.querySelector("[data-cart-list]");
  const subtotalNode = document.querySelector("[data-subtotal]");
  const totalNode = document.querySelector("[data-total]");
  if (!listNode || !subtotalNode || !totalNode) {
    return;
  }

  const render = () => {
    const lines = getDetailedCart();
    if (!lines.length) {
      listNode.innerHTML = `<div class="panel">Votre panier est vide. Decouvrez nos modeles dans la boutique.</div>`;
      subtotalNode.textContent = formatPrice(0);
      totalNode.textContent = formatPrice(0);
      return;
    }

    listNode.innerHTML = lines
      .map(
        (line) => `
      <article class="cart-item">
        <div class="product-visual ${line.theme}" style="min-height:70px;">
          <img src="${resolveAssetUrl(line.image)}" alt="${line.name}">
        </div>
        <div>
          <strong>${line.name}</strong>
          <p class="product-meta">${line.material}</p>
          <div class="qty-row">
            <button data-qty-minus="${line.id}">-</button>
            <span>${line.qty}</span>
            <button data-qty-plus="${line.id}">+</button>
          </div>
        </div>
        <div>
          <p class="price">${formatPrice(line.lineTotal)}</p>
          <button class="btn btn-secondary" data-remove="${line.id}">Supprimer</button>
        </div>
      </article>
    `
      )
      .join("");

    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const shipping = subtotal >= 300 ? 0 : 20;
    subtotalNode.textContent = formatPrice(subtotal);
    totalNode.textContent = formatPrice(subtotal + shipping);

    injectUiIcons();

    listNode.querySelectorAll("[data-qty-minus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateQty(btn.dataset.qtyMinus, -1);
        render();
      });
    });

    listNode.querySelectorAll("[data-qty-plus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateQty(btn.dataset.qtyPlus, 1);
        render();
      });
    });

    listNode.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        removeFromCart(btn.dataset.remove);
        render();
      });
    });
  };

  render();
}

function initCheckoutPage() {
  const totalNode = document.querySelector("[data-checkout-total]");
  const form = document.querySelector("[data-checkout-form]");
  if (!totalNode || !form) {
    return;
  }

  const total = getCartTotal();
  const shipping = total >= 300 || total === 0 ? 0 : 20;
  totalNode.textContent = formatPrice(total + shipping);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (total === 0) {
      showToast("Ajoutez des produits avant la commande");
      return;
    }
    localStorage.removeItem(CART_KEY);
    refreshCartBadge();
    showToast("Commande confirmee. Merci pour votre confiance.");
    form.reset();
  });
}

function initAuthPages() {
  document.querySelectorAll("[data-auth-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      showToast("Connexion simulee avec succes");
      form.reset();
    });
  });
}

function setYear() {
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

function initPageRouter() {
  const page = document.body.dataset.page;
  switch (page) {
    case "home":
      initHomePage();
      break;
    case "boutique":
      initBoutiquePage("all");
      break;
    case "luxe":
      initBoutiquePage("luxe");
      break;
    case "tech":
      initBoutiquePage("tech");
      break;
    case "detail":
      initProductPage();
      break;
    case "panier":
      initCartPage();
      break;
    case "commande":
      initCheckoutPage();
      break;
    case "login":
    case "inscription":
      initAuthPages();
      break;
    default:
      break;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setYear();
  refreshCartBadge();
  initMenu();
  initWelcomeModal();
  initReveal();
  initPageRouter();
  injectUiIcons();
});
