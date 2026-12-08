(function () {
  "use strict";

  var storageKey = "vinfast-demo-cart";
  var cart = [];
  var root;

  // Định dạng giá và đọc/ghi dữ liệu giỏ hàng trong trình duyệt.
  function formatPrice(value) {
    return new Intl.NumberFormat("vi-VN").format(value) + " ₫";
  }

  function readStoredCart() {
    try {
      var saved = localStorage.getItem(storageKey);
      if (!saved) return [];
      var parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error("Giỏ hàng lưu trữ không đúng định dạng.");
      return parsed.filter(function (item) {
        return item && typeof item.id === "string" && typeof item.name === "string" &&
          (item.price === null || (Number.isFinite(item.price) && item.price >= 0)) && Number.isInteger(item.quantity) && item.quantity > 0;
      });
    } catch (error) {
      console.error("Không thể đọc giỏ hàng đã lưu:", error);
      return [];
    }
  }

  function persistCart() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart));
      return true;
    } catch (error) {
      console.error("Không thể lưu giỏ hàng trong trình duyệt:", error);
      return false;
    }
  }

  function findProductInfo(item) {
    var catalogs = window.siteProducts || {};
    var names = Object.keys(catalogs);
    for (var i = 0; i < names.length; i += 1) {
      var catalog = names[i];
      var products = catalogs[catalog];
      if (!Array.isArray(products)) continue;
      var product = products.find(function (entry) { return entry.id === item.id; });
      if (product) return { catalog: catalog, product: product };
    }
    return { catalog: item.catalog || "", product: item };
  }

  function imageSource(image) {
    if (!image) return "";
    if (/^(?:[a-z]+:)?\/\//i.test(image) || image.charAt(0) === "/" || image.indexOf("assets/") === 0) return image;
    return window.siteAsset ? window.siteAsset("assets/images/" + image) : "../assets/images/" + image;
  }
  function itemCount() {
    return cart.reduce(function (total, item) {
      return total + item.quantity;
    }, 0);
  }

  function announceStorageError() {
    if (!root) return;
    var message = root.querySelector("[data-cart-storage-message]");
    if (message) message.textContent = "Không thể lưu giỏ hàng trên trình duyệt này. Giỏ hàng chỉ còn trong phiên hiện tại.";
  }

  function render() {
    if (!root) return;
    var list = root.querySelector("[data-cart-items]");
    var count = itemCount();
    document.querySelectorAll("[data-cart-count]").forEach(function (node) {
      node.textContent = String(count);
    });
    list.replaceChildren();

    if (!cart.length) {
      var empty = document.createElement("p");
      empty.className = "cart-empty";
      empty.textContent = "Giỏ hàng của bạn đang trống.";
      list.append(empty);
    } else {
      cart.forEach(function (item) {
        var row = document.createElement("article");
        row.className = "cart-item";
        row.innerHTML = [
          '<span class="cart-item-thumb" aria-hidden="true">ẢNH</span>',
          '<div>',
          '<h3 class="cart-item-name"></h3>',
          '<span class="cart-item-price"></span>',
          '<div class="cart-quantity">',
          '<button type="button" data-cart-action="decrease" aria-label="Giảm số lượng">−</button>',
          '<span></span>',
          '<button type="button" data-cart-action="increase" aria-label="Tăng số lượng">+</button>',
          '</div>',
          '</div>',
          '<button class="cart-remove" type="button" data-cart-action="remove" aria-label="Xóa sản phẩm">×</button>'
        ].join("");
        row.dataset.id = item.id;
        var productInfo = findProductInfo(item);
        var image = item.image || (productInfo.product && productInfo.product.image);
        var thumb = row.querySelector(".cart-item-thumb");
        if (image) {
          var productImage = document.createElement("img");
          productImage.src = imageSource(image);
          productImage.alt = item.name;
          productImage.loading = "lazy";
          thumb.removeAttribute("aria-hidden");
          thumb.replaceChildren(productImage);
        }
        row.querySelector(".cart-item-name").textContent = item.name;
        row.querySelector(".cart-item-price").textContent = item.price === null ? "Liên hệ" : formatPrice(item.price);
        row.querySelector(".cart-quantity span").textContent = String(item.quantity);
        list.append(row);
      });
    }

    var total = cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
    root.querySelector("[data-cart-total]").textContent = cart.some(function (item) { return item.price === null; }) ? "Liên hệ" : formatPrice(total);
  }

  // Mở/đóng ngăn giỏ hàng và cập nhật danh sách sản phẩm.
  function setOpen(open) {
    if (!root) return;
    var overlay = root.querySelector(".cart-overlay");
    overlay.classList.toggle("is-open", open);
    overlay.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("cart-is-open", open);
    if (open) root.querySelector(".cart-close").focus();
  }

  function add(product) {
    var price = Number.isFinite(product.price) && product.price >= 0 ? product.price : null;
    var productInfo = findProductInfo(product);
    var image = product.image || (productInfo.product && productInfo.product.image) || "";
    var catalog = productInfo.catalog || product.catalog || "";
    var existing = cart.find(function (item) { return item.id === product.id; });
    if (existing) {
      existing.quantity += 1;
      if (existing.price === null && price !== null) existing.price = price;
      if (!existing.image) existing.image = image;
      if (!existing.catalog) existing.catalog = catalog;
    } else cart.push({ id: product.id, name: product.name, price: price, image: image, catalog: catalog, quantity: 1 });
    var saved = persistCart();
    var message = root && root.querySelector("[data-cart-checkout-message]");
    if (message) message.textContent = "";
    render();
    if (!saved) announceStorageError();
    setOpen(true);
  }
  function updateItem(id, action) {
    var item = cart.find(function (entry) { return entry.id === id; });
    if (!item) return;
    if (action === "increase") item.quantity += 1;
    if (action === "decrease") item.quantity -= 1;
    if (action === "remove" || item.quantity <= 0) {
      cart = cart.filter(function (entry) {
        return entry.id !== id;
      });
    }
    if (!persistCart()) announceStorageError();
    render();
  }

  function checkout() {
    var message = root && root.querySelector("[data-cart-checkout-message]");
    if (!cart.length) {
      if (message) message.textContent = "Giỏ hàng đang trống.";
      return;
    }
    var user = window.siteCurrentUser;
    if (!user || !user.email) {
      if (message) message.textContent = "Vui lòng đăng nhập tài khoản khách hàng để lưu đơn hàng.";
      setOpen(false);
      window.location.href = window.siteRoute ? window.siteRoute("account") : "tai-khoan-khach-hang.html";
      return;
    }
    if (user.role === "admin") {
      if (message) message.textContent = "Tài khoản quản trị không thể tạo đơn mua hàng.";
      return;
    }
    try {
      var orders = JSON.parse(localStorage.getItem("vinfast-demo-orders") || "[]");
      if (!Array.isArray(orders)) orders = [];
      var createdAt = new Date();
      var items = cart.map(function (item) {
        var productInfo = findProductInfo(item);
        return {
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image || (productInfo.product && productInfo.product.image) || "",
          catalog: item.catalog || productInfo.catalog || "",
          quantity: item.quantity
        };
      });
      var hasQuoteItem = items.some(function (item) { return item.price === null; });
      var order = {
        id: "VF-" + createdAt.getTime(),
        email: user.email,
        userId: user.id || user.username || user.email,
        customerName: user.name || user.username || "Khách hàng",
        model: items.map(function (item) { return item.name + " × " + item.quantity; }).join(", "),
        items: items,
        total: hasQuoteItem ? null : items.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0),
        date: createdAt.toLocaleDateString("vi-VN"),
        time: createdAt.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
        status: "Đã tiếp nhận",
        type: "cart"
      };
      orders.push(order);
      localStorage.setItem("vinfast-demo-orders", JSON.stringify(orders));
      cart = [];
      var savedCart = persistCart();
      render();
      if (message) message.textContent = savedCart
        ? "Đã lưu đơn hàng " + order.id + " vào lịch sử tài khoản."
        : "Đơn hàng đã lưu. Không thể làm trống giỏ hàng trên thiết bị này.";
      window.dispatchEvent(new Event("vinfast:ordersChanged"));
    } catch (error) {
      if (message) message.textContent = "Không thể lưu đơn hàng trên trình duyệt này.";
    }
  }
  // Gắn giao diện giỏ hàng và các sự kiện tương tác.
  function mount() {
    root = document.querySelector("[data-cart-root]");
    if (!root) return;
    cart = readStoredCart();
    root.innerHTML = [
      '<div class="cart-overlay" aria-hidden="true">',
      '<section class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">',
      '<div class="cart-heading">',
      '<h2 id="cart-title">Giỏ hàng</h2>',
      '<button class="cart-close" type="button" aria-label="Đóng giỏ hàng">×</button>',
      '</div>',
      '<div class="cart-items" data-cart-items></div>',
      '<div class="cart-total">',
      '<div class="cart-total-row">',
      '<strong>Tạm tính</strong>',
      '<strong data-cart-total>0 ₫</strong>',
      '</div>',
      '<p>Đơn hàng được lưu trong lịch sử tài khoản trên thiết bị này.</p>',
      '<button class="button button-primary cart-checkout-button" type="button" data-cart-checkout>Xác nhận đơn hàng</button>',
      '<p class="cart-checkout-message" data-cart-checkout-message role="status" aria-live="polite"></p>',      '<p class="cart-storage-message" data-cart-storage-message></p>',
      '</div>',
      '</section>',
      '</div>'
    ].join("");
    render();

    document.addEventListener("click", function (event) {
      var checkoutButton = event.target.closest("[data-cart-checkout]");
      if (checkoutButton) { checkout(); return; }
      var openButton = event.target.closest("[data-cart-open]");
      if (openButton) {
        setOpen(true);
        return;
      }
      if (event.target.closest(".cart-close")) {
        setOpen(false);
        return;
      }
      var overlay = event.target.closest(".cart-overlay");
      if (overlay && event.target === overlay) {
        setOpen(false);
        return;
      }
      var action = event.target.closest("[data-cart-action]");
      if (action) {
        updateItem(action.closest(".cart-item").dataset.id, action.dataset.cartAction);
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && root.querySelector(".cart-overlay.is-open")) setOpen(false);
    });
  }

  window.EvCart = { mount: mount, add: add, checkout: checkout };
}());
