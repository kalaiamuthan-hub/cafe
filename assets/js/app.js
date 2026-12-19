/* ABC Cafe — Shared header/footer injection, cart helpers, 3D tilt, modal & page controllers */

(function () {
  const CFG = window.ABC_CAFE_CONFIG || {};
  const MENU = Array.isArray(window.ABC_CAFE_MENU) ? window.ABC_CAFE_MENU : [];
  const CATEGORIES = Array.isArray(window.ABC_CAFE_CATEGORIES) ? window.ABC_CAFE_CATEGORIES : [];
  const MAX_QTY = 99;
  const CART_KEY = CFG.cartKey || "abc_cafe_demo_cart_v1";
  const ORDERS_KEY = CFG.ordersKey || "abc_cafe_demo_orders_v1";
  const DELIVERY_FEE = Number.isFinite(Number(CFG.deliveryFee)) ? Number(CFG.deliveryFee) : 0;

  const NAV_ITEMS = [
    { href: "index.html", label: "Home" },
    { href: "menu.html", label: "Menu" },
    { href: "about.html", label: "About" },
    { href: "contact.html", label: "Contact" },
    { href: "checkout.html", label: "Checkout" }
  ];

  function currentPage() {
    const path = window.location.pathname.split("/").pop();
    return path || "index.html";
  }

  function formatINR(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Cart storage (ABC Cafe local demo) */
  function readCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((entry) => entry && typeof entry === "object" && typeof entry.id === "string")
        .map((entry) => {
          const n = Number(entry.qty);
          if (!Number.isFinite(n)) return null;
          const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(n)));
          return { id: entry.id, qty };
        })
        .filter(Boolean);
    } catch (e) {
      return [];
    }
  }

  function writeCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (e) {
      // Ignore storage quota errors in demo mode
    }
    updateCartBadge(true);
  }

  function getCartCount() {
    return getCartDetailed().reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartDetailed() {
    return readCart()
      .map((entry) => {
        const product = MENU.find((m) => m.id === entry.id);
        if (!product) return null;
        const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(entry.qty) || 1)));
        return {
          ...product,
          qty,
          lineTotal: product.price * qty
        };
      })
      .filter(Boolean);
  }

  function getCartSubtotal() {
    return getCartDetailed().reduce((sum, item) => sum + item.lineTotal, 0);
  }

  function addToCart(id) {
    const product = MENU.find((m) => m.id === id);
    if (!product) return;
    const cart = readCart();
    const existing = cart.find((item) => item.id === id);
    if (existing) {
      const currentQty = Math.floor(Number(existing.qty) || 0);
      existing.qty = Math.min(MAX_QTY, Math.max(1, currentQty + 1));
    } else {
      cart.push({ id, qty: 1 });
    }
    writeCart(cart);
    showToast(`Added ${product.name} to cart`);
  }

  function updateQty(id, delta) {
    const step = Number(delta);
    if (!Number.isInteger(step) || step === 0) return;
    const cart = readCart();
    const idx = cart.findIndex((item) => item.id === id);
    if (idx === -1) return;
    const currentQty = Math.floor(Number(cart[idx].qty) || 0);
    const nextQty = currentQty + step;
    if (nextQty <= 0) {
      cart.splice(idx, 1);
    } else {
      cart[idx].qty = Math.min(MAX_QTY, nextQty);
    }
    writeCart(cart);
  }

  function removeFromCart(id) {
    const cart = readCart().filter((item) => item.id !== id);
    writeCart(cart);
  }

  function clearCart() {
    writeCart([]);
  }

  /* Orders storage (ABC Cafe local demo) */
  function readOrders() {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((o) => o && typeof o === "object" && Array.isArray(o.items));
    } catch (e) {
      return [];
    }
  }

  function saveOrder(order) {
    const orders = readOrders();
    orders.unshift(order);
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders.slice(0, 50)));
    } catch (e) {
      // Ignore storage errors in demo mode
    }
    return order;
  }

  function generateOrderNumber() {
    const stamp = String(Date.now()).slice(-5);
    const rand = Math.floor(100 + Math.random() * 900);
    return `ABC-${stamp}-${rand}`;
  }

  /* Toast */
  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById("abc-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "abc-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
    }, 2200);
  }

  /* Shared Header & Footer Injection */
  function injectHeader() {
    const host = document.getElementById("site-header");
    if (!host) return;
    const active = currentPage();

    const brandName = escapeHTML(CFG.brandName || "ABC Cafe");
    const navHTML = NAV_ITEMS.map((item) => {
      const isActive = active === item.href ? ' class="is-active" aria-current="page"' : "";
      return `<li><a href="${escapeHTML(item.href)}"${isActive}>${escapeHTML(item.label)}</a></li>`;
    }).join("");

    host.innerHTML = `
      <div class="demo-strip">
        <div class="container">
          <strong>Demo Preview:</strong> Orders are saved in your browser only. No payment is collected.
        </div>
      </div>
      <header class="site-header" id="main-header">
        <div class="container header-inner">
          <a class="brand" href="index.html" aria-label="${brandName} Home">
            <span class="brand-mark" aria-hidden="true">A</span>
            <span>${brandName}</span>
          </a>
          <nav class="site-nav" id="site-nav" aria-label="Main navigation">
            <ul class="nav-list">
              ${navHTML}
            </ul>
          </nav>
          <div class="header-actions">
            <a class="cart-link" href="cart.html" aria-label="View cart">
              <span>Cart</span>
              <span class="cart-badge" id="cart-badge">0</span>
            </a>
            <button class="nav-toggle" id="nav-toggle" type="button" aria-label="Toggle menu" aria-expanded="false" aria-controls="site-nav">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>
      </header>
    `;

    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("site-nav");
    if (toggle && nav) {
      function closeNav() {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }

      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });

      nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeNav);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && nav.classList.contains("is-open")) {
          closeNav();
          toggle.focus();
        }
      });
    }

    const headerEl = document.getElementById("main-header");
    if (headerEl) {
      window.addEventListener("scroll", () => {
        headerEl.classList.toggle("is-scrolled", window.scrollY > 18);
      }, { passive: true });
    }

    updateCartBadge(false);
  }

  let badgeTimer = null;
  function updateCartBadge(pop) {
    const badge = document.getElementById("cart-badge");
    if (!badge) return;
    badge.textContent = String(getCartCount());
    if (pop) {
      clearTimeout(badgeTimer);
      badge.classList.remove("is-pop");
      void badge.offsetWidth;
      badge.classList.add("is-pop");
      badgeTimer = setTimeout(() => badge.classList.remove("is-pop"), 280);
    }
  }

  function injectFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;

    const brandName = escapeHTML(CFG.brandName || "ABC Cafe");
    const hoursList = Array.isArray(CFG.hours) ? CFG.hours : [];
    const hoursHTML = hoursList
      .map((h) => `<li><strong>${escapeHTML(h.day || "")}:</strong> ${escapeHTML(h.time || "")}</li>`)
      .join("");
    const mapsUrl = escapeHTML(CFG.mapsUrl || "#");
    const streetAddress = escapeHTML(CFG.streetAddress || "");
    const phoneHref = escapeHTML(CFG.phoneHref || "#");
    const phoneDisplay = escapeHTML(CFG.phoneDisplay || "");
    const whatsappUrl = escapeHTML(CFG.whatsappUrl || "#");
    const email = escapeHTML(CFG.email || "");
    const instagramUrl = escapeHTML(CFG.instagramUrl || "#");
    const instagramHandle = escapeHTML(CFG.instagramHandle || "");

    host.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="footer-brand">${brandName}</div>
              <p>Late-night coffee, momos, and continental quick bites on Parthasarathy Street in Mattakadai, Thoothukudi.</p>
            </div>
            <div>
              <h3 class="footer-heading">Pages</h3>
              <ul class="footer-links">
                <li><a href="index.html">Home</a></li>
                <li><a href="menu.html">Menu</a></li>
                <li><a href="cart.html">Cart</a></li>
                <li><a href="checkout.html">Checkout</a></li>
                <li><a href="about.html">About</a></li>
                <li><a href="contact.html">Contact</a></li>
              </ul>
            </div>
            <div>
              <h3 class="footer-heading">Hours</h3>
              <ul class="footer-links">
                ${hoursHTML}
              </ul>
            </div>
            <div>
              <h3 class="footer-heading">Visit & Contact</h3>
              <ul class="footer-links">
                <li><a href="${mapsUrl}" target="_blank" rel="noopener">${streetAddress}</a></li>
                <li><a href="${phoneHref}">${phoneDisplay}</a></li>
                <li><a href="${whatsappUrl}" target="_blank" rel="noopener">WhatsApp Order / Chat</a></li>
                <li><a href="mailto:${email}">${email}</a></li>
                <li><a href="${instagramUrl}" target="_blank" rel="noopener">${instagramHandle}</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} ${brandName}. Frontend demo only.</span>
            <span>Local preview stored in browser (${escapeHTML(CART_KEY)}). No server orders or payments.</span>
          </div>
        </div>
      </footer>
    `;
  }

  /* 3D Tilt Effect */
  function bind3DTilt(scope) {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    scope.querySelectorAll("[data-tilt]").forEach((card) => {
      if (card.dataset.tiltBound === "1") return;
      card.dataset.tiltBound = "1";
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 12;
        const rotateX = (0.5 - y) * 10;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
        card.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* Hero 3D Parallax */
  function initHero3D() {
    const heroCard = document.getElementById("hero-card-3d");
    const heroSection = document.querySelector(".hero");
    if (!heroCard || !heroSection) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    heroSection.addEventListener("mousemove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroCard.style.animation = "none";
      heroCard.style.transform = `rotateY(${(x * 14).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg) translateZ(10px)`;
    });

    heroSection.addEventListener("mouseleave", () => {
      heroCard.style.transform = "";
      heroCard.style.animation = "";
    });
  }

  /* Scroll Reveal Observer */
  let revealObserver = null;
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal:not(.is-visible):not([data-reveal-observed])");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
    }
    items.forEach((el) => {
      el.dataset.revealObserved = "1";
      revealObserver.observe(el);
    });
  }

  /* Interactive 3D Dish Quick-View Modal */
  let modalEl = null;
  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.className = "modal-backdrop";
    modalEl.id = "dish-modal";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.innerHTML = `
      <div class="modal-dialog">
        <button class="modal-close" type="button" id="modal-close-btn" aria-label="Close 3D view">×</button>
        <div class="modal-stage">
          <div class="modal-3d-frame" id="modal-3d-frame">
            <img id="modal-img" src="" alt="">
          </div>
          <div class="modal-slider-row">
            <span>−35°</span>
            <input type="range" id="modal-angle-slider" min="-35" max="35" value="0" aria-label="Rotate 3D view angle">
            <span>+35°</span>
          </div>
          <div class="modal-3d-hint">Move cursor, drag photo, or slide to inspect in 3D</div>
        </div>
        <div class="modal-info">
          <span class="eyebrow" id="modal-cat"></span>
          <h2 id="modal-title"></h2>
          <p id="modal-desc"></p>
          <div class="modal-price" id="modal-price"></div>
          <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
            <button class="btn btn-primary" type="button" id="modal-add-btn">Add to Cart</button>
            <button class="btn btn-ghost" type="button" id="modal-reset-btn">Reset Angle</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modalEl);

    const frame = modalEl.querySelector("#modal-3d-frame");
    const slider = modalEl.querySelector("#modal-angle-slider");
    const closeBtn = modalEl.querySelector("#modal-close-btn");
    const resetBtn = modalEl.querySelector("#modal-reset-btn");

    let currentRotY = 0;
    let currentRotX = 0;
    let dragging = false;
    let startX = 0;
    let startY = 0;

    function applyTransform() {
      frame.style.transform = `perspective(1000px) rotateX(${currentRotX}deg) rotateY(${currentRotY}deg) scale(1.03)`;
      slider.value = String(Math.round(Math.max(-35, Math.min(35, currentRotY))));
    }

    function resetAngle() {
      currentRotX = 0;
      currentRotY = 0;
      applyTransform();
    }

    frame.addEventListener("pointerdown", (e) => {
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      frame.setPointerCapture(e.pointerId);
    });

    frame.addEventListener("pointermove", (e) => {
      if (dragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        startX = e.clientX;
        startY = e.clientY;
        currentRotY = Math.max(-40, Math.min(40, currentRotY + dx * 0.35));
        currentRotX = Math.max(-25, Math.min(25, currentRotX - dy * 0.3));
        applyTransform();
      } else if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const rect = frame.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        currentRotY = x * 32;
        currentRotX = -y * 22;
        applyTransform();
      }
    });

    frame.addEventListener("pointerup", () => { dragging = false; });
    frame.addEventListener("pointercancel", () => { dragging = false; });

    slider.addEventListener("input", () => {
      currentRotY = Number(slider.value);
      applyTransform();
    });

    resetBtn.addEventListener("click", resetAngle);

    function closeModal() {
      modalEl.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    closeBtn.addEventListener("click", closeModal);
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalEl.classList.contains("is-open")) closeModal();
    });

    modalEl._resetAngle = resetAngle;
    modalEl._close = closeModal;
    return modalEl;
  }

  function openDish3D(id) {
    const item = MENU.find((m) => m.id === id);
    if (!item) return;
    const m = ensureModal();
    m.querySelector("#modal-img").src = item.image;
    m.querySelector("#modal-img").alt = item.name;
    m.querySelector("#modal-cat").textContent = `${item.category} · ${item.tag}`;
    m.querySelector("#modal-title").textContent = item.name;
    m.querySelector("#modal-desc").textContent = item.description;
    m.querySelector("#modal-price").textContent = formatINR(item.price);

    const addBtn = m.querySelector("#modal-add-btn");
    if (addBtn) {
      clearTimeout(addBtn._feedbackTimer);
      addBtn.textContent = "Add to Cart";
      addBtn.onclick = () => {
        addToCart(item.id);
        addBtn.textContent = "Added!";
        clearTimeout(addBtn._feedbackTimer);
        addBtn._feedbackTimer = setTimeout(() => { addBtn.textContent = "Add to Cart"; }, 900);
      };
    }

    m._resetAngle();
    m.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  /* Reusable Dish Card */
  function dishCardHTML(item) {
    return `
      <article class="dish-card reveal" data-tilt>
        <div class="dish-glare" aria-hidden="true"></div>
        <div class="dish-media" data-view-id="${escapeHTML(item.id)}">
          <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy">
          <div class="dish-media-top">
            <span class="dish-category-tag">${escapeHTML(item.tag)}</span>
            <button class="dish-3d-btn" type="button" data-view-id="${escapeHTML(item.id)}" aria-label="Open 3D view for ${escapeHTML(item.name)}">3D View</button>
          </div>
          <span class="dish-media-cat">${escapeHTML(item.category)}</span>
        </div>
        <div class="dish-body">
          <h3 class="dish-title">${escapeHTML(item.name)}</h3>
          <p class="dish-desc">${escapeHTML(item.description)}</p>
          <div class="dish-footer">
            <span class="dish-price">${formatINR(item.price)}</span>
            <button class="btn btn-primary btn-sm" type="button" data-add-id="${escapeHTML(item.id)}">Add</button>
          </div>
        </div>
      </article>
    `;
  }

  function bindCardActions(scope) {
    scope.querySelectorAll("[data-add-id]").forEach((btn) => {
      if (!btn.dataset.origLabel) {
        btn.dataset.origLabel = btn.textContent;
      }
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-add-id");
        addToCart(id);
        const orig = btn.dataset.origLabel || "Add";
        clearTimeout(btn._feedbackTimer);
        btn.textContent = "Added";
        btn.classList.remove("btn-primary");
        btn.classList.add("btn-espresso");
        btn._feedbackTimer = setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove("btn-espresso");
          btn.classList.add("btn-primary");
        }, 900);
      });
    });

    scope.querySelectorAll("[data-view-id]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        openDish3D(el.getAttribute("data-view-id"));
      });
    });

    bind3DTilt(scope);
    initScrollReveal();
  }

  /* Page: Home */
  function initHomePage() {
    const featuredEl = document.getElementById("featured-dishes");
    if (!featuredEl) return;
    const featured = MENU.filter((m) => m.featured);
    featuredEl.innerHTML = featured.map(dishCardHTML).join("");
    bindCardActions(featuredEl);
    initHero3D();
  }

  /* Page: Menu */
  function initMenuPage() {
    const container = document.getElementById("menu-sections");
    const pillsEl = document.getElementById("menu-pills");
    if (!container) return;

    if (pillsEl) {
      pillsEl.innerHTML = CATEGORIES.map((cat) => {
        const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        return `<a class="menu-pill" href="#${slug}">${escapeHTML(cat)}</a>`;
      }).join("");
    }

    container.innerHTML = CATEGORIES.map((cat) => {
      const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const items = MENU.filter((m) => m.category === cat);
      return `
        <section class="menu-group" id="${slug}">
          <div class="menu-group-head reveal">
            <h2>${escapeHTML(cat)}</h2>
            <span class="menu-group-count">${items.length} item${items.length === 1 ? "" : "s"}</span>
          </div>
          <div class="card-grid">
            ${items.map(dishCardHTML).join("")}
          </div>
        </section>
      `;
    }).join("");

    bindCardActions(container);
  }

  /* Page: Cart */
  function initCartPage() {
    const root = document.getElementById("cart-root");
    if (!root) return;

    function render() {
      const items = getCartDetailed();
      if (items.length === 0) {
        root.innerHTML = `
          <div class="empty-state">
            <h2>Your cart is empty</h2>
            <p>Pick a specialty coffee, plate of momos, or late-night quick bite from our menu.</p>
            <a class="btn btn-primary" href="menu.html">Browse Menu</a>
          </div>
        `;
        return;
      }

      const subtotal = getCartSubtotal();
      const rowsHTML = items.map((item) => `
        <div class="cart-item">
          <img class="cart-thumb" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">
          <div>
            <div class="cart-item-title">${escapeHTML(item.name)}</div>
            <div class="cart-item-meta">${escapeHTML(item.category)} · ${formatINR(item.price)} each</div>
          </div>
          <div class="cart-item-controls">
            <div class="qty-control" aria-label="Quantity for ${escapeHTML(item.name)}">
              <button class="qty-btn" type="button" data-dec="${escapeHTML(item.id)}" aria-label="Decrease quantity">−</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn" type="button" data-inc="${escapeHTML(item.id)}" aria-label="Increase quantity">+</button>
            </div>
            <button class="remove-btn" type="button" data-remove="${escapeHTML(item.id)}">Remove</button>
          </div>
          <div class="cart-line-total">${formatINR(item.lineTotal)}</div>
        </div>
      `).join("");

      root.innerHTML = `
        <div class="split-layout">
          <div class="panel">
            <h2>Your Items (${getCartCount()})</h2>
            <div class="cart-list">${rowsHTML}</div>
            <div style="margin-top:1.15rem;">
              <a class="btn btn-ghost btn-sm" href="menu.html">← Add more items</a>
            </div>
          </div>
          <aside class="panel">
            <h2>Order Summary</h2>
            <div class="summary-rows">
              <div class="summary-row">
                <span>Subtotal</span>
                <span>${formatINR(subtotal)}</span>
              </div>
              <div class="summary-row">
                <span>Pickup / Dine-in fee</span>
                <span>₹0</span>
              </div>
              <div class="summary-row">
                <span>Delivery (demo sample)</span>
                <span>${formatINR(DELIVERY_FEE)}</span>
              </div>
              <div class="summary-row summary-row--total">
                <span>Estimated Subtotal</span>
                <span>${formatINR(subtotal)}</span>
              </div>
            </div>
            <p class="summary-note">Final demo fee is added at checkout if you choose Delivery (sample charge for Thoothukudi).</p>
            <a class="btn btn-primary btn-block" href="checkout.html">Proceed to Checkout</a>
          </aside>
        </div>
      `;

      root.querySelectorAll("[data-inc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          updateQty(btn.getAttribute("data-inc"), 1);
          render();
        });
      });

      root.querySelectorAll("[data-dec]").forEach((btn) => {
        btn.addEventListener("click", () => {
          updateQty(btn.getAttribute("data-dec"), -1);
          render();
        });
      });

      root.querySelectorAll("[data-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          removeFromCart(btn.getAttribute("data-remove"));
          showToast("Item removed from cart");
          render();
        });
      });
    }

    render();
    return render;
  }

  /* Page: Checkout */
  function initCheckoutPage() {
    const form = document.getElementById("checkout-form");
    const summaryEl = document.getElementById("checkout-summary");
    const layoutEl = document.getElementById("checkout-layout");
    const successEl = document.getElementById("checkout-success");
    const emptyEl = document.getElementById("checkout-empty");
    const recentEl = document.getElementById("recent-orders");
    const errorEl = document.getElementById("checkout-error");
    if (!form || !summaryEl || !layoutEl || !successEl || !emptyEl) return null;

    const deliveryWrap = document.getElementById("delivery-address-wrap");
    const deliveryAreaSelect = document.getElementById("delivery-area");
    const deliveryInput = document.getElementById("customer-address");
    const dineinWrap = document.getElementById("dinein-note-wrap");
    const dineinInput = document.getElementById("table-note");
    const nameInput = document.getElementById("customer-name");
    const phoneInput = document.getElementById("customer-phone");

    function clearFormError() {
      if (errorEl) {
        errorEl.hidden = true;
        errorEl.textContent = "";
      }
      [nameInput, phoneInput, deliveryAreaSelect, deliveryInput].forEach((el) => {
        if (el) el.removeAttribute("aria-invalid");
      });
    }

    function showFormError(message, field) {
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.hidden = false;
      } else {
        showToast(message);
      }
      if (field) {
        field.setAttribute("aria-invalid", "true");
        field.focus();
      }
    }

    [nameInput, phoneInput, deliveryAreaSelect, deliveryInput].forEach((el) => {
      if (!el) return;
      el.addEventListener("input", () => {
        if (el.getAttribute("aria-invalid") === "true") {
          el.removeAttribute("aria-invalid");
        }
      });
      el.addEventListener("change", () => {
        if (el.getAttribute("aria-invalid") === "true") {
          el.removeAttribute("aria-invalid");
        }
      });
    });

    function getSelectedMode() {
      const checked = form.querySelector('input[name="fulfillment"]:checked');
      return checked ? checked.value : "pickup";
    }

    function syncFulfillmentUI() {
      const mode = getSelectedMode();
      form.querySelectorAll(".option-card").forEach((card) => {
        const input = card.querySelector('input[type="radio"]');
        card.classList.toggle("is-selected", Boolean(input && input.checked));
      });

      if (mode === "delivery") {
        if (deliveryWrap) deliveryWrap.hidden = false;
        if (deliveryInput) deliveryInput.required = true;
        if (deliveryAreaSelect) deliveryAreaSelect.required = true;
        if (dineinWrap) dineinWrap.hidden = true;
        if (dineinInput) dineinInput.required = false;
      } else if (mode === "dine-in") {
        if (deliveryWrap) deliveryWrap.hidden = true;
        if (deliveryInput) deliveryInput.required = false;
        if (deliveryAreaSelect) deliveryAreaSelect.required = false;
        if (dineinWrap) dineinWrap.hidden = false;
        if (dineinInput) dineinInput.required = false;
      } else {
        if (deliveryWrap) deliveryWrap.hidden = true;
        if (deliveryInput) deliveryInput.required = false;
        if (deliveryAreaSelect) deliveryAreaSelect.required = false;
        if (dineinWrap) dineinWrap.hidden = true;
        if (dineinInput) dineinInput.required = false;
      }
      renderSummary();
    }

    function renderSummary() {
      const items = getCartDetailed();
      if (items.length === 0) {
        layoutEl.hidden = true;
        emptyEl.hidden = false;
        return;
      }
      layoutEl.hidden = false;
      emptyEl.hidden = true;

      const subtotal = getCartSubtotal();
      const mode = getSelectedMode();
      const fee = mode === "delivery" ? DELIVERY_FEE : 0;
      const total = subtotal + fee;

      const lines = items.map((item) => `
        <div class="summary-row">
          <span>${escapeHTML(item.name)} × ${item.qty}</span>
          <span>${formatINR(item.lineTotal)}</span>
        </div>
      `).join("");

      const feeLabel =
        mode === "delivery"
          ? "Delivery fee (sample charge for Thoothukudi)"
          : mode === "dine-in"
          ? "Dine-in charge"
          : "Pickup charge";

      summaryEl.innerHTML = `
        <div class="summary-rows">
          ${lines}
          <div class="summary-row" style="border-top:1px dashed var(--line);padding-top:0.65rem;">
            <span>Subtotal</span>
            <span>${formatINR(subtotal)}</span>
          </div>
          <div class="summary-row">
            <span>${feeLabel}</span>
            <span>${formatINR(fee)}</span>
          </div>
          <div class="summary-row summary-row--total">
            <span>Demo Total</span>
            <span>${formatINR(total)}</span>
          </div>
        </div>
        <p class="summary-note">Local preview only — no real payment or kitchen ticket is created.</p>
      `;
    }

    function renderRecentOrders() {
      if (!recentEl) return;
      const orders = readOrders();
      if (orders.length === 0) {
        recentEl.innerHTML = "";
        return;
      }
      const rows = orders.slice(0, 5).map((o) => {
        const parsedDate = o.createdAt ? new Date(o.createdAt) : null;
        const dateLabel = parsedDate && !Number.isNaN(parsedDate.getTime())
          ? parsedDate.toLocaleString("en-IN")
          : "Unknown date";
        return `
        <div class="order-row">
          <div>
            <strong>${escapeHTML(o.orderNumber || "Order")}</strong> · ${escapeHTML(o.customerName || "Guest")} (${escapeHTML(o.modeLabel || "")})
            <div class="field-hint">${escapeHTML(dateLabel)} · ${o.items.length} item(s)</div>
          </div>
          <strong>${formatINR(o.total || 0)}</strong>
        </div>
      `;
      }).join("");

      recentEl.innerHTML = `
        <div class="panel recent-orders">
          <h2 style="font-size:1.2rem;">Recent Local Preview Orders</h2>
          ${rows}
        </div>
      `;
    }

    form.querySelectorAll('input[name="fulfillment"]').forEach((radio) => {
      radio.addEventListener("change", syncFulfillmentUI);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearFormError();

      const items = getCartDetailed();
      if (items.length === 0) {
        renderSummary();
        showFormError("Your cart is empty. Add an item before placing an order.");
        return;
      }

      const name = nameInput ? nameInput.value.trim() : "";
      const phone = phoneInput ? phoneInput.value.trim() : "";
      const phoneDigits = phone.replace(/\D/g, "");
      const mode = getSelectedMode();
      const deliveryArea = deliveryAreaSelect ? deliveryAreaSelect.value.trim() : "";
      const address = deliveryInput ? deliveryInput.value.trim() : "";
      const tableNote = dineinInput ? dineinInput.value.trim() : "";

      if (!name) {
        showFormError("Please enter your name.", nameInput);
        return;
      }
      if (!phone) {
        showFormError("Please enter your phone number.", phoneInput);
        return;
      }
      if (phoneDigits.length < 7) {
        showFormError("Please enter a valid phone number (at least 7 digits).", phoneInput);
        return;
      }
      if (mode === "delivery") {
        if (deliveryAreaSelect && !deliveryArea) {
          showFormError("Please select an area inside Thoothukudi.", deliveryAreaSelect);
          return;
        }
        if (!address) {
          showFormError("Please enter your delivery address inside Thoothukudi.", deliveryInput);
          return;
        }
      }

      const subtotal = getCartSubtotal();
      const fee = mode === "delivery" ? DELIVERY_FEE : 0;
      const total = subtotal + fee;
      const modeLabel =
        mode === "delivery"
          ? "Delivery (Inside Thoothukudi)"
          : mode === "dine-in"
          ? "Dine-in (In Shop)"
          : "Pickup (In Shop)";
      const fullAddress =
        mode === "delivery"
          ? (deliveryArea ? `${deliveryArea} — ${address}` : address)
          : "";

      const order = saveOrder({
        orderNumber: generateOrderNumber(),
        createdAt: new Date().toISOString(),
        customerName: name,
        phone,
        mode,
        modeLabel,
        address: fullAddress,
        tableNote: mode === "dine-in" ? tableNote : "",
        items: items.map((i) => ({ id: i.id, name: i.name, qty: i.qty, price: i.price, lineTotal: i.lineTotal })),
        subtotal,
        fee,
        total
      });

      clearCart();
      layoutEl.hidden = true;
      emptyEl.hidden = true;
      successEl.hidden = false;

      const extraDetail =
        order.mode === "delivery"
          ? `<p><strong>Delivery Address:</strong> ${escapeHTML(order.address)}</p>`
          : order.mode === "dine-in" && order.tableNote
          ? `<p><strong>Table Note:</strong> ${escapeHTML(order.tableNote)}</p>`
          : "";

      successEl.innerHTML = `
        <div class="success-banner">
          <h2>Preview Order Saved in Browser</h2>
          <p>This is a local demo preview only. No payment was collected and nothing was sent to a server or kitchen.</p>
          <div class="order-number">${escapeHTML(order.orderNumber)}</div>
          <p><strong>Name:</strong> ${escapeHTML(order.customerName)} · <strong>Phone:</strong> ${escapeHTML(order.phone)}</p>
          <p><strong>Fulfillment:</strong> ${escapeHTML(order.modeLabel)} · <strong>Demo Total:</strong> ${formatINR(order.total)}</p>
          ${extraDetail}
          <div style="margin-top:1.25rem;display:flex;flex-wrap:wrap;gap:0.75rem;">
            <a class="btn btn-espresso" href="menu.html">Order Again</a>
            <a class="btn btn-outline" href="index.html">Back to Home</a>
          </div>
        </div>
      `;
      renderRecentOrders();
      successEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    syncFulfillmentUI();
    renderRecentOrders();
    return { renderSummary, renderRecentOrders };
  }

  /* Page: Contact */
  function initContactPage() {
    const form = document.getElementById("contact-form");
    const confirmation = document.getElementById("contact-confirmation");
    if (!form || !confirmation) return;

    const nameEl = document.getElementById("contact-name");
    const emailEl = document.getElementById("contact-email");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = nameEl ? nameEl.value.trim() : "";
      const email = emailEl ? emailEl.value.trim() : "";
      confirmation.hidden = false;
      confirmation.innerHTML = `
        <div class="success-banner">
          <h3>Message Preview Confirmed</h3>
          <p style="margin-bottom:0;">Thanks, <strong>${escapeHTML(name || "guest")}</strong>. This demo form only confirms on this page and did not send anything to a server${email ? ` (email noted: ${escapeHTML(email)})` : ""}.</p>
        </div>
      `;
      form.reset();
    });
  }

  /* Boot */
  document.addEventListener("DOMContentLoaded", () => {
    injectHeader();
    injectFooter();
    initHomePage();
    initMenuPage();
    const rerenderCart = initCartPage();
    const checkoutApi = initCheckoutPage();
    initContactPage();
    bind3DTilt(document);
    initScrollReveal();

    window.addEventListener("storage", (e) => {
      if (e.key === CART_KEY || e.key === null) {
        updateCartBadge(false);
        if (typeof rerenderCart === "function") rerenderCart();
        if (checkoutApi) checkoutApi.renderSummary();
      }
      if (e.key === ORDERS_KEY || e.key === null) {
        if (checkoutApi) checkoutApi.renderRecentOrders();
      }
    });
  });
})();
