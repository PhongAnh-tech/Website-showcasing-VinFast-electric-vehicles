(function () {
  "use strict";

  function assetPath(path) { return window.siteAsset ? window.siteAsset(path) : "../" + path; }

  function money(value) {
    return new Intl.NumberFormat("vi-VN").format(value) + " VNĐ";
  }

  var carColorInfo = window.siteVehicleColors || {};
  var carDetailData = window.siteCarDetails || {};
  var bikeDetailData = window.siteBikeDetails || {};

  function createProductCard(product, catalog) {
    var card = document.createElement("article");
    card.className = "product-card";
    card.dataset.name = product.name.toLocaleLowerCase("vi");
    card.dataset.category = product.category || "all";
    card.dataset.price = Number.isFinite(product.price) ? String(product.price) : "";
    card.dataset.productId = product.id;

    var image = document.createElement("div");
    image.className = "product-image";
    if (product.image) {
      var productImage = document.createElement("img");
      productImage.src = assetPath("assets/images/" + product.image);
      productImage.alt = product.name;
      image.append(productImage);
    } else {
      image.setAttribute("role", "img");
      image.setAttribute("aria-label", "Vùng giữ chỗ " + product.name);
      var imageLabel = document.createElement("span");
      imageLabel.className = "product-image-label";
      imageLabel.textContent = "ẢNH SẢN PHẨM";
      image.append(imageLabel);
    }

    var copy = document.createElement("div");
    copy.className = "product-copy";
    var name = document.createElement("h2");
    name.className = "product-name";
    name.textContent = product.name;
    copy.append(name);

    if (product.description && catalog !== "cars" && catalog !== "bikes") {
      var description = document.createElement("p");
      description.className = "product-description";
      description.textContent = product.description;
      copy.append(description);
    }

    if (Number.isFinite(product.price)) {
      var price = document.createElement("strong");
      price.className = "product-price";
      price.textContent = (catalog === "bikes" ? "Từ " : "") + money(product.price);
      copy.append(price);
    }

    if (catalog === "accessories") {
      card.classList.add("is-clickable");
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", "Thêm vào giỏ hàng: " + product.name);
    } else if (catalog === "cars") {
      {
        card.classList.add("has-car-detail");
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", "Xem chi tiết xe " + product.name);
      }
      var tags = document.createElement("div");
      tags.className = "product-tags";
      (product.description ? product.description.split("·") : ["Xe"]).forEach(function (tagText) {
        var tag = document.createElement("span");
        tag.className = "product-tag";
        tag.textContent = tagText.trim();
        tags.append(tag);
      });
      copy.append(tags);
    } else if (catalog === "bikes") {
      {
        card.classList.add("has-bike-detail");
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", "Xem chi tiết xe máy điện " + product.name);
      }
    }

    card.append(image, copy);
    return card;
  }

  // Khởi tạo tìm kiếm, sắp xếp và lọc danh mục.
  function initCatalog(catalogView) {
    var catalog = catalogView.dataset.catalog;
    var grid = catalogView.querySelector("[data-product-grid]");
    if (!grid || !window.siteProducts[catalog]) return;
    var products = window.siteProducts[catalog].slice();
    var search = catalogView.querySelector("[data-search]");
    var sort = catalogView.querySelector("[data-sort]");
    var count = catalogView.querySelector("[data-result-count]");
    var activeCategory = catalogView.querySelector("[data-category-filter].is-current");
    var category = activeCategory ? activeCategory.dataset.categoryFilter : "all";
    function render() {
      grid.classList.toggle("is-premium-grid", catalog === "bikes" && category === "premium");
      var query = search ? search.value.trim().toLocaleLowerCase("vi") : "";
      var filtered = products.filter(function (product) {
        var matchesQuery = product.name.toLocaleLowerCase("vi").includes(query);
        var matchesCategory = category === "all" ||
          product.category === category ||
          product.group === category;
        return matchesQuery && matchesCategory;
      });

      if (sort && sort.value === "name") {
        filtered.sort(function (a, b) {
          return a.name.localeCompare(b.name, "vi");
        });
      }
      if (sort && sort.value === "price-asc") {
        filtered.sort(function (a, b) {
          return a.price - b.price;
        });
      }
      if (sort && sort.value === "price-desc") {
        filtered.sort(function (a, b) {
          return b.price - a.price;
        });
      }
      if (sort && sort.value === "newest") {
        filtered.sort(function (a, b) {
          return products.indexOf(a) - products.indexOf(b);
        });
      }

      grid.replaceChildren();
      if (!filtered.length) {
        var empty = document.createElement("p");
        empty.className = "product-empty";
        empty.textContent = "Không tìm thấy sản phẩm phù hợp.";
        grid.append(empty);
      } else {
        filtered.forEach(function (product) {
          grid.append(createProductCard(product, catalog));
        });
      }
      if (count) count.textContent = String(filtered.length);
    }

    if (search) search.addEventListener("input", render);
    if (sort) sort.addEventListener("change", render);
    catalogView.querySelectorAll("[data-category-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        category = button.dataset.categoryFilter;
        catalogView.querySelectorAll("[data-category-filter]").forEach(function (choice) {
          choice.classList.toggle("is-current", choice === button);
          choice.setAttribute("aria-pressed", String(choice === button));
        });
        var mobileSelect = catalogView.querySelector("[data-mobile-category]");
        if (mobileSelect) mobileSelect.value = category;
        if (catalog === "accessories" && sort && category === "all") {
          sort.value = "newest";
        }
        render();
        if (catalog === "accessories") {
          var productSection = catalogView.querySelector(".accessory-catalog");
          if (productSection) {
            productSection.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      });
    });
    var categoryToggle = catalogView.querySelector("[data-category-toggle]");
    if (categoryToggle) {
      var submenuId = categoryToggle.getAttribute("aria-controls");
      var submenu = submenuId ? catalogView.querySelector("#" + submenuId) : null;
      categoryToggle.addEventListener("click", function () {
        var expanded = categoryToggle.getAttribute("aria-expanded") === "true";
        categoryToggle.setAttribute("aria-expanded", String(!expanded));
        categoryToggle.setAttribute("aria-label", expanded
          ? "Mở danh mục phụ kiện ô tô điện"
          : "Ẩn danh mục phụ kiện ô tô điện");
        if (submenu) submenu.hidden = expanded;
      });
    }

    var mobileSelect = catalogView.querySelector("[data-mobile-category]");
    if (mobileSelect) {
      mobileSelect.addEventListener("change", function () {
        category = mobileSelect.value;
        catalogView.querySelectorAll("[data-category-filter]").forEach(function (choice) {
          var selected = choice.dataset.categoryFilter === category;
          choice.classList.toggle("is-current", selected);
          choice.setAttribute("aria-pressed", String(selected));
        });
        if (sort && category === "all") sort.value = "newest";
        render();
        var productSection = catalogView.querySelector(".accessory-catalog");
        if (productSection) {
          productSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
    if (catalog === "cars") {
      var detailView = catalogView.querySelector("[data-car-detail-view]");
      var detailContent = detailView && detailView.querySelector("[data-car-detail-content]");
      var carSidebar = catalogView.querySelector(".catalog-sidebar");
      var carMain = catalogView.querySelector(".catalog-main");
      var closeDetail = detailView && detailView.querySelector("[data-car-detail-close]");

      function carMailLink(product) {
        return "mailto:support.vn@vinfastauto.com?subject=Dat%20xe%20" +
          encodeURIComponent(product.name);
      }

      function renderCarDetail(product) {
        var detail = carDetailData[product.id];
        if (!detailContent) return;
        if (!detail) {
          var layout = document.createElement("div");
          layout.className = "car-detail-layout";
          var gallery = document.createElement("div");
          gallery.className = "car-detail-gallery";
          var imageWrap = document.createElement("div");
          imageWrap.className = "car-detail-main-image-wrap";
          var image = document.createElement("img");
          image.className = "car-detail-main-image";
          image.src = assetPath("assets/images/" + product.image);
          image.alt = product.name;
          imageWrap.append(image);
          gallery.append(imageWrap);
          var config = document.createElement("aside");
          config.className = "car-detail-config";
          var title = document.createElement("h1");
          title.textContent = product.name;
          var description = document.createElement("p");
          description.textContent = product.description || "Ô tô điện";
          var buy = document.createElement("button");
          buy.type = "button";
          buy.className = "button button-primary car-detail-order";
          buy.textContent = "Mua ngay";
          config.append(title, description, buy);
          layout.append(gallery, config);
          detailContent.replaceChildren(layout);
          return;
        }
        if (detail.banner) {
          var bannerSpecs = (detail.fullSpecs || []).map(function (spec) {
            return '<div class="car-banner-spec"><span>' + spec.label +
              '</span><strong>' + spec.value + '</strong></div>';
          }).join("");
          detailContent.innerHTML =
            '<article class="car-banner-detail">' +
              '<img src="' + assetPath(detail.banner) + '" alt="Banner ' + product.name + '">' +
              '<h1>Thông số ' + product.name + '</h1>' +
              '<div class="car-banner-specs-grid">' + bannerSpecs + '</div>' +
            '</article>';
          return;
        }

        var colors = detail.colors || [];
        var thumbnails = colors.map(function (colorId, index) {
          var color = carColorInfo[colorId];
          var image = assetPath("assets/images/car-" + product.id + "-color-" + colorId + ".png");
          var active = index === 0;
          return '<button type="button" class="car-detail-thumbnail' +
            (active ? " is-active" : "") + '" data-car-color="' + colorId +
            '" data-car-image="' + image + '" data-car-name="' + color.label +
            '" aria-label="Màu ' + color.label + '" aria-pressed="' + active + '">' +
            '<img src="' + image + '" alt=""></button>';
        }).join("");
        var swatches = colors.map(function (colorId, index) {
          var color = carColorInfo[colorId];
          var image = assetPath("assets/images/car-" + product.id + "-color-" + colorId + ".png");
          var active = index === 0;
          return '<button type="button" class="car-detail-color-option' +
            (active ? " is-active" : "") + '" data-car-color="' + colorId +
            '" data-car-image="' + image + '" data-car-name="' + color.label +
            '" aria-label="Màu ' + color.label + '" aria-pressed="' + active + '">' +
            '<span class="car-detail-paint-swatch" style="--paint-color:' + color.paint +
            ';--paint-border:' + color.border + '" aria-hidden="true"></span></button>';
        }).join("");
        var stats = (detail.stats || []).map(function (spec) {
          return '<div><strong>' + spec.value + '</strong><span>' +
            spec.label + '</span></div>';
        }).join("");
        var firstColorId = colors[0];
        var firstColor = carColorInfo[firstColorId] || { label: "" };
        var firstImage = firstColorId
          ? assetPath("assets/images/car-" + product.id + "-color-" + firstColorId + ".png")
          : "";
        var priceMarkup = detail.price
          ? '<div class="car-detail-price"><span>Giá xe kèm pin</span><strong>' +
              detail.price + ' VNĐ</strong></div>'
          : "";
        var orderMarkup = detail.fullSpecs ? "" :
          '<a class="button button-primary car-detail-order" href="' +
            carMailLink(product) + '">' + (detail.action || "ĐẶT NGAY") + '</a>';
        var technical = "";
        if (detail.fullSpecs && detail.specImage) {
          var fullSpecs = detail.fullSpecs.map(function (spec) {
            return '<div class="car-tech-spec"><strong>' + spec.label +
              '</strong><span>' + spec.value + '</span></div>';
          }).join("");
          technical =
            '<section class="car-technical-specs">' +
              '<h2>THÔNG SỐ XE</h2>' +
              '<p>Các thông tin sản phẩm có thể thay đổi mà không cần báo trước.</p>' +
              '<div class="car-technical-body">' +
                '<div class="car-tech-spec-grid">' + fullSpecs + '</div>' +
                '<img src="' + assetPath(detail.specImage) + '" alt="Ảnh xe ' + product.name + '">' +
              '</div>' +
              '<a class="button button-outline car-detail-order" href="' +
                carMailLink(product) + '">ĐẶT NGAY</a>' +
            '</section>';
        }
        detailContent.innerHTML =
          '<div class="car-detail-layout">' +
            '<div class="car-detail-gallery">' +
              '<div class="car-detail-thumbnails" role="group" aria-label="Chọn màu ngoại thất">' +
                thumbnails +
              '</div>' +
              '<div class="car-detail-visual">' +
                '<div class="car-detail-main-image-wrap">' +
                  '<img class="car-detail-main-image" data-car-main-image src="' +
                    firstImage + '" alt="' + product.name + ' màu ' + firstColor.label + '">' +
                '</div>' +
                (stats ? '<div class="car-detail-specs" aria-label="Thông số nổi bật ' +
                  product.name + '">' + stats + '</div>' : '') +
              '</div>' +
            '</div>' +
            '<aside class="car-detail-config" aria-label="Cấu hình xe ' + product.name + '">' +
              '<p class="eyebrow">VINFAST ' + product.name.toUpperCase() + '</p>' +
              '<h1>Chọn cấu hình xe</h1>' +
              '<section class="car-detail-option">' +
                '<div class="car-detail-option-title"><h2>Ngoại thất</h2>' +
                  '<span data-car-color-name>' + firstColor.label + '</span></div>' +
                '<div class="car-detail-color-options">' + swatches + '</div>' +
              '</section>' +
              '<section class="car-detail-option car-detail-interior">' +
                '<div class="car-detail-option-title"><h2>Nội thất</h2><span>Grey</span></div>' +
                '<button type="button" class="car-detail-interior-swatch" aria-label="Nội thất màu xám" aria-pressed="true"><span></span></button>' +
              '</section>' +
              '<div class="car-detail-cost-options">' +
                '<div><span>Dự toán trả góp</span><a href="mailto:support.vn@vinfastauto.com">Chi tiết</a></div>' +
                '<div><span>Dự toán chi phí lăn bánh</span><a href="mailto:support.vn@vinfastauto.com">Chi tiết</a></div>' +
              '</div>' + priceMarkup + orderMarkup +
            '</aside>' +
          '</div>' + technical;
      }

      function findCar(card) {
        return window.siteProducts.cars.find(function (product) {
          return product.id === card.dataset.productId;
        });
      }
      function openCarDetail(product) {
        if (!detailView || !product) return;
        renderCarDetail(product);
        detailView.dataset.productId = product.id;
        var bannerDetail = detailContent && detailContent.querySelector(".car-banner-detail");
        if (bannerDetail && !bannerDetail.querySelector(".car-detail-order")) {
          var bannerBuy = document.createElement("button");
          bannerBuy.type = "button";
          bannerBuy.className = "button button-primary car-detail-order";
          bannerBuy.textContent = "Mua ngay";
          bannerDetail.append(bannerBuy);
        }
        catalogView.classList.add("showing-car-detail");
        if (carSidebar) carSidebar.hidden = true;
        if (carMain) carMain.hidden = true;
        detailView.hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      function closeCarDetail() {
        if (!detailView) return;
        detailView.hidden = true;
        if (carSidebar) carSidebar.hidden = false;
        if (carMain) carMain.hidden = false;
        catalogView.classList.remove("showing-car-detail");
        var list = catalogView.querySelector("#vehicle-list");
        if (list) list.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      grid.addEventListener("click", function (event) {
        var card = event.target.closest(".product-card.has-car-detail");
        if (card && grid.contains(card)) openCarDetail(findCar(card));
      });
      grid.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        var card = event.target.closest(".product-card.has-car-detail");
        if (!card || !grid.contains(card)) return;
        event.preventDefault();
        openCarDetail(findCar(card));
      });
      if (closeDetail) closeDetail.addEventListener("click", closeCarDetail);
      if (detailContent) {
        detailContent.addEventListener("click", function (event) {
          var option = event.target.closest("[data-car-color]");
          if (!option || !detailContent.contains(option)) return;
          var mainImage = detailContent.querySelector("[data-car-main-image]");
          var colorName = detailContent.querySelector("[data-car-color-name]");
          var colorId = option.dataset.carColor;
          var label = option.dataset.carName;
          if (mainImage) {
            mainImage.src = option.dataset.carImage;
            mainImage.alt = "Ô tô màu " + label;
          }
          if (colorName) colorName.textContent = label;
          detailContent.querySelectorAll("[data-car-color]").forEach(function (button) {
            var selected = button.dataset.carColor === colorId;
            button.classList.toggle("is-active", selected);
            button.setAttribute("aria-pressed", String(selected));
          });
        });
      }
    }
    if (catalog === "bikes") {
      var bikeView = catalogView.querySelector("[data-bike-detail-view]");
      var bikeContent = bikeView && bikeView.querySelector("[data-bike-detail-content]");
      var bikeSidebar = catalogView.querySelector(".catalog-sidebar");
      var bikeMain = catalogView.querySelector(".catalog-main");
      var closeBike = bikeView && bikeView.querySelector("[data-bike-detail-close]");

      function renderBikeDetail(product) {
        var detail = bikeDetailData[product.id];
        if (!bikeContent) return;
        if (!detail) {
          var layout = document.createElement("div");
          layout.className = "car-detail-layout";
          var gallery = document.createElement("div");
          gallery.className = "car-detail-gallery";
          var imageWrap = document.createElement("div");
          imageWrap.className = "car-detail-main-image-wrap";
          var image = document.createElement("img");
          image.className = "car-detail-main-image";
          image.src = assetPath("assets/images/" + product.image);
          image.alt = product.name;
          imageWrap.append(image);
          gallery.append(imageWrap);
          var config = document.createElement("aside");
          config.className = "car-detail-config bike-detail-config";
          var title = document.createElement("h1");
          title.textContent = product.name;
          var description = document.createElement("p");
          description.textContent = product.description || "Xe máy điện";
          var buy = document.createElement("button");
          buy.type = "button";
          buy.className = "button button-primary car-detail-order";
          buy.textContent = "Mua ngay";
          config.append(title, description, buy);
          layout.append(gallery, config);
          bikeContent.replaceChildren(layout);
          return;
        }        var thumbnails = detail.colors.map(function (colorId, index) {
          var color = carColorInfo[colorId];
          var image = assetPath("assets/images/bike-" + product.id + "-color-" + colorId + ".png");
          var active = index === 0;
          return '<button type="button" class="car-detail-thumbnail' +
            (active ? " is-active" : "") + '" data-bike-color="' + colorId +
            '" data-bike-image="' + image + '" data-bike-name="' + color.label +
            '" aria-label="Màu ' + color.label + '" aria-pressed="' + active + '">' +
            '<img src="' + image + '" alt=""></button>';
        }).join("");
        var swatches = detail.colors.map(function (colorId, index) {
          var color = carColorInfo[colorId];
          var image = assetPath("assets/images/bike-" + product.id + "-color-" + colorId + ".png");
          var active = index === 0;
          return '<button type="button" class="car-detail-color-option' +
            (active ? " is-active" : "") + '" data-bike-color="' + colorId +
            '" data-bike-image="' + image + '" data-bike-name="' + color.label +
            '" aria-label="Màu ' + color.label + '" aria-pressed="' + active + '">' +
            '<span class="car-detail-paint-swatch" style="--paint-color:' + color.paint +
            ';--paint-border:' + color.border + '" aria-hidden="true"></span></button>';
        }).join("");
        var stats = (detail.stats || []).map(function (spec) {
          return '<div><strong>' + spec.value + '</strong><span>' +
            spec.label + '</span></div>';
        }).join("");
        var firstColorId = detail.colors[0];
        var firstColor = carColorInfo[firstColorId];
        var firstImage = assetPath("assets/images/bike-" + product.id + "-color-" + firstColorId + ".png");
        var battery = detail.batteryChoice
          ? '<section class="car-detail-option bike-battery-choice">' +
              '<h2>Chọn dịch vụ Pin và Sạc</h2>' +
              '<label><input type="radio" name="bike-battery-service" value="with-battery"> Kèm pin (2 pin chạy song song)</label>' +
              '<label><input type="radio" name="bike-battery-service" value="without-battery" checked> Không kèm pin (2 pin chạy song song)</label>' +
            '</section>'
          : "";
        bikeContent.innerHTML =
          '<div class="car-detail-layout">' +
            '<div class="car-detail-gallery">' +
              '<div class="car-detail-thumbnails" role="group" aria-label="Chọn màu xe">' + thumbnails + '</div>' +
              '<div class="car-detail-visual">' +
                '<div class="car-detail-main-image-wrap">' +
                  '<img class="car-detail-main-image" data-bike-main-image src="' + firstImage +
                  '" alt="' + product.name + ' màu ' + firstColor.label + '">' +
                '</div>' +
                (stats ? '<div class="car-detail-specs" aria-label="Thông số ' +
                  product.name + '">' + stats + '</div>' : '') +
              '</div>' +
            '</div>' +
            '<aside class="car-detail-config bike-detail-config">' +
              '<p class="eyebrow">VINFAST</p><h1>' + product.name + '</h1>' +
              '<section class="car-detail-option">' +
                '<div class="car-detail-option-title"><h2>Chọn màu xe</h2>' +
                  '<span data-bike-color-name>' + firstColor.label + '</span></div>' +
                '<div class="car-detail-color-options">' + swatches + '</div>' +
              '</section>' + battery +
              '<div class="car-detail-price"><span>Giá niêm yết</span><strong>' +
                money(product.price) + '</strong></div>' +
              '<a class="button button-primary car-detail-order" href="mailto:support.vn@vinfastauto.com?subject=Dat%20xe%20' +
                encodeURIComponent(product.name) + '">' + (detail.action || "ĐẶT NGAY") + '</a>' +
            '</aside>' +
          '</div>';
      }
      function findBike(card) {
        return window.siteProducts.bikes.find(function (product) {
          return product.id === card.dataset.productId;
        });
      }
      function openBike(product) {
        if (!bikeView || !product) return;
        renderBikeDetail(product);
        bikeView.dataset.productId = product.id;
        catalogView.classList.add("showing-car-detail");
        if (bikeSidebar) bikeSidebar.hidden = true;
        if (bikeMain) bikeMain.hidden = true;
        bikeView.hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      function closeBikeDetailPage() {
        if (!bikeView) return;
        bikeView.hidden = true;
        if (bikeSidebar) bikeSidebar.hidden = false;
        if (bikeMain) bikeMain.hidden = false;
        catalogView.classList.remove("showing-car-detail");
        var list = catalogView.querySelector(".bike-grid");
        if (list) list.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      grid.addEventListener("click", function (event) {
        var card = event.target.closest(".product-card.has-bike-detail");
        if (card && grid.contains(card)) openBike(findBike(card));
      });
      grid.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        var card = event.target.closest(".product-card.has-bike-detail");
        if (!card || !grid.contains(card)) return;
        event.preventDefault();
        openBike(findBike(card));
      });
      if (closeBike) closeBike.addEventListener("click", closeBikeDetailPage);
      if (bikeContent) {
        bikeContent.addEventListener("click", function (event) {
          var option = event.target.closest("[data-bike-color]");
          if (!option || !bikeContent.contains(option)) return;
          var mainImage = bikeContent.querySelector("[data-bike-main-image]");
          var colorName = bikeContent.querySelector("[data-bike-color-name]");
          var colorId = option.dataset.bikeColor;
          var label = option.dataset.bikeName;
          if (mainImage) {
            mainImage.src = option.dataset.bikeImage;
            mainImage.alt = "Xe máy điện màu " + label;
          }
          if (colorName) colorName.textContent = label;
          bikeContent.querySelectorAll("[data-bike-color]").forEach(function (button) {
            var selected = button.dataset.bikeColor === colorId;
            button.classList.toggle("is-active", selected);
            button.setAttribute("aria-pressed", String(selected));
          });
        });
      }
    }

    render();
  }

  function refreshCatalogs() {
    var views = document.querySelectorAll("[data-page-view][data-catalog]");
    views.forEach(function (view) {
      if (view.dataset.catalogReady === "true") {
        view.dataset.catalogReady = "false";
      }
      initCatalog(view);
      view.dataset.catalogReady = "true";
    });
  }

  // Phụ kiện: nhấp vào thẻ sản phẩm để thêm vào giỏ hàng.
  document.addEventListener("click", function (event) {
    var cartCard = event.target.closest(".product-card.is-clickable");
    if (!cartCard || !window.EvCart) return;
    var productId = cartCard.dataset.productId;
    var product = Object.keys(window.siteProducts).reduce(function (found, catalog) {
      return found || window.siteProducts[catalog].find(function (entry) { return entry.id === productId; });
    }, null);
    if (!product) {
      product = Object.keys(window.siteProducts).reduce(function (found, catalog) {
        return found || window.siteProducts[catalog].find(function (entry) { return entry.name === cartCard.dataset.name; });
      }, null);
    }
    if (product) window.EvCart.add(product);
  });

  document.addEventListener("keydown", function (event) {
    var keyTarget = event.target.closest(".product-card.is-clickable");
    if (!keyTarget || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    keyTarget.click();
  });

  document.addEventListener("click", function (event) {
    var button = event.target.closest(".car-detail-order");
    if (!button || !window.EvCart) return;
    var catalogView = button.closest("[data-catalog]");
    if (!catalogView) return;
    event.preventDefault();
    var kind = catalogView.dataset.catalog;
    var detailView = catalogView.querySelector(kind === "cars" ? "[data-car-detail-view]" : "[data-bike-detail-view]");
    var product = (window.siteProducts[kind] || []).find(function (item) {
      return detailView && item.id === detailView.dataset.productId;
    });
    if (product) window.EvCart.add(product);
  });
  // Khởi tạo các danh mục sau khi HTML đã tải xong.
  document.addEventListener("DOMContentLoaded", function () {
    refreshCatalogs();
  });

  window.addEventListener("vinfast:refreshProducts", refreshCatalogs);
}());
