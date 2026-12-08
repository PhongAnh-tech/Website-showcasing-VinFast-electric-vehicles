(function () {
  "use strict";
  function route(page){var files={home:"trang-chu.html",about:"gioi-thieu.html",cars:"danh-muc-o-to.html",bikes:"danh-muc-xe-may-dien.html",accessories:"phu-kien.html",aftersales:"dich-vu-hau-mai.html",charging:"pin-va-tram-sac.html","car-charging":"pin-va-sac-o-to-dien.html","bike-charging":"pin-va-sac-xe-may-dien.html",energy:"luu-tru-nang-luong.html",account:"tai-khoan-khach-hang.html",admin:"quan-tri.html","test-drive":"dang-ky-lai-thu.html"};return window.siteRoute?window.siteRoute(page):(files[page]||page+".html");}
  function read(key,fallback){try{var raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback;}catch(error){return fallback;}}
  function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(error){return false;}}
  function message(node,text,state){if(!node)return;node.textContent=text||"";node.className="form-message"+(state?" "+state:"");}
  function escape(value){return String(value==null?"":value).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function salt(){var bytes=new Uint8Array(16);crypto.getRandomValues(bytes);return Array.from(bytes).map(function(b){return b.toString(16).padStart(2,"0");}).join("");}
  function hash(password,saltValue){var keyBytes=new TextEncoder().encode(password);var saltBytes=new Uint8Array(saltValue.match(/.{2}/g).map(function(b){return parseInt(b,16);}));return crypto.subtle.importKey("raw",keyBytes,"PBKDF2",false,["deriveBits"]).then(function(key){return crypto.subtle.deriveBits({name:"PBKDF2",salt:saltBytes,iterations:120000,hash:"SHA-256"},key,256);}).then(function(bits){return Array.from(new Uint8Array(bits)).map(function(b){return b.toString(16).padStart(2,"0");}).join("");});}
  window.siteAccount={mount:function(){
    var login=document.querySelector("[data-login-form]"),register=document.querySelector("[data-register-form]");
    var sharedPage=!login||!register;
    function sharedUser(){
      var saved=null;try{saved=JSON.parse(localStorage.getItem("vinfast-demo-session")||sessionStorage.getItem("vinfast-demo-session")||"null");}catch(error){}
      if(!saved)return null;
      var people=read("vinfast-demo-users",[]);if(!Array.isArray(people))return null;
      return people.find(function(person){return (saved.email&&person.email===saved.email)||(saved.username&&person.username===saved.username);})||null;
    }
    if(sharedPage){
      var sharedUserValue=sharedUser();window.siteCurrentUser=sharedUserValue;
      var sharedToggle=document.querySelector("[data-account-menu-toggle]"),sharedRoot=document.querySelector("[data-account-menu-root]"),sharedMenu=document.querySelector("[data-account-menu]");
      if(sharedToggle&&sharedMenu){
        var sharedLabel=sharedToggle.querySelector("[data-account-label]"),sharedAvatar=sharedToggle.querySelector("[data-account-avatar]");
        if(sharedLabel){sharedLabel.textContent=sharedUserValue?(sharedUserValue.name||sharedUserValue.username||"Tài khoản"):"";sharedLabel.hidden=!sharedUserValue;}
        if(sharedAvatar&&sharedUserValue)sharedAvatar.textContent=String(sharedUserValue.name||sharedUserValue.username||"V").charAt(0).toUpperCase();
        sharedToggle.classList.toggle("is-signed-in",Boolean(sharedUserValue));
        if(sharedUserValue&&sharedUserValue.role==="admin")sharedMenu.innerHTML='<p class="account-menu-greeting">Xin chào, '+escape(sharedUserValue.name||"Quản trị viên")+'</p><a href="'+route("admin")+'">Trang quản trị</a><button type="button" data-menu-logout>Đăng xuất</button>';
        else if(sharedUserValue)sharedMenu.innerHTML='<p class="account-menu-greeting">Xin chào, '+escape(sharedUserValue.name||"Khách hàng")+'</p><a href="'+route("account")+'#profile" data-account-section-link="profile">Thông tin tài khoản</a><a href="'+route("account")+'#orders" data-account-section-link="orders">Lịch sử đơn hàng</a><a href="'+route("account")+'#service" data-account-section-link="service">Bảo dưỡng - Sửa chữa</a><a href="'+route("account")+'#rental" data-account-section-link="rental">Thuê Pin</a><a href="'+route("account")+'#charge" data-account-section-link="charge">Lịch sử Sạc Pin</a><a href="'+route("account")+'#cars" data-account-section-link="cars">Xe của tôi</a><button type="button" data-menu-logout>Đăng xuất</button>';
        sharedMenu.hidden=true;
        sharedToggle.addEventListener("click",function(event){if(!sharedUserValue)return;event.preventDefault();sharedMenu.hidden=!sharedMenu.hidden;sharedToggle.setAttribute("aria-expanded",String(!sharedMenu.hidden));});
      }
      document.addEventListener("click",function(event){
        var sectionLink=event.target.closest("[data-account-section-link]");
        if(sectionLink){event.preventDefault();window.location.href=route("account")+"#"+sectionLink.dataset.accountSectionLink;return;}
        if(event.target.closest("[data-menu-logout], [data-account-menu-logout]")){event.preventDefault();try{localStorage.removeItem("vinfast-demo-session");sessionStorage.removeItem("vinfast-demo-session");}catch(error){}window.location.href=route("account");return;}
        if(sharedRoot&&!sharedRoot.contains(event.target)&&sharedMenu){sharedMenu.hidden=true;if(sharedToggle)sharedToggle.setAttribute("aria-expanded","false");}
      });
      return;
    }
    var accountPage=document.querySelector("[data-page-view='account']"),signedOut=document.querySelector("[data-account-signed-out]"),profile=document.querySelector("[data-account-profile]"),loginMessage=document.querySelector("[data-login-message]"),registerMessage=document.querySelector("[data-register-message]");
    var loginButton=login.querySelector("[type=submit]"),registerButton=register.querySelector("[type=submit]"),menuRoot=document.querySelector("[data-account-menu-root]"),menuToggle=document.querySelector("[data-account-menu-toggle]"),menu=document.querySelector("[data-account-menu]"),activePanel="profile",activeOrderKind="vehicles";
    var requestedPanel=location.hash.slice(1);if(["profile","orders","service","rental","charge","cars"].indexOf(requestedPanel)!==-1)activePanel=requestedPanel;
    var sources={orders:["vinfast-demo-orders","Chưa có đơn hàng","Các đơn đặt xe và phụ kiện sẽ xuất hiện tại đây.","Khám phá xe","danh-muc-o-to.html"],service:["vinfast-demo-service-history","Chưa có dịch vụ bảo dưỡng, sửa chữa nào","Đặt lịch tại trung tâm dịch vụ để xem lịch sử ở đây.","Đặt lịch dịch vụ","dich-vu-hau-mai.html"],rental:["vinfast-demo-rental-history","Chưa có thông tin thuê pin","Thông tin gói thuê pin sẽ xuất hiện tại đây.","Tìm hiểu thuê pin","pin-va-tram-sac.html"],charge:["vinfast-demo-charge-history","Chưa có lịch sử sạc pin","Các phiên sạc sẽ xuất hiện tại đây.","Xem trạm sạc","pin-va-tram-sac.html"],cars:["vinfast-demo-my-cars","Chưa có thông tin xe","Xe đã đăng ký sẽ được hiển thị tại đây.","Khám phá xe","danh-muc-o-to.html"]};
    function users(){var value=read("vinfast-demo-users",[]);return Array.isArray(value)?value:[];}
    function seed(){var list=users(),demos=[{id:"demo-customer",username:"kh1",name:"Khách hàng",email:"kh1@vinfast.demo",phone:"",role:"customer",password:"kh123",demo:true},{id:"demo-admin",username:"admin",name:"Quản trị viên",email:"admin@vinfast.demo",phone:"",role:"admin",password:"admin123",demo:true}],changed=false;demos.forEach(function(d){if(!list.some(function(u){return u.username===d.username;})){list.push(d);changed=true;}});if(changed)write("vinfast-demo-users",list);}
    function session(){try{return JSON.parse(localStorage.getItem("vinfast-demo-session")||sessionStorage.getItem("vinfast-demo-session")||"null");}catch(error){return null;}}
    function current(){var s=session();if(!s)return null;return users().find(function(u){return (s.email&&u.email===s.email)||(s.username&&u.username===s.username);})||null;}
    function saveSession(user,remember){var value=JSON.stringify({email:user.email,username:user.username,role:user.role||"customer"});try{localStorage.removeItem("vinfast-demo-session");sessionStorage.removeItem("vinfast-demo-session");(remember?localStorage:sessionStorage).setItem("vinfast-demo-session",value);return true;}catch(error){return false;}}
    function closeMenu(){if(menu)menu.hidden=true;if(menuToggle)menuToggle.setAttribute("aria-expanded","false");}
    function renderMenu(user){
      if(!menuToggle||!menu)return;
      var label=menuToggle.querySelector("[data-account-label]"),avatar=menuToggle.querySelector("[data-account-avatar]");
      if(label){label.textContent=user?(user.name||user.username||"Tài khoản"):"";label.hidden=!user;}
      if(avatar){if(user)avatar.textContent=String(user.name||user.username||"V").charAt(0).toUpperCase();else avatar.innerHTML='<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8" r="3.5"></circle><path d="M5 21a7 7 0 0 1 14 0"></path></svg>';}
      menuToggle.classList.toggle("is-signed-in",Boolean(user));
      menuToggle.setAttribute("aria-label",user?(user.name||"Tài khoản"):"Tài khoản");
      if(!user){menu.innerHTML="";menu.hidden=true;return;}
      if(user.role==="admin"){menu.innerHTML='<p class="account-menu-greeting">Xin chào, '+escape(user.name||"Quản trị viên")+'</p><a href="' + route("admin") + '">Trang quản trị</a><button type="button" data-menu-logout>Đăng xuất</button>';return;}
      menu.innerHTML='<p class="account-menu-greeting">Xin chào, '+escape(user.name||"Khách hàng")+'</p><a href="' + route("account") + '" data-account-section-link="profile">Thông tin tài khoản</a><a href="' + route("account") + '" data-account-section-link="orders">Lịch sử đơn hàng</a><a href="' + route("account") + '" data-account-section-link="service">Bảo dưỡng - Sửa chữa</a><a href="' + route("account") + '" data-account-section-link="rental">Thuê Pin</a><a href="' + route("account") + '" data-account-section-link="charge">Lịch sử Sạc Pin</a><a href="' + route("account") + '" data-account-section-link="cars">Xe của tôi</a><button type="button" data-menu-logout>Đăng xuất</button>';
      menu.hidden=true;
    }
    function selectPanel(name){if(!profile)return;activePanel=name;profile.querySelectorAll("[data-account-panel]").forEach(function(p){p.hidden=p.dataset.accountPanel!==name;});profile.querySelectorAll("[data-account-panel-link]").forEach(function(b){var active=b.dataset.accountPanelLink===name;b.classList.toggle("is-current",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});}
    function itemCatalog(item) {
      if (item.catalog === "accessories" || item.productCatalog === "accessories") return "accessories";
      if (item.catalog === "cars" || item.catalog === "bikes" || item.productCatalog === "cars" || item.productCatalog === "bikes") return "vehicles";
      var catalogs = window.siteProducts || {};
      var names = Object.keys(catalogs);
      for (var i = 0; i < names.length; i += 1) {
        var products = catalogs[names[i]];
        if (Array.isArray(products) && products.some(function (product) { return product.id === item.id; })) {
          return names[i] === "accessories" ? "accessories" : "vehicles";
        }
      }
      if (/^(accessory-|lifestyle-)/i.test(item.image || "")) return "accessories";
      return "vehicles";
    }
    function orderForActiveTab(record) {
      var items = Array.isArray(record.items) ? record.items : [];
      if (!items.length) {
        var catalog = record.catalog || record.productCatalog || "vehicles";
        return (activeOrderKind === "accessories") === (catalog === "accessories") ? record : null;
      }
      var selected = items.filter(function (item) { return itemCatalog(item) === activeOrderKind; });
      if (!selected.length) return null;
      var filtered = Object.assign({}, record, {
        items: selected,
        model: selected.map(function (item) { return item.name + " × " + (item.quantity || 1); }).join(", ")
      });
      if (selected.some(function (item) { return item.price === null; })) filtered.total = null;
      else if (selected.every(function (item) { return Number.isFinite(item.price); })) {
        filtered.total = selected.reduce(function (sum, item) { return sum + item.price * (item.quantity || 1); }, 0);
      }
      return filtered;
    }
    function renderRecords(user) {
      Object.keys(sources).forEach(function (key) {
        var target = document.querySelector('[data-account-record-list="' + key + '"]');
        var source = sources[key];
        if (!target) return;
        var records = read(source[0], []);
        if (!Array.isArray(records)) records = [];
        records = records.filter(function (record) {
          return (!record.email && !record.userId) || record.email === user.email ||
            (record.userId && (record.userId === user.id || record.userId === user.username));
        });
        if (key === "orders") records = records.map(orderForActiveTab).filter(Boolean);
        if (!records.length) {
          var emptyTitle = key === "orders" ? "Chưa có đơn hàng trong mục này" : source[1];
          target.innerHTML = '<div class="account-empty-state"><span class="account-empty-icon" aria-hidden="true">○</span><h2>' + emptyTitle + '</h2><p>' + source[2] + '</p><a class="button button-primary" href="' + source[4] + '">' + source[3] + '</a></div>';
          return;
        }
        target.innerHTML = '<div class="account-record-list">' + records.map(function (record) {
          var itemSummary = Array.isArray(record.items) ? record.items.map(function (item) {
            return item.name ? item.name + " × " + (item.quantity || 1) : "";
          }).filter(Boolean).join(", ") : "";
          var title = record.model || itemSummary || record.vehicle || record.title || record.name || "Thông tin giao dịch";
          var details = [];
          if (record.type === "cart" && record.id) details.push("Mã đơn " + record.id);
          if (record.date) details.push(record.date);
          if (record.time) details.push(record.time);
          if (record.status) details.push(record.status);
          if (record.type === "cart") details.push(record.total === null ? "Giá liên hệ" : Number.isFinite(record.total) ? new Intl.NumberFormat("vi-VN").format(record.total) + " ₫" : "");
          return '<article><strong>' + escape(title) + '</strong><span>' + escape(details.filter(Boolean).join(" · ") || "Đã lưu trên thiết bị") + '</span></article>';
        }).join("") + '</div>';
      });
    }
    function render(){var user=current();window.siteCurrentUser=user;var siteFooter=document.querySelector("[data-site-footer]");if(siteFooter&&document.body.dataset.page==="account")siteFooter.hidden=!user;if(signedOut)signedOut.hidden=Boolean(user);if(profile)profile.hidden=!user;if(accountPage)accountPage.classList.toggle("is-signed-in",Boolean(user));renderMenu(user);if(!user)return;document.querySelectorAll("[data-profile-name],[data-profile-fullname]").forEach(function(n){n.textContent=user.name||user.username;});document.querySelectorAll("[data-profile-email]").forEach(function(n){n.textContent=user.email;});document.querySelectorAll("[data-profile-username]").forEach(function(n){n.textContent=user.username||"—";});document.querySelectorAll("[data-profile-phone]").forEach(function(n){n.textContent=user.phone||"Chưa cập nhật";});document.querySelectorAll("[data-profile-avatar]").forEach(function(n){n.textContent=String(user.name||user.username).charAt(0).toUpperCase();});renderRecords(user);selectPanel(activePanel);}
    function updateButton(form,button){button.disabled=!form.checkValidity();}
    function showForm(which){var reg=which==="register";login.hidden=reg;register.hidden=!reg;message(loginMessage,"","");message(registerMessage,"","");}
    function logout(){try{localStorage.removeItem("vinfast-demo-session");sessionStorage.removeItem("vinfast-demo-session");}catch(error){}login.reset();register.reset();activePanel="profile";activeOrderKind="vehicles";showForm("login");render();closeMenu();if(document.body.dataset.page!=="account")location.href=route("account");}
    seed();[login,register].forEach(function(form){var button=form.querySelector("[type=submit]");form.addEventListener("input",function(){updateButton(form,button);});form.addEventListener("change",function(){updateButton(form,button);});});
    document.querySelector("[data-show-register]").addEventListener("click",function(){showForm("register");});document.querySelector("[data-show-login]").addEventListener("click",function(){showForm("login");});
    document.querySelectorAll("[data-toggle-password]").forEach(function(b){b.addEventListener("click",function(){var input=login.elements.password,show=input.type==="password";input.type=show?"text":"password";b.setAttribute("aria-label",show?"Ẩn mật khẩu":"Hiện mật khẩu");});});
    document.querySelector("[data-account-help]").addEventListener("click",function(){message(loginMessage,"Hãy liên hệ bộ phận hỗ trợ để đặt lại mật khẩu trong bản demo này.","");});
    login.addEventListener("submit",function(event){event.preventDefault();var identifier=login.elements.identifier.value.trim().toLowerCase(),password=login.elements.password.value;var user=users().find(function(u){return (u.username&&u.username.toLowerCase()===identifier)||(u.email&&u.email.toLowerCase()===identifier);});if(!user){message(loginMessage,"Tài khoản hoặc mật khẩu không chính xác.","is-error");return;}var check=user.passwordSalt&&user.passwordHash?hash(password,user.passwordSalt).then(function(v){return v===user.passwordHash;}):Promise.resolve(password===user.password);check.then(function(valid){if(!valid){message(loginMessage,"Tài khoản hoặc mật khẩu không chính xác.","is-error");return false;}return saveSession(user,login.elements.remember.checked);}).then(function(saved){if(!saved){message(loginMessage,"Không thể lưu phiên đăng nhập.","is-error");return;}render();closeMenu();location.href=route(user.role==="admin"?"admin":"account");}).catch(function(){message(loginMessage,"Không thể xác minh tài khoản trong trình duyệt này.","is-error");});});
    register.addEventListener("submit",function(event){event.preventDefault();if(register.elements.password.value!==register.elements.passwordConfirm.value){message(registerMessage,"Mật khẩu nhập lại không khớp.","is-error");return;}var password=register.elements.password.value;if(!/[A-Z]/.test(password)||!/[a-z]/.test(password)||!/\d/.test(password)){message(registerMessage,"Mật khẩu cần có chữ hoa, chữ thường và ít nhất một số.","is-error");return;}var email=register.elements.email.value.trim().toLowerCase(),list=users();if(list.some(function(u){return u.email===email;})){message(registerMessage,"Email này đã được đăng ký.","is-error");return;}var base=(email.split("@")[0].replace(/[^a-z0-9._-]/gi,"")||"khachhang").toLowerCase(),username=base,n=1;while(list.some(function(u){return u.username===username;}))username=base+(n++);var saltValue;try{saltValue=salt();}catch(error){message(registerMessage,"Không thể tạo tài khoản trong trình duyệt này.","is-error");return;}hash(password,saltValue).then(function(passwordHash){list.push({id:String(Date.now()),username:username,name:register.elements.name.value.trim(),email:email,phone:register.elements.phone.value.trim(),role:"customer",passwordSalt:saltValue,passwordHash:passwordHash});if(!write("vinfast-demo-users",list)){message(registerMessage,"Không thể lưu tài khoản.","is-error");return;}register.reset();updateButton(register,registerButton);showForm("login");login.elements.identifier.value=username;updateButton(login,loginButton);message(loginMessage,"Đăng ký thành công. Tên tài khoản của bạn là "+username+". Hãy đăng nhập.","is-valid");}).catch(function(){message(registerMessage,"Không thể tạo tài khoản. Hãy mở website qua Live Server.","is-error");});});
    var edit=document.querySelector("[data-profile-edit]"),view=document.querySelector("[data-profile-view]");document.querySelector("[data-profile-edit-toggle]").addEventListener("click",function(){var u=current();if(!u)return;edit.elements.name.value=u.name||"";edit.elements.email.value=u.email||"";edit.elements.phone.value=u.phone||"";view.hidden=true;edit.hidden=false;});document.querySelector("[data-profile-edit-cancel]").addEventListener("click",function(){edit.hidden=true;view.hidden=false;});edit.addEventListener("submit",function(event){event.preventDefault();var u=current(),list=users(),email=edit.elements.email.value.trim().toLowerCase();if(list.some(function(x){return x.id!==u.id&&x.email===email;})){message(document.querySelector("[data-profile-edit-message]"),"Email này đã được sử dụng.","is-error");return;}u.name=edit.elements.name.value.trim();u.email=email;u.phone=edit.elements.phone.value.trim();if(!write("vinfast-demo-users",list)){message(document.querySelector("[data-profile-edit-message]"),"Không thể lưu thay đổi.","is-error");return;}saveSession(u,Boolean(localStorage.getItem("vinfast-demo-session")));render();edit.hidden=true;view.hidden=false;message(document.querySelector("[data-profile-edit-message]"),"Thông tin đã được cập nhật.","is-valid");});
    profile.querySelectorAll("[data-account-panel-link]").forEach(function(b){b.addEventListener("click",function(){selectPanel(b.dataset.accountPanelLink);});});document.querySelectorAll("[data-order-kind]").forEach(function(b){b.addEventListener("click",function(){
      activeOrderKind=b.dataset.orderKind;
      document.querySelectorAll("[data-order-kind]").forEach(function(t){t.classList.toggle("is-current",t===b);t.setAttribute("aria-pressed",String(t===b));});
      var user=current();if(user)renderRecords(user);
    });});
    if(menuToggle)menuToggle.addEventListener("click",function(event){if(!current())return;event.preventDefault();menu.hidden=!menu.hidden;menuToggle.setAttribute("aria-expanded",String(!menu.hidden));});
    document.addEventListener("click",function(event){
      var link=event.target.closest("[data-account-section-link]");
      if(link){
        event.preventDefault();
        var requestedPanel=link.dataset.accountSectionLink;
        closeMenu();
        if(document.body.dataset.page!=="account"){
          window.location.href=route("account")+"#"+requestedPanel;
          return;
        }
        activePanel=requestedPanel;
        selectPanel(activePanel);
        return;
      }
      if(event.target.closest("[data-menu-logout], [data-account-menu-logout]")){event.preventDefault();logout();return;}
      if(menuRoot&&!menuRoot.contains(event.target))closeMenu();
    });
    document.querySelectorAll("[data-account-logout]").forEach(function(b){b.addEventListener("click",logout);});    window.addEventListener("hashchange", function () {
      if (location.hash === "#account") render();
    });
    window.addEventListener("vinfast:ordersChanged", function () {
      var user = current();
      if (user) renderRecords(user);
    });
    window.addEventListener("storage", function (event) {
      if (event.key !== "vinfast-demo-orders") return;
      var user = current();
      if (user) renderRecords(user);
    });
    render();updateButton(login,loginButton);updateButton(register,registerButton);
  }};
}());

