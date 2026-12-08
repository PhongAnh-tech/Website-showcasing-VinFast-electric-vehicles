(function () {
  "use strict";

  var routeFiles = { home: "trang-chu.html", about: "gioi-thieu.html", cars: "danh-muc-o-to.html", bikes: "danh-muc-xe-may-dien.html", accessories: "phu-kien.html", aftersales: "dich-vu-hau-mai.html", charging: "pin-va-tram-sac.html", "car-charging": "pin-va-sac-o-to-dien.html", "bike-charging": "pin-va-sac-xe-may-dien.html", energy: "luu-tru-nang-luong.html", account: "tai-khoan-khach-hang.html", admin: "quan-tri.html", "test-drive": "dang-ky-lai-thu.html" };
  function routeUrl(page) { return routeFiles[page] || page + ".html"; }
  function assetUrl(path) { return "../" + path; }
  window.siteRoute = routeUrl;
  window.siteAsset = assetUrl;

  // Điều hướng chính và tên hiển thị của từng trang.
  var navItems = [
    { key: "about", label: "Giới thiệu", href: "gioi-thieu.html" },
    { key: "cars", label: "Ô tô", href: "danh-muc-o-to.html" },
    { key: "bikes", label: "Xe máy điện", href: "danh-muc-xe-may-dien.html" },
    { key: "accessories", label: "Phụ kiện xe", href: "phu-kien.html" },
    { key: "aftersales", label: "Dịch vụ hậu mãi", href: "dich-vu-hau-mai.html" },
    { key: "charging", label: "Pin và trạm sạc", href: "pin-va-tram-sac.html" },
    { key: "energy", label: "Lưu trữ năng lượng", href: "luu-tru-nang-luong.html" }
  ];

  var pageTitles = {
    home: "Trang chủ",
    about: "Giới thiệu",
    cars: "Ô tô",
    bikes: "Xe máy điện",
    accessories: "Phụ kiện xe",
    aftersales: "Dịch vụ hậu mãi",
    charging: "Pin và trạm sạc",
    "car-charging": "Pin và trạm sạc ô tô điện",
    "bike-charging": "Pin và trạm sạc xe máy điện",
    energy: "Lưu trữ và năng lượng",
    account: "Tài khoản",
    "test-drive": "Đăng ký lái thử",
    admin: "Quản trị hệ thống"
  };

  var storageKeys = {
    users: "vinfast-demo-users",
    session: "vinfast-demo-session",
    bookings: "vinfast-demo-bookings"
  };

  function safeRead(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed === null ? fallback : parsed;
    } catch (error) {
      console.warn("Không thể đọc dữ liệu localStorage:", error);
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn("Không thể lưu dữ liệu localStorage:", error);
      return false;
    }
  }

  // Dựng phần đầu trang và chân trang dùng chung cho toàn bộ các trang.
  function renderSharedLayout() {
    var page = document.body.dataset.page;
    var header = document.querySelector("[data-site-header]");
    if (header) {
      var links = navItems.map(function (item) {
        var current = page === item.key ? ' aria-current="page"' : "";
        return '<a href="' + item.href + '"' + current + ">" + item.label + "</a>";
      }).join("");
      header.className = "site-header";
      header.innerHTML = [
        '<div class="header-inner">',
        '<a class="brand" href="trang-chu.html" aria-label="VinFast - Trang chủ">',
        '<img class="brand-logo" src="' + assetUrl("assets/images/vinfast-logo.png") + '" alt="VINFAST">',
        '</a>',
        '<nav class="primary-nav" data-primary-nav aria-label="Điều hướng chính">',
        links,
        '</nav>',
        '<div class="header-actions">',
        '<div class="header-account-menu" data-account-menu-root>',
        '<a class="header-account" href="tai-khoan-khach-hang.html" data-account-menu-toggle aria-expanded="false" aria-label="Tài khoản"><span class="account-avatar-small" data-account-avatar aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="3.5"></circle><path d="M5 21a7 7 0 0 1 14 0"></path></svg></span><span data-account-label hidden></span></a>',
        '<div class="account-menu-popover" data-account-menu hidden></div>',
        '</div>',
        '<a class="button button-primary header-drive" href="dang-ky-lai-thu.html">Đăng ký lái thử</a>',
        '<button class="menu-toggle" type="button" data-menu-toggle aria-label="Mở menu" aria-expanded="false">',
        '<span></span><span></span><span></span>',
        '</button>',
        '</div>',
        '</div>'
      ].join("");
    }

    var footer = document.querySelector("[data-site-footer]");
    if (footer) {
      footer.className = "site-footer";
      footer.innerHTML = [
        '<section class="footer-newsletter" data-footer-newsletter hidden>',
        '<div class="footer-newsletter-content">',
        '<h2>Đăng ký nhận thông tin</h2>',
        '<p>Đăng ký nhận thông tin chương trình khuyến mãi, dịch vụ VinFast.</p>',
        '<form class="footer-newsletter-form" data-newsletter-form>',
        '<label class="visually-hidden" for="footer-newsletter-email">Email của bạn</label>',
        '<input id="footer-newsletter-email" name="email" type="email" autocomplete="email" placeholder="Nhập email của bạn" required>',
        '<button type="submit">ĐĂNG KÝ</button>',
        '</form>',
        '<p class="footer-newsletter-privacy">Bằng cách đăng ký, Quý khách xác nhận đã đọc, hiểu và đồng ý với Chính sách Quyền riêng tư của VinFast.</p>',
        '<p class="footer-newsletter-message" data-newsletter-message role="status" aria-live="polite"></p>',
        '</div>',
        '</section>',
        '<div class="footer-content">',
        '<section class="footer-company">',
        '<a class="brand footer-brand" href="trang-chu.html">',
        '<img class="brand-logo" src="' + assetUrl("assets/images/vinfast-logo.png") + '" alt="VINFAST">',
        '</a>',
        '<p>Công ty Cổ phần VinFast Việt Nam</p>',
        '<p><strong>MST/MSDN:</strong> 0202357718 do Sở Tài Chính Thành phố Hải Phòng cấp lần đầu ngày 19/06/2026 và các lần thay đổi tiếp theo.</p>',
        '<p><strong>Địa chỉ trụ sở chính:</strong> Khu Kinh tế Đình Vũ - Cát Hải, Đảo Cát Hải, Đặc khu Cát Hải, Thành phố Hải Phòng, Việt Nam.</p>',
        '<p><strong>Người đại diện theo pháp luật:</strong> Thái Thị Thanh Hải.</p>',
        '<p><strong>Chức vụ:</strong> Chủ tịch Hội đồng quản trị.</p>',
        '</section>',
        '<nav class="footer-nav" aria-label="Liên kết VinFast">',
        '<h2>Về VinFast</h2>',
        '<a href="gioi-thieu.html">Về VinGroup</a>',
        '<a href="gioi-thieu.html">Tin tức</a>',
        '<a href="dich-vu-hau-mai.html">Showroom &amp; Đại lý</a>',
        '<a href="dich-vu-hau-mai.html">Điều khoản chính sách</a>',
        '<a href="gioi-thieu.html">Cơ hội nghề nghiệp</a>',
        '</nav>',
        '<section class="footer-contact">',
        '<h2>Dịch vụ khách hàng</h2>',
        '<a class="footer-contact-link" href="tel:1900232389"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2 11 11 0 0 0 3.4.5 1 1 0 0 1 1 1v3.4a1 1 0 0 1-1 1A18.8 18.8 0 0 1 2.9 3.8a1 1 0 0 1 1-1h3.4a1 1 0 0 1 1 1 11 11 0 0 0 .5 3.4 1 1 0 0 1-.2 1z"/></svg>1900 23 23 89 - Nhánh 1</a>',
        '<a class="footer-contact-link" href="mailto:support.vn@vinfastauto.com"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1m9 7 8-5H4z"/></svg>support.vn@vinfastauto.com</a>',
        '<h2>Speak-up hotline</h2>',
        '<a class="footer-contact-link" href="https://vinfast.ethicspoint.com/" target="_blank" rel="noreferrer">https://vinfast.ethicspoint.com/</a>',
        '<a class="footer-contact-link" href="mailto:v.speakup@vinfast.vn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1m9 7 8-5H4z"/></svg>v.speakup@vinfast.vn</a>',
        '<p class="footer-social-title">Kết nối với VinFast</p>',
        '<div class="footer-social-links">',
        '<a class="footer-social-link" href="https://www.facebook.com/VinFast" aria-label="Facebook VinFast" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8z"/></svg></a>',
        '<a class="footer-social-link" href="https://www.youtube.com/@VinFastOfficial" aria-label="YouTube VinFast" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7a3 3 0 0 0-2.1-2.1C19 4.4 12 4.4 12 4.4s-7 0-8.9.5A3 3 0 0 0 1 7a31 31 0 0 0-.5 5 31 31 0 0 0 .5 5 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5A3 3 0 0 0 23 17a31 31 0 0 0 .5-5 31 31 0 0 0-.5-5M10 15.4V8.6l6 3.4z"/></svg></a>',
        '</div>',
        '</section>',
        '</div>',
        '<div class="footer-bottom">',
        '<div class="footer-links">',
        '<span>Hệ sinh thái</span>',
        '<a href="trang-chu.html">VinHomes</a>',
        '<a href="trang-chu.html">Vinmec</a>',
        '<a href="trang-chu.html">Vinpearl</a>',
        '</div>',
        '<div class="footer-legal">',
        '<div class="footer-legal-badge"><span aria-hidden="true">✓</span><span>ĐÃ THÔNG BÁO<br> BỘ CÔNG THƯƠNG</span></div>',
        '<small>Website Thử Nghiệm</small>',
        '</div>',
        '<div class="footer-copyright"><span>VinFast. All rights reserved.</span><span>© Copyright 2026</span></div>',
        '</div>'
      ].join("");
    }
  }

  // Chuyển trang theo địa chỉ liên kết và điều khiển menu trên màn hình nhỏ.
  function setupNavigation() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var nav = document.querySelector("[data-primary-nav]");
    var views = document.querySelectorAll("[data-page-view]");

    function updatePage() {
      var requestedPage = window.location.hash.slice(1);
      var selectedView = views.length === 1 ? views[0] : requestedPage
        ? Array.from(views).find(function (view) { return view.dataset.pageView === requestedPage; })
        : document.querySelector('[data-page-view="home"]');
      if (!selectedView) return;
      var page = selectedView.dataset.pageView;
      if (page === "admin" && (!window.siteCurrentUser || window.siteCurrentUser.role !== "admin")) { window.location.href = routeUrl("account"); return; }
      var changed = document.body.dataset.page !== page;
      views.forEach(function (view) { view.hidden = view !== selectedView; });
      document.body.dataset.page = page;
      var siteFooter = document.querySelector("[data-site-footer]");
      if (siteFooter) {
        siteFooter.hidden = page === "account" && !window.siteCurrentUser;
        siteFooter.classList.toggle("has-home-newsletter", page === "home");
      }
      var homeNewsletter = document.querySelector("[data-footer-newsletter]");
      if (homeNewsletter) homeNewsletter.hidden = page !== "home";
      document.title = pageTitles[page] + " | VinFast";
      navItems.forEach(function (item) {
        var link = nav.querySelector('a[href="' + item.href + '"]');
        if (link) {
          if (page === item.key || (item.key === "charging" && (page === "car-charging" || page === "bike-charging"))) link.setAttribute("aria-current", "page");
          else link.removeAttribute("aria-current");
        }
      });
      var accountLink = document.querySelector(".header-account");
      var driveLink = document.querySelector(".header-drive");
      if (accountLink) {
        if (page === "account" || page === "admin") accountLink.setAttribute("aria-current", "page");
        else accountLink.removeAttribute("aria-current");
      }
      if (driveLink) {
        if (page === "test-drive") driveLink.setAttribute("aria-current", "page");
        else driveLink.removeAttribute("aria-current");
      }
      if (changed) window.scrollTo(0, 0);
    }

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") !== "true";
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
        nav.classList.toggle("is-open", open);
      });
      nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Mở menu");
        }
      });
    }
    window.addEventListener("hashchange", updatePage);
    updatePage();
  }

  // Trang chủ: chọn mẫu xe nổi bật.
  function setupHomeModelPicker() {
    var list = document.querySelector("[data-model-list]");
    if (!list) return;
    var featuredModelIds = ["vf8", "vf9", "vf-wild", "vf2", "vf8-new"];
    var carProducts = window.siteProducts.cars;
    var modelsByGroup = {
      personal: (function () {
        var curated = featuredModelIds.map(function (id) { return carProducts.find(function (product) { return product.id === id; }); }).filter(Boolean);
        return curated.concat(carProducts.filter(function (product) { return product.category === "personal" && featuredModelIds.indexOf(product.id) === -1; }));
      }()),
      service: carProducts.filter(function (product) { return product.category === "service"; })
    };    var modelSpecs = {
      "vf-wild": {
        type: "Bán tải điện",
        seats: "5 chỗ",
        range: "~1.000 km (NEDC)",
        rangeLabel: "Di chuyển",
        price: "860 triệu đồng"
      }
    };
    var activeIndexes = { personal: 2, service: 0 };
    var currentGroup = "personal";
    var title = document.querySelector("[data-featured-name]");
    var featuredVehicle = document.querySelector("[data-featured-vehicle]");
    var groupButtons = document.querySelectorAll("[data-model-group]");
    var featuredType = document.querySelector("[data-featured-type]");
    var featuredSeats = document.querySelector("[data-featured-seats]");
    var featuredRange = document.querySelector("[data-featured-range]");
    var featuredRangeLabel = document.querySelector("[data-featured-range-label]");
    var featuredPrice = document.querySelector("[data-featured-price]");

    function renderSpecs(model) {
      var specs = currentGroup === "personal" ? modelSpecs[model] : null;
      featuredType.textContent = specs ? specs.type : "Thông tin đang cập nhật";
      featuredSeats.textContent = specs ? specs.seats : "—";
      featuredRange.textContent = specs ? specs.range : "—";
      featuredRangeLabel.textContent = specs ? specs.rangeLabel : "Thông số đang cập nhật";
      featuredPrice.textContent = specs ? specs.price : "Đang cập nhật";
    }

    function render() {
      var models = modelsByGroup[currentGroup] || [];
      if (!models.length) {
        list.replaceChildren();
        document.querySelector("[data-model-prev]").disabled = true;
        document.querySelector("[data-model-next]").disabled = true;
        return;
      }
      var active = activeIndexes[currentGroup];
      list.replaceChildren();
      models.forEach(function (product, index) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "model-option" + (index === active ? " is-active" : "");
        button.textContent = currentGroup === "personal" && product.id === "vf-wild"
          ? "VF WILD"
          : product.name;
        button.setAttribute("aria-pressed", String(index === active));
        button.addEventListener("click", function () {
          activeIndexes[currentGroup] = index;
          render();
        });
        list.append(button);
      });
      var product = models[active];
      title.textContent = currentGroup === "personal" && product.id === "vf-wild"
        ? "VF WILD"
        : product.name;
      featuredVehicle.src = assetUrl("assets/images/" + product.image);
      featuredVehicle.alt = "Ô tô điện " + product.name;
      featuredVehicle.hidden = false;
      renderSpecs(product.id);
      document.querySelector("[data-model-prev]").disabled = models.length < 2;
      document.querySelector("[data-model-next]").disabled = models.length < 2;
    }

    groupButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        currentGroup = button.dataset.modelGroup;
        groupButtons.forEach(function (tab) {
          var selected = tab === button;
          tab.classList.toggle("is-active", selected);
          tab.setAttribute("aria-selected", String(selected));
        });
        render();
      });
    });
    document.querySelector("[data-model-prev]").addEventListener("click", function () {
      var models = modelsByGroup[currentGroup];
      activeIndexes[currentGroup] = (activeIndexes[currentGroup] + models.length - 1) % models.length;
      render();
    });
    document.querySelector("[data-model-next]").addEventListener("click", function () {
      var models = modelsByGroup[currentGroup];
      activeIndexes[currentGroup] = (activeIndexes[currentGroup] + 1) % models.length;
      render();
    });
    window.addEventListener("vinfast:refreshProducts", function () {
      carProducts = window.siteProducts.cars || [];
      var curated = featuredModelIds.map(function (id) { return carProducts.find(function (product) { return product.id === id; }); }).filter(Boolean);
      modelsByGroup.personal = curated.concat(carProducts.filter(function (product) { return product.category === "personal" && featuredModelIds.indexOf(product.id) === -1; }));
      modelsByGroup.service = carProducts.filter(function (product) { return product.category === "service"; });
      if (!modelsByGroup[currentGroup].length) currentGroup = modelsByGroup.personal.length ? "personal" : "service";
      if (activeIndexes[currentGroup] >= modelsByGroup[currentGroup].length) activeIndexes[currentGroup] = 0;
      groupButtons.forEach(function (button) {
        var selected = button.dataset.modelGroup === currentGroup;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-selected", String(selected));
      });
      render();
    });
    render();
  }

  // Trang chủ: chọn mẫu xe máy điện nổi bật theo phân khúc.
  function setupHomeBikeShowcase() {
    var list = document.querySelector("[data-bike-model-list]");
    var products = window.siteProducts && window.siteProducts.bikes;
    if (!list || !products || !products.length) return;

    var categoryOrder = {
      premium: ["verox", "viper", "kinet"],
      popular: ["evo-grand", "evo", "evo-lite", "evo-grand-lite", "evo-lite-neo", "plazz"]
    };
    var specifications = {
      kinet: { speed: "90", range: "145 km/lần sạc", extra: "5200", unit: "W", label: "Công suất tối đa" },
      viper: { speed: "70", range: "156 km/lần sạc", extra: "3000", unit: "W", label: "Công suất tối đa" },
      verox: { speed: "70", range: "262 km/lần sạc", extra: "—", unit: "", label: "Công suất tối đa" }
    };
    var currentGroup = "premium";
    var activeId = "kinet";
    var groupButtons = document.querySelectorAll("[data-bike-group]");
    var image = document.querySelector("[data-home-bike-image]");
    var name = document.querySelector("[data-home-bike-name]");
    var speed = document.querySelector("[data-home-bike-speed]");
    var speedUnit = document.querySelector("[data-home-bike-speed-unit]");
    var range = document.querySelector("[data-home-bike-range]");
    var extra = document.querySelector("[data-home-bike-extra]");
    var extraUnit = document.querySelector("[data-home-bike-extra-unit]");
    var extraLabel = document.querySelector("[data-home-bike-extra-label]");
    var price = document.querySelector("[data-home-bike-price]");
    var previous = document.querySelector("[data-bike-prev]");
    var next = document.querySelector("[data-bike-next]");

    function getGroupProducts() {
      var items = products.filter(function (product) {
        return product.category === currentGroup;
      });
      var order = categoryOrder[currentGroup];
      if (!order) return items;
      var ordered = order.map(function (id) {
        return items.find(function (product) { return product.id === id; });
      }).filter(Boolean);
      return ordered.concat(items.filter(function (product) {
        return order.indexOf(product.id) === -1;
      }));
    }

    function render() {
      var items = getGroupProducts();
      if (!items.length) return;
      var activeIndex = items.findIndex(function (product) {
        return product.id === activeId;
      });
      if (activeIndex < 0) {
        activeIndex = 0;
        activeId = items[activeIndex].id;
      }

      list.replaceChildren();
      items.forEach(function (product) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "model-option" + (product.id === activeId ? " is-active" : "");
        button.setAttribute("role", "tab");
        button.setAttribute("aria-selected", String(product.id === activeId));
        button.textContent = product.name;
        button.addEventListener("click", function () {
          activeId = product.id;
          render();
        });
        list.append(button);
      });

      var activeProduct = items[activeIndex];
      var specs = specifications[activeProduct.id];
      image.src = assetUrl("assets/images/" + activeProduct.image);
      image.alt = "Xe máy điện " + activeProduct.name;
      name.textContent = activeProduct.name;
      speed.textContent = specs ? specs.speed : "—";
      speedUnit.hidden = !specs;
      range.textContent = specs ? specs.range : "—";
      extra.textContent = specs ? specs.extra : "—";
      extraUnit.textContent = specs && specs.unit ? specs.unit : "";
      extraUnit.hidden = !specs || !specs.unit;
      extraLabel.textContent = "Công suất tối đa";
      price.textContent = specs && specs.price ? specs.price : Number.isFinite(activeProduct.price)
        ? (activeProduct.price / 1000000).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " triệu đồng"
        : "Đang cập nhật";

      groupButtons.forEach(function (button) {
        var selected = button.dataset.bikeGroup === currentGroup;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-selected", String(selected));
      });
    }

    groupButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        currentGroup = button.dataset.bikeGroup;
        activeId = "";
        render();
      });
    });
    previous.addEventListener("click", function () {
      var items = getGroupProducts();
      var currentIndex = items.findIndex(function (product) { return product.id === activeId; });
      activeId = items[(currentIndex + items.length - 1) % items.length].id;
      render();
    });
    next.addEventListener("click", function () {
      var items = getGroupProducts();
      var currentIndex = items.findIndex(function (product) { return product.id === activeId; });
      activeId = items[(currentIndex + 1) % items.length].id;
      render();
    });
    window.addEventListener("vinfast:refreshProducts", function () {
      products = window.siteProducts && window.siteProducts.bikes || [];
      if (!products.some(function (product) { return product.category === currentGroup; })) {
        currentGroup = products.length ? products[0].category : "premium";
        activeId = "";
      }
      render();
    });
    render();
  }

  // Trang chủ: chuyển ảnh banner.
  function setupHomeBanner() {
    var image = document.querySelector("[data-home-banner]");
    if (!image) return;
    var banners = [
      { src: "home-banner-01.png", alt: "Banner VinFast - Chất của người dẫn đầu" },
      { src: "home-banner-02.png", alt: "Banner giới thiệu xe máy điện VinFast" },
      { src: "home-banner-03.png", alt: "Banner VinFast - Vì tương lai xanh" },
      { src: "home-banner-04.png", alt: "Banner chương trình xe điện VinFast" }
    ];
    var active = 0;

    function show(index) {
      active = (index + banners.length) % banners.length;
      image.src = assetUrl("assets/images/" + banners[active].src);
      image.alt = banners[active].alt;
    }

    document.querySelector("[data-banner-previous]").addEventListener("click", function () {
      show(active - 1);
    });
    document.querySelector("[data-banner-next]").addEventListener("click", function () {
      show(active + 1);
    });
  }

  // Cập nhật nội dung và trạng thái của thông báo biểu mẫu.
  function setMessage(node, text, kind) {
    if (!node) return;
    node.textContent = text;
    node.classList.remove("is-error", "is-valid");
    if (kind) node.classList.add(kind);
  }

  function derivePasswordHash(password, salt) {
    if (!window.crypto || !window.crypto.subtle) {
      return Promise.reject(new Error("Web Crypto không khả dụng."));
    }
    var keyMaterial = new TextEncoder().encode(password);
    var saltBytes = new Uint8Array(salt.match(/.{2}/g).map(function (byte) {
      return parseInt(byte, 16);
    }));
    return window.crypto.subtle.importKey("raw", keyMaterial, "PBKDF2", false, ["deriveBits"])
      .then(function (key) {
        return window.crypto.subtle.deriveBits({
          name: "PBKDF2",
          salt: saltBytes,
          iterations: 120000,
          hash: "SHA-256"
        }, key, 256);
      })
      .then(function (bits) {
        return Array.from(new Uint8Array(bits)).map(function (byte) {
          return byte.toString(16).padStart(2, "0");
        }).join("");
      });
  }

  function createPasswordSalt() {
    var bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes).map(function (byte) {
      return byte.toString(16).padStart(2, "0");
    }).join("");
  }

  function setupAccount() {
    if (window.siteAccount) { window.siteAccount.mount(); return; }
    var loginForm = document.querySelector("[data-login-form]");
    var registerForm = document.querySelector("[data-register-form]");
    if (!loginForm || !registerForm) return;

    var signedOut = document.querySelector("[data-account-signed-out]");
    var profile = document.querySelector("[data-account-profile]");
    var profileName = document.querySelector("[data-profile-name]");
    var profileEmail = document.querySelector("[data-profile-email]");
    var loginMessage = document.querySelector("[data-login-message]");
    var registerMessage = document.querySelector("[data-register-message]");
    var loginButton = loginForm.querySelector("button[type='submit']");
    var registerButton = registerForm.querySelector("button[type='submit']");
    function readUsers() {
      var users = safeRead(storageKeys.users, []);
      return Array.isArray(users) ? users : [];
    }

    function readSession() {
      try {
        var raw = localStorage.getItem(storageKeys.session) || sessionStorage.getItem(storageKeys.session);
        return raw ? JSON.parse(raw) : null;
      } catch (error) {
        console.warn("Không thể đọc phiên tài khoản:", error);
        return null;
      }
    }

    function saveSession(user, remember) {
      var session = JSON.stringify({ email: user.email });
      try {
        localStorage.removeItem(storageKeys.session);
        sessionStorage.removeItem(storageKeys.session);
        (remember ? localStorage : sessionStorage).setItem(storageKeys.session, session);
        return true;
      } catch (error) {
        console.warn("Không thể lưu phiên tài khoản:", error);
        return false;
      }
    }

    function clearSession() {
      try {
        localStorage.removeItem(storageKeys.session);
        sessionStorage.removeItem(storageKeys.session);
      } catch (error) {
        console.warn("Không thể xóa phiên tài khoản:", error);
      }
    }

    function showForm(mode) {
      var isRegister = mode === "register";
      loginForm.hidden = isRegister;
      registerForm.hidden = !isRegister;
      setMessage(loginMessage, "Đăng nhập và đăng ký chỉ được lưu trên thiết bị này; chưa kết nối máy chủ.", "");
      setMessage(registerMessage, "", "");
    }

    function renderProfile() {
      var session = readSession();
      var user = session && session.email
        ? readUsers().find(function (entry) { return entry.email === session.email; })
        : null;
      if (!user) {
        signedOut.hidden = false;
        profile.hidden = true;
        return;
      }
      signedOut.hidden = true;
      profile.hidden = false;
      profileName.textContent = user.name;
      profileEmail.textContent = user.email;
    }

    function updateSubmitState(form, button) {
      button.disabled = !form.checkValidity();
    }

    [loginForm, registerForm].forEach(function (form) {
      var button = form.querySelector("button[type='submit']");
      form.addEventListener("input", function () { updateSubmitState(form, button); });
      form.addEventListener("change", function () { updateSubmitState(form, button); });
    });

    document.querySelector("[data-show-register]").addEventListener("click", function () {
      showForm("register");
    });
    document.querySelector("[data-show-login]").addEventListener("click", function () {
      showForm("login");
    });

    document.querySelectorAll("[data-toggle-password]").forEach(function (button) {
      button.addEventListener("click", function () {
        var input = loginForm.elements.password;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        button.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
      });
    });

    document.querySelector("[data-account-help]").addEventListener("click", function () {
      setMessage(loginMessage, "Chức năng đặt lại mật khẩu cần kết nối email với máy chủ.", "");
    });

    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!loginForm.checkValidity()) {
        setMessage(loginMessage, "Vui lòng nhập email hợp lệ và mật khẩu.", "is-error");
        return;
      }
      var email = loginForm.elements.email.value.trim().toLowerCase();
      var password = loginForm.elements.password.value;
      var users = readUsers();
      var user = users.find(function (entry) { return entry.email === email; });
      if (!user) {
        setMessage(loginMessage, "Email hoặc mật khẩu không chính xác.", "is-error");
        return;
      }

      var passwordCheck = user.passwordSalt && user.passwordHash
        ? derivePasswordHash(password, user.passwordSalt)
        : Promise.resolve(password === user.password);
      passwordCheck.then(function (valid) {
        if (typeof valid === "string") {
          valid = valid === user.passwordHash;
        }
        if (!valid) {
          setMessage(loginMessage, "Email hoặc mật khẩu không chính xác.", "is-error");
          return;
        }
        if (user.password) {
          var salt = createPasswordSalt();
          return derivePasswordHash(password, salt).then(function (passwordHash) {
            user.passwordSalt = salt;
            user.passwordHash = passwordHash;
            delete user.password;
            if (!safeWrite(storageKeys.users, users)) {
              setMessage(loginMessage, "Không thể cập nhật thông tin tài khoản trên thiết bị này.", "is-error");
              return false;
            }
            return true;
          });
        }
        return true;
      }).then(function (valid) {
        if (!valid || !saveSession(user, loginForm.elements.remember.checked)) {
          if (valid) setMessage(loginMessage, "Không thể lưu phiên tài khoản trên thiết bị này.", "is-error");
          return;
        }
        renderProfile();
      }).catch(function (error) {
        console.error("Không thể xác minh mật khẩu:", error);
        setMessage(loginMessage, "Không thể xác minh tài khoản. Hãy mở website qua Live Server và thử lại.", "is-error");
      });
    });

    registerForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!registerForm.checkValidity()) {
        setMessage(registerMessage, "Vui lòng điền đầy đủ thông tin hợp lệ.", "is-error");
        return;
      }
      var password = registerForm.elements.password.value;
      if (password !== registerForm.elements.passwordConfirm.value) {
        setMessage(registerMessage, "Mật khẩu nhập lại không khớp.", "is-error");
        return;
      }
      var email = registerForm.elements.email.value.trim().toLowerCase();
      var users = readUsers();
      if (users.some(function (entry) { return entry.email === email; })) {
        setMessage(registerMessage, "Email này đã được đăng ký.", "is-error");
        return;
      }

      var salt;
      try {
        salt = createPasswordSalt();
      } catch (error) {
        console.error("Không thể tạo thông tin bảo vệ mật khẩu:", error);
        setMessage(registerMessage, "Không thể tạo tài khoản. Hãy mở website qua Live Server và thử lại.", "is-error");
        return;
      }
      derivePasswordHash(password, salt).then(function (passwordHash) {
        var user = {
          id: String(Date.now()),
          name: registerForm.elements.name.value.trim(),
          email: email,
          passwordSalt: salt,
          passwordHash: passwordHash
        };
        users.push(user);
        if (!safeWrite(storageKeys.users, users)) {
          setMessage(registerMessage, "Không thể lưu tài khoản trên thiết bị này.", "is-error");
          return;
        }
        if (!saveSession(user, true)) {
          setMessage(registerMessage, "Tài khoản đã tạo nhưng không thể lưu phiên đăng nhập.", "is-error");
          return;
        }
        registerForm.reset();
        updateSubmitState(registerForm, registerButton);
        renderProfile();
      }).catch(function (error) {
        console.error("Không thể tạo tài khoản:", error);
        setMessage(registerMessage, "Không thể tạo tài khoản. Hãy mở website qua Live Server và thử lại.", "is-error");
      });
    });

    document.querySelector("[data-account-logout]").addEventListener("click", function () {
      clearSession();
      loginForm.reset();
      registerForm.reset();
      updateSubmitState(loginForm, loginButton);
      updateSubmitState(registerForm, registerButton);
      showForm("login");
      renderProfile();
    });

    renderProfile();
  }

  // Trang đăng ký lái thử: chọn loại xe, mẫu xe và kiểm tra thông tin.
  function setupTestDrive() {
    var form = document.querySelector("[data-test-drive-form]");
    if (!form) return;
    var modelSelect = form.querySelector("[data-drive-model]");
    var typeButtons = form.querySelectorAll("[data-drive-type]");
    var image = document.querySelector("[data-test-drive-image]");
    var testDriveImage = image ? image.querySelector("img") : null;
    var message = document.querySelector("[data-drive-message]");
    var modelOptions = {
      car: ["VF 2", "VF 3", "VF 5", "VF 6", "VF 7", "VF MPV 7", "VF 8", "VF 8 Thế hệ mới", "VF 9", "VF Wild"],
      bike: ["Kinet", "Viper", "Vero X"]
    };
    var today = new Date();
    var localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    form.elements.date.min = localToday;

    function selectType(type) {
      typeButtons.forEach(function (button) {
        var selected = button.dataset.driveType === type;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-selected", String(selected));
      });
      modelSelect.replaceChildren(new Option("Chọn mẫu xe", ""));
      modelOptions[type].forEach(function (name) {
        modelSelect.add(new Option(name, name));
      });
      if (testDriveImage) {
        image.classList.toggle("is-bike", type === "bike");
        testDriveImage.src = type === "car" ? assetUrl("assets/images/test-drive-car.png") : assetUrl("assets/images/bike-kinet.png");
        testDriveImage.alt = type === "car" ? "Ô tô VinFast đăng ký lái thử" : "Xe máy điện VinFast đăng ký lái thử";
      }
      setMessage(message, "Thông tin chỉ được kiểm tra và lưu trên trình duyệt, chưa gửi đến VinFast.", "");
    }

    typeButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        selectType(button.dataset.driveType);
      });
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        setMessage(message, "Vui lòng kiểm tra và điền đầy đủ các trường bắt buộc.", "is-error");
        form.reportValidity();
        return;
      }
      var phone = form.elements.phone.value.replace(/\D/g, "");
      if (phone.length < 9 || phone.length > 12) {
        setMessage(message, "Số điện thoại cần có từ 9 đến 12 chữ số.", "is-error");
        form.elements.phone.focus();
        return;
      }
      if (form.elements.date.value < localToday) {
        setMessage(message, "Vui lòng chọn ngày hôm nay hoặc một ngày trong tương lai.", "is-error");
        form.elements.date.focus();
        return;
      }
      var bookings = safeRead(storageKeys.bookings, []);
      bookings.push({
        id: String(Date.now()),
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim().toLowerCase(),
        phone: form.elements.phone.value.trim(),
        model: form.elements.model.value,
        date: form.elements.date.value,
        time: form.elements.time.value,
        type: form.querySelector("[data-drive-type].is-active") ? form.querySelector("[data-drive-type].is-active").dataset.driveType : "car",
        createdAt: new Date().toISOString()
      });
      if (!safeWrite(storageKeys.bookings, bookings)) {
        setMessage(message, "Không thể lưu thông tin đăng ký trên trình duyệt này.", "is-error");
        return;
      }
      form.reset();
      selectType("car");
      setMessage(message, "Đăng ký lái thử thành công. Thông tin đã được lưu trong trình duyệt.", "is-valid");
    });
    selectType("car");
  }

  // Lưu đăng ký nhận tin trong trình duyệt cho bản demo tĩnh.
  function setupNewsletter() {
    var form = document.querySelector("[data-newsletter-form]");
    var message = document.querySelector("[data-newsletter-message]");
    if (!form || !message) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var email = form.elements.email.value.trim().toLowerCase();
      try {
        var emails = JSON.parse(localStorage.getItem("vinfast-newsletter-emails") || "[]");
        if (!Array.isArray(emails)) emails = [];
        if (emails.indexOf(email) !== -1) {
          message.textContent = "Email này đã đăng ký nhận thông tin.";
          return;
        }
        emails.push(email);
        localStorage.setItem("vinfast-newsletter-emails", JSON.stringify(emails));
        message.textContent = "Cảm ơn Quý khách. Đăng ký đã được lưu trên thiết bị này.";
        form.reset();
      } catch (error) {
        message.textContent = "Không thể lưu đăng ký trên trình duyệt này.";
      }
    });
  }
  // Khởi tạo bố cục chung và các chức năng trên những trang tương ứng.
  document.addEventListener("DOMContentLoaded", function () {
    renderSharedLayout();
    setupNewsletter();
    setupAccount();
    setupNavigation();
    setupHomeBanner();
    setupHomeModelPicker();
    setupHomeBikeShowcase();
    setupTestDrive();
    if (window.EvCart) window.EvCart.mount();
  });
}());


