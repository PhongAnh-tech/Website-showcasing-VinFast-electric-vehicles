(function(){
  "use strict";
  var root=document.querySelector("[data-admin-root]");if(!root)return;
  var content=root.querySelector("[data-admin-content]"),nav=root.querySelector("[data-admin-nav]"),page="overview";
  var titles={overview:"Tổng quan vận hành",vehicles:"Quản lý xe điện & Mẫu xe",energy:"Trạm sạc & Năng lượng",appointments:"Lịch lái thử & Showroom",customers:"Khách hàng & Đơn cọc",service:"Dịch vụ & Bảo hành pin 10 năm",finance:"Tài chính & Doanh số",settings:"Cài đặt hệ thống"};
  function read(key,fallback){try{var value=localStorage.getItem(key);return value?JSON.parse(value):fallback;}catch(error){return fallback;}}
  function esc(value){return String(value==null?"":value).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function metric(name,value,note,tone){return '<article class="admin-metric '+(tone||"")+'"><span>'+esc(name)+'</span><strong>'+value+'</strong><small>'+esc(note)+'</small></article>';}
  function table(headers,rows){return '<div class="admin-table-wrap"><table class="admin-table"><thead><tr>'+headers.map(function(h){return '<th>'+esc(h)+'</th>';}).join("")+'</tr></thead><tbody>'+(rows.length?rows.join(""):'<tr><td colspan="'+headers.length+'">Chưa có dữ liệu lưu trên thiết bị.</td></tr>')+'</tbody></table></div>';}
  function empty(text){return '<div class="admin-empty">'+esc(text)+'</div>';}
  function heading(name,sub){return '<div class="admin-page-heading"><div><p class="eyebrow">ĐIỀU HÀNH TRỰC TUYẾN</p><h1>'+esc(name)+'</h1><p>'+esc(sub||"Dữ liệu mô phỏng được lưu cục bộ trong trình duyệt.")+'</p></div><span class="admin-live-badge">● LOCAL DEMO</span></div>';}
  function overview(){var cars=window.siteProducts.cars||[],bikes=window.siteProducts.bikes||[],users=read("vinfast-demo-users",[]),bookings=read("vinfast-demo-bookings",[]);if(!Array.isArray(users))users=[];if(!Array.isArray(bookings))bookings=[];var models=["VF 3","VF 5","VF 6","VF 7","VF 8 / VF 9","Xe máy điện"];var rows=models.map(function(n,i){return '<tr><td>'+n+'</td><td>'+["5.820","2.940","1.820","1.310","950","590"][i]+'</td><td><span class="admin-status-pill">Đang kinh doanh</span></td><td>'+["+46,6%","+23,5%","+14,6%","+10,5%","+8,2%","+31%"][i]+'</td></tr>';});return heading("Trung tâm Điều hành VinFast Auto – Vietnam","Sản phẩm, tài khoản và lịch lái thử lấy từ dữ liệu cục bộ.")+ '<div class="admin-metric-grid">'+metric("Doanh số cọc tháng","12.480 xe","+18,4% so với tháng trước","blue")+metric("Mẫu xe đang quản lý",String(cars.length+bikes.length),"Ô tô và xe máy điện","green")+metric("Lịch lái thử",String(bookings.length),"Từ biểu mẫu trên website")+metric("Tài khoản khách hàng",String(users.filter(function(u){return u.role!=="admin";}).length),"localStorage","green")+'</div><div class="admin-dashboard-grid"><section class="admin-card admin-card-wide"><h2>Cơ cấu đơn cọc & nhu cầu theo mẫu xe</h2>'+table(["Mẫu xe","Đơn cọc","Trạng thái","Tăng trưởng"],rows)+'</section><section class="admin-card"><h2>Giám sát V-GREEN Telemetry</h2><p class="admin-energy-number">150.000+ <small>cổng sạc</small></p><div class="admin-progress"><span style="width:84%"></span></div><p>384,6 MW công suất đỉnh · 99,8% trực tuyến</p><div class="admin-mini-stats"><span>Miền Bắc <b>63.800</b></span><span>Miền Nam <b>58.120</b></span></div></section><section class="admin-card"><h2>Lịch lái thử gần đây</h2>'+empty(bookings.length?bookings.length+" lịch đã được lưu. Xem chi tiết tại mục lịch lái thử.":"Chưa có lịch hẹn mới.")+'<button class="admin-link-button" type="button" data-admin-jump="appointments">Mở danh sách lịch</button></section><section class="admin-card"><h2>Bảo hành pin 10 năm</h2><p class="admin-energy-number">97,8% <small>SOH trung bình</small></p><div class="admin-progress"><span style="width:78%"></span></div><p>Ngưỡng theo dõi mặc định: 70% SOH</p></section></div>';}
  function vehicles(query) {
    var filterValue = query || "";
    var formOpen = false;
    var editingId = "";
    var editingKind = "";
    var number = function (value) { return new Intl.NumberFormat("vi-VN").format(value) + " ₫"; };
    function records() {
      return (window.siteProducts.cars || []).map(function (product) { return { kind: "cars", kindName: "Ô tô", product: product }; })
        .concat((window.siteProducts.bikes || []).map(function (product) { return { kind: "bikes", kindName: "Xe máy điện", product: product }; }));
    }
    function saveCatalog(cars, bikes) {
      try { localStorage.setItem("vinfast-demo-products", JSON.stringify({ cars: cars, bikes: bikes })); }
      catch (error) { return false; }
      window.siteProducts.cars = cars;
      window.siteProducts.bikes = bikes;
      window.dispatchEvent(new Event("vinfast:refreshProducts"));
      return true;
    }
    content.innerHTML = heading(titles.vehicles, "Thêm, sửa hoặc xóa mẫu xe. Các thay đổi được lưu trên thiết bị này.") +
      '<div class="admin-metric-grid">' +
        metric("Tổng mẫu xe", String((window.siteProducts.cars || []).length + (window.siteProducts.bikes || []).length), "Ô tô và xe máy điện") +
        metric("Ô tô", String((window.siteProducts.cars || []).length), "Danh mục ô tô", "blue") +
        metric("Xe máy điện", String((window.siteProducts.bikes || []).length), "Danh mục xe máy", "green") +
        metric("Lưu trữ", "Thiết bị", "localStorage") +
      '</div><section class="admin-card"><div class="admin-products-toolbar">' +
        '<label class="admin-search">Tìm xe<input type="search" data-vehicle-search placeholder="Tên, mã hoặc phân khúc" value="' + esc(filterValue) + '"></label>' +
        '<button class="button button-primary" type="button" data-product-new>Thêm mẫu xe</button>' +
      '</div><form class="admin-product-form" data-admin-product-form hidden>' +
        '<h2 data-product-form-title>Thêm mẫu xe</h2><div class="admin-product-form-grid">' +
        '<label>Loại xe<select name="kind"><option value="cars">Ô tô</option><option value="bikes">Xe máy điện</option></select></label>' +
        '<label>Mã sản phẩm<input name="id" required pattern="[A-Za-z0-9-]+" placeholder="vf-model-moi"></label>' +
        '<label>Tên xe<input name="name" required maxlength="100"></label>' +
        '<label>Phân khúc<input name="category" required placeholder="personal, service, premium, mid, popular"></label>' +
        '<label>Giá (VNĐ)<input name="price" type="number" min="0" step="1" placeholder="Để trống nếu cần liên hệ"></label>' +
        '<label>Tên ảnh trong assets/images<input name="image" required pattern="[A-Za-z0-9_.-]+" placeholder="car-model.png"></label>' +
        '<label class="admin-product-description">Mô tả<input name="description" maxlength="180" placeholder="5 chỗ · Xe gia đình"></label>' +
        '</div><div class="admin-product-form-actions"><button class="button button-primary" type="submit">Lưu mẫu xe</button><button class="button button-soft" type="button" data-product-cancel>Hủy</button><p class="form-message" data-product-form-message role="status" aria-live="polite"></p></div>' +
      '</form><div data-vehicle-table></div></section>';
    var tableRoot = content.querySelector("[data-vehicle-table]");
    var form = content.querySelector("[data-admin-product-form]");
    var search = content.querySelector("[data-vehicle-search]");
    function renderTable(value) {
      var needle = (value || "").trim().toLocaleLowerCase("vi");
      var filtered = records().filter(function (entry) {
        var product = entry.product;
        return !needle || (product.name + " " + product.id + " " + product.category + " " + entry.kindName).toLocaleLowerCase("vi").includes(needle);
      });
      var rows = filtered.map(function (entry) {
        var product = entry.product;
        return '<tr><td><b>' + esc(product.name) + '</b><small>' + esc(product.id) + '</small></td><td>' + entry.kindName + '</td><td>' + esc(product.category || "—") + '</td><td>' + (Number.isFinite(product.price) ? number(product.price) : "Liên hệ") + '</td><td><span class="admin-status-pill">Đang kinh doanh</span></td><td class="admin-product-actions"><button type="button" class="admin-product-edit" data-product-edit="' + esc(product.id) + '" data-product-kind="' + entry.kind + '">Sửa</button><button type="button" class="admin-product-delete" data-product-delete="' + esc(product.id) + '" data-product-kind="' + entry.kind + '">Xóa</button></td></tr>';
      });
      tableRoot.innerHTML = table(["Mẫu xe", "Loại xe", "Phân khúc", "Giá", "Trạng thái", "Thao tác"], rows);
    }
    function showForm(product, kind) {
      form.reset();
      editingId = product ? product.id : "";
      editingKind = product ? kind : "";
      form.elements.kind.value = kind || "cars";
      form.elements.kind.disabled = Boolean(product);
      form.elements.id.readOnly = Boolean(product);
      form.elements.id.value = product ? product.id : "";
      form.elements.name.value = product ? product.name : "";
      form.elements.category.value = product ? product.category || "" : (kind === "bikes" ? "premium" : "personal");
      form.elements.price.value = product && Number.isFinite(product.price) ? String(product.price) : "";
      form.elements.image.value = product ? product.image || "" : "";
      form.elements.description.value = product ? product.description || "" : "";
      content.querySelector("[data-product-form-title]").textContent = product ? "Sửa mẫu xe" : "Thêm mẫu xe";
      form.querySelector("[type=submit]").textContent = product ? "Lưu thay đổi" : "Lưu mẫu xe";
      form.querySelector("[data-product-form-message]").textContent = "";
      form.hidden = false;
      formOpen = true;
      form.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    function closeForm() {
      form.hidden = true;
      formOpen = false;
      editingId = "";
      editingKind = "";
    }
    search.addEventListener("input", function () { filterValue = search.value; renderTable(filterValue); });
    form.elements.kind.addEventListener("change", function () {
      if (!editingId) form.elements.category.value = form.elements.kind.value === "bikes" ? "premium" : "personal";
    });
    content.querySelector("[data-product-new]").addEventListener("click", function () { showForm(null, "cars"); });
    content.querySelector("[data-product-cancel]").addEventListener("click", closeForm);
    tableRoot.addEventListener("click", function (event) {
      var edit = event.target.closest("[data-product-edit]");
      if (edit) {
        var product = window.siteProducts[edit.dataset.productKind].find(function (item) { return item.id === edit.dataset.productEdit; });
        if (product) showForm(product, edit.dataset.productKind);
        return;
      }
      var remove = event.target.closest("[data-product-delete]");
      if (!remove) return;
      var kind = remove.dataset.productKind;
      var current = window.siteProducts[kind] || [];
      var target = current.find(function (item) { return item.id === remove.dataset.productDelete; });
      if (!target || current.length <= 1) { window.alert("Mỗi danh mục cần giữ lại ít nhất một mẫu xe."); return; }
      if (!window.confirm("Xóa mẫu " + target.name + " khỏi danh mục?")) return;
      var cars = (window.siteProducts.cars || []).filter(function (item) { return !(kind === "cars" && item.id === target.id); });
      var bikes = (window.siteProducts.bikes || []).filter(function (item) { return !(kind === "bikes" && item.id === target.id); });
      if (!saveCatalog(cars, bikes)) { window.alert("Không thể lưu thay đổi trên thiết bị này."); return; }
      vehicles(filterValue);
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var message = form.querySelector("[data-product-form-message]");
      var kind = editingKind || form.elements.kind.value;
      var id = form.elements.id.value.trim().toLowerCase();
      var name = form.elements.name.value.trim();
      var category = form.elements.category.value.trim();
      var image = form.elements.image.value.trim();
      var rawPrice = form.elements.price.value.trim();
      var price = rawPrice ? Number(rawPrice) : null;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !name || !category || !/^[a-z0-9_.-]+\.(png|jpe?g|webp)$/i.test(image) || (rawPrice && (!Number.isFinite(price) || price < 0))) {
        message.textContent = "Vui lòng nhập mã, tên, phân khúc, tên ảnh và giá hợp lệ.";
        return;
      }
      var all = records();
      if (all.some(function (entry) { return entry.product.id === id && !(editingId === id && entry.kind === editingKind); })) {
        message.textContent = "Mã sản phẩm này đã tồn tại.";
        return;
      }
      var current = (window.siteProducts[kind] || []).slice();
      var product = { id: id, name: name, description: form.elements.description.value.trim(), image: image, category: category, price: price };
      if (editingId) {
        var index = current.findIndex(function (item) { return item.id === editingId; });
        if (index < 0) { message.textContent = "Không tìm thấy mẫu xe cần sửa."; return; }
        current[index] = Object.assign({}, current[index], product);
      } else current.push(product);
      var cars = kind === "cars" ? current : (window.siteProducts.cars || []).slice();
      var bikes = kind === "bikes" ? current : (window.siteProducts.bikes || []).slice();
      if (!saveCatalog(cars, bikes)) { message.textContent = "Không thể lưu thay đổi trên thiết bị này."; return; }
      formOpen = false;
      vehicles(filterValue);
    });
    renderTable(filterValue);
  }
  function energy(){var names=["VinFast Landmark 81","VinHomes Ocean Park 2","Cát Hải Hub","Ngô Quyền Đà Nẵng"],rows=names.map(function(n,i){return '<tr><td>'+n+'</td><td>'+["TP. Hồ Chí Minh","Hưng Yên","Hải Phòng","Đà Nẵng"][i]+'</td><td>'+["24 × 250 kW CCS2","16 × 360 kW CCS2","12 × 250 kW CCS2","8 × 150 kW CCS2"][i]+'</td><td><span class="admin-status-pill">Đang hoạt động</span></td><td>'+["99,8%","98,4%","99,9%","97,6%"][i]+'</td></tr>';});content.innerHTML=heading(titles.energy,"Tổng quan lưới sạc và năng lượng V-GREEN.")+'<div class="admin-metric-grid">'+metric("Cổng sạc hoạt động","152.430","+2.140 trong tháng","green")+metric("Công suất đỉnh","384,6 MW","Mô phỏng EVN","blue")+metric("Năng lượng xanh","64,2%","Tỷ lệ lưới tái tạo","green")+metric("Doanh thu nạp điện","4.218 tỷ","Mô phỏng tháng")+'</div><div class="admin-dashboard-grid"><section class="admin-card admin-card-wide"><h2>Mạng lưới trạm sạc</h2>'+table(["Cụm trạm / Hub","Khu vực","Cấu hình","Trạng thái","Sẵn sàng"],rows)+'</section><section class="admin-card"><h2>Cân bằng phụ tải</h2><div class="admin-donut"><span>64%<small>NĂNG LƯỢNG XANH</small></span></div><p>Điều phối phụ tải giúp duy trì công suất ổn định giờ cao điểm.</p></section></div>';}
  function appointments(){var data=read("vinfast-demo-bookings",[]);if(!Array.isArray(data))data=[];var rows=data.map(function(b){return '<tr><td>'+esc(b.name)+'</td><td>'+esc(b.phone)+'</td><td>'+esc(b.model)+'</td><td>'+esc(b.date)+' '+esc(b.time)+'</td><td>'+esc(b.type==="bike"?"Xe máy điện":"Ô tô")+'</td><td><span class="admin-status-pill">Mới đăng ký</span></td></tr>';});content.innerHTML=heading(titles.appointments,"Lịch hẹn được lấy từ biểu mẫu lái thử trên website.")+'<div class="admin-metric-grid">'+metric("Lịch hẹn đã lưu",data.length,"localStorage","blue")+metric("Showroom theo dõi","84","Dữ liệu mô phỏng")+metric("Xe sẵn sàng","3.432","Dữ liệu mô phỏng","green")+metric("CSAT trải nghiệm","4,92 / 5","Dữ liệu mô phỏng")+'</div><section class="admin-card"><h2>Điều phối lịch lái thử thời gian thực</h2>'+table(["Khách hàng","Số điện thoại","Mẫu xe","Thời gian","Loại xe","Trạng thái"],rows)+'</section><section class="admin-card"><h2>Top showroom chốt cọc</h2><div class="admin-ranking"><p>1 <b>VinFast Landmark 81</b><strong>68 cọc</strong></p><p>2 <b>VinFast Ocean Park</b><strong>58 cọc</strong></p><p>3 <b>VinFast Ngô Quyền</b><strong>39 cọc</strong></p></div></section>';}
  function customers() {
    var data = read("vinfast-demo-users", []);
    var orders = read("vinfast-demo-orders", []);
    if (!Array.isArray(data)) data = [];
    if (!Array.isArray(orders)) orders = [];
    var userRows = data.map(function (user) {
      return '<tr><td>' + esc(user.name || user.username) + '</td><td>' + esc(user.username) + '</td><td>' + esc(user.email) + '</td><td>' + esc(user.phone || "—") + '</td><td>' + esc(user.role === "admin" ? "Quản trị viên" : "Khách hàng") + '</td><td><span class="admin-status-pill">Hoạt động</span></td></tr>';
    });
    var orderRows = orders.map(function (order) {
      var items = Array.isArray(order.items)
        ? order.items.map(function (item) { return esc(item.name) + " × " + esc(item.quantity); }).join(", ")
        : esc(order.model || order.title || "—");
      var total = order.total === null ? "Liên hệ" : Number.isFinite(order.total) ? new Intl.NumberFormat("vi-VN").format(order.total) + " ₫" : "—";
      return '<tr><td>' + esc(order.id || "—") + '</td><td>' + esc(order.customerName || order.email || "—") + '</td><td>' + items + '</td><td>' + total + '</td><td>' + esc(order.date || "—") + '</td><td><span class="admin-status-pill">' + esc(order.status || "Đã tiếp nhận") + '</span></td></tr>';
    });
    content.innerHTML = heading(titles.customers, "Tài khoản và đơn hàng được lưu trên thiết bị này.") +
      '<div class="admin-metric-grid">' +
      metric("Khách hàng", data.filter(function (user) { return user.role !== "admin"; }).length, "Tài khoản cục bộ", "blue") +
      metric("Đơn hàng", orders.length, "Từ giỏ hàng") +
      metric("Tài khoản quản trị", data.filter(function (user) { return user.role === "admin"; }).length, "Phân quyền") +
      metric("Chuyển đổi", "68,4%", "Dữ liệu mô phỏng", "green") +
      '</div><section class="admin-card"><h2>Danh sách khách hàng</h2>' + table(["Khách hàng", "Tài khoản", "Email", "Điện thoại", "Vai trò", "Trạng thái"], userRows) +
      '</section><section class="admin-card"><h2>Đơn hàng</h2>' + table(["Mã đơn", "Khách hàng", "Sản phẩm", "Tổng", "Ngày", "Trạng thái"], orderRows) + '</section>';
  }
  function service(){var data=read("vinfast-demo-service-history",[]);if(!Array.isArray(data))data=[];var rows=data.map(function(r){return '<tr><td>'+esc(r.vehicle||r.model||"Xe điện")+'</td><td>'+esc(r.date||"—")+'</td><td>'+esc(r.service||r.title||"Bảo dưỡng định kỳ")+'</td><td>'+esc(r.status||"Đang tiếp nhận")+'</td><td>'+esc(r.soh||"—")+'</td></tr>';});content.innerHTML=heading(titles.service,"Theo dõi dịch vụ và chính sách bảo hành pin.")+'<div class="admin-metric-grid">'+metric("SOH pin trung bình","97,8%","Dữ liệu mô phỏng","green")+metric("Cam kết đổi pin","100%","Theo ngưỡng chính sách","blue")+metric("Lịch dịch vụ",data.length,"Lưu trên thiết bị")+metric("Đội cứu hộ","48","Dữ liệu mô phỏng","green")+'</div><section class="admin-card"><h2>Tiếp nhận bảo dưỡng & kiểm định pack pin</h2>'+table(["Mẫu xe","Ngày hẹn","Dịch vụ","Trạng thái","SOH"],rows)+'</section><section class="admin-card admin-warranty"><h2>Chính sách bảo hành pin 10 năm</h2><p>Ngưỡng theo dõi sức khỏe pin mặc định: 70%.</p><div class="admin-progress"><span style="width:70%"></span></div></section>';}
  function finance(){var values=[56,62,69,73,82,91];content.innerHTML=heading(titles.finance,"Báo cáo doanh thu và doanh số mô phỏng theo tháng.")+'<div class="admin-metric-grid">'+metric("Doanh thu hợp nhất","14.850 tỷ","+24,6% MoM","green")+metric("Doanh số xe","12.420 tỷ","8.420 xe bàn giao","blue")+metric("Dòng tiền V-GREEN","1.840 tỷ","85.000 hợp đồng thuê pin","green")+metric("Đơn cọc xe mới","590 tỷ","28.500 đơn chờ giao","blue")+'</div><div class="admin-dashboard-grid"><section class="admin-card admin-card-wide"><h2>Doanh thu & dòng tiền định kỳ</h2><div class="admin-bar-chart">'+values.map(function(v,i){return '<div><span style="height:'+v+'%"></span><small>T'+(i+4)+'</small></div>';}).join("")+'</div><div class="admin-mini-stats"><span>Doanh thu bình quân <b>12.045 tỷ</b></span><span>Tăng trưởng <b>+9,5%</b></span><span>MRR <b>33,2%</b></span></div></section><section class="admin-card"><h2>Biên gộp theo dòng xe</h2><div class="admin-ranking"><p><b>VF 3 City Mini EV</b><strong>18,2%</strong></p><p><b>VF 7 Plus</b><strong>23,4%</strong></p><p><b>VF 9 Executive</b><strong>29,8%</strong></p><p><b>VF 5 / VF 6</b><strong>16,5%</strong></p></div></section></div>';}
  function settings(){var s=read("vinfast-demo-admin-settings",{deposit:10000000,retention:14,threshold:70,notifications:true}),users=read("vinfast-demo-users",[]);content.innerHTML=heading(titles.settings,"Thông số được lưu trong localStorage trên trình duyệt.")+'<div class="admin-metric-grid">'+metric("Gateway FOTA","12 ms","Mô phỏng","blue")+metric("Mạng V-GREEN","99,85%","Mô phỏng","green")+metric("Tài khoản",Array.isArray(users)?users.length:0,"Phân quyền cục bộ")+metric("Ngưỡng SoH",s.threshold+"%","Cảnh báo bảo dưỡng")+'</div><form class="admin-card admin-settings-form" data-settings-form><h2>Cấu hình chung & tham số</h2><label>Hạn mức đặt cọc xe phổ thông (VNĐ)<input type="number" name="deposit" min="0" value="'+esc(s.deposit)+'"></label><label>Thời hạn giữ chỗ (ngày)<input type="number" name="retention" min="1" value="'+esc(s.retention)+'"></label><label>Ngưỡng nhắc bảo dưỡng SoH (%)<input type="number" name="threshold" min="50" max="100" value="'+esc(s.threshold)+'"></label><label class="admin-check"><input type="checkbox" name="notifications" '+(s.notifications?"checked":"")+'> Bật thông báo hệ thống</label><button class="button button-primary" type="submit">Lưu cấu hình</button><p class="form-message" data-settings-message role="status"></p></form><div class="admin-dashboard-grid"><section class="admin-card"><h2>Phân quyền vai trò (RBAC)</h2><p><b>Admin:</b> Dashboard và cài đặt hệ thống.</p><p><b>Khách hàng:</b> Hồ sơ và lịch sử giao dịch.</p></section><section class="admin-card"><h2>Trạng thái kết nối</h2><p>API / Telemetry: mô phỏng ngoại tuyến</p><p>Kho dữ liệu: localStorage</p></section></div>';content.querySelector("[data-settings-form]").addEventListener("submit",function(event){event.preventDefault();var f=event.currentTarget,next={deposit:Number(f.elements.deposit.value),retention:Number(f.elements.retention.value),threshold:Number(f.elements.threshold.value),notifications:f.elements.notifications.checked};try{localStorage.setItem("vinfast-demo-admin-settings",JSON.stringify(next));var m=content.querySelector("[data-settings-message]");m.textContent="Đã lưu cấu hình trên thiết bị này.";m.className="form-message is-valid";}catch(error){content.querySelector("[data-settings-message]").textContent="Không thể lưu cấu hình.";}});}
  function render(next){page=next;nav.querySelectorAll("[data-admin-section]").forEach(function(b){var active=b.dataset.adminSection===page;b.classList.toggle("is-current",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});var name=root.querySelector("[data-admin-user]");if(name&&window.siteCurrentUser)name.textContent=window.siteCurrentUser.name||"Quản trị viên";if(page==="overview")content.innerHTML=overview();else if(page==="vehicles")vehicles("");else if(page==="energy")energy();else if(page==="appointments")appointments();else if(page==="customers")customers();else if(page==="service")service();else if(page==="finance")finance();else settings();content.querySelectorAll("[data-admin-jump]").forEach(function(b){b.addEventListener("click",function(){render(b.dataset.adminJump);});});}
  nav.addEventListener("click",function(event){var button=event.target.closest("[data-admin-section]");if(button)render(button.dataset.adminSection);});
  document.addEventListener("DOMContentLoaded",function(){render("overview");});
}());
