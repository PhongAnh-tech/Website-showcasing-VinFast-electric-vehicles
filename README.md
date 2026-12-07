# Website giới thiệu VinFast

Website tĩnh dùng một tệp HTML `index.html` với các khu vực trang được chuyển qua hash trong URL (ví dụ `#cars`, `#accessories`), cùng CSS3 và JavaScript thuần. Nội dung được dựng theo cấu trúc và mẫu trong `Promt1.docx`, `Promt2.docx`, `Code2.docx` và `Code3.docx`. Ảnh trong `Promt2.docx` đã được làm nét nhẹ và đặt tại các vùng tương ứng; ảnh sản phẩm nền phẳng được tách nền, còn ảnh banner, sự kiện và dịch vụ giữ nguyên bối cảnh.

## Chạy website

- Mở `index.html` trực tiếp trên trình duyệt, hoặc mở thư mục này bằng VS Code và chạy `index.html` qua Live Server.
- Không cần cài framework hay build project. Font Be Vietnam Pro có khai báo Google Fonts; nếu không có mạng sẽ dùng font dự phòng.

## Trang và chức năng

Thứ tự điều hướng: Trang chủ, Giới thiệu, Ô tô, Xe máy điện, Phụ kiện xe, Dịch vụ hậu mãi, Pin và trạm sạc, Lưu trữ năng lượng, Tài khoản, Đăng ký lái thử. Tất cả nội dung trang nằm trong `index.html`; header, footer và chuyển trang được quản lý bởi `js/main.js`.

- Tìm kiếm, sắp xếp và lọc danh mục hoạt động trên danh sách phụ kiện. Tìm kiếm và sắp xếp tên hoạt động trên danh sách ô tô/xe máy điện.
- Giỏ hàng hỗ trợ thêm, tăng/giảm số lượng, xóa và tính tạm tính; dữ liệu được lưu trong `localStorage`. Chưa có đặt hàng hoặc thanh toán.
- Trang tài khoản hỗ trợ đăng ký, đăng nhập, ghi nhớ phiên và đăng xuất trên trình duyệt này. Mật khẩu được dẫn xuất bằng PBKDF2; đây chỉ là chức năng minh họa phía trình duyệt, không thay thế xác thực máy chủ.
- Form lái thử kiểm tra thông tin và lưu đăng ký trong trình duyệt.
- Danh sách, giá xe máy điện và danh mục phụ kiện được cập nhật theo nội dung trong `Code2.docx`; giá hiển thị chưa kết nối dữ liệu bán hàng.

## Thay ảnh placeholder

Ảnh đã xử lý nằm trong `assets/images/`, với tên tệp mô tả mục đích (ví dụ `home-banner-01.png`, `car-vf2.png`, `accessory-tote-fashion.png`). Có thể thay tệp ảnh bằng ảnh cập nhật cùng tên để giữ nguyên bố cục và đường dẫn.

Ảnh dịch vụ hậu mãi được lấy từ mẫu Word và lưu trong `assets/images/` với tên `service-warranty-10-years.png`, `service-repair-time.png` và `service-nationwide-workshops.png`. Ảnh trang năng lượng chưa có trong tài liệu Word nên khu vực đó vẫn là placeholder.
