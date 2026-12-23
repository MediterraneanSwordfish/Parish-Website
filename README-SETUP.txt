GIÁO XỨ — WEBSITE FINAL

1. Giữ toàn bộ cấu trúc thư mục. Deploy qua GitHub kết nối Netlify.
2. Environment variables trong Netlify: PARISH_GITHUB_REPO, PARISH_GITHUB_TOKEN (Contents read/write chỉ repo này), PARISH_ADMIN_PASSWORD (mật khẩu dài và ngẫu nhiên). Không đưa secrets vào Git.
3. Mở /admin.html để xuất bản thông điệp; Netlify triển khai lại sau commit GitHub. Trang admin sử dụng mật khẩu chung, chưa có MFA hay rate limiting: CHƯA ĐỦ ĐIỀU KIỆN quản trị production. Nên bảo vệ /admin.html và endpoint bằng Netlify Identity/SSO hoặc lớp xác thực MFA, và WAF/rate limits trước khi đưa vào hoạt động chính thức.
4. Ảnh thật chưa được cung cấp: images/cha-duc-vuong.png và images/cha-minh-phu.png. Website hiển thị chữ viết tắt đến khi có ảnh.
5. Voice sử dụng Web Speech API, yêu cầu nhấn nút, cần giọng vi-VN được cài trên thiết bị. Kiểm tra thủ công trên Chrome/Edge/Android/iOS.
6. Dùng HTTPS và thử các đường dẫn nội bộ. Chạy trực tiếp file:// có thể khiến fetch JSON không hoạt động.
