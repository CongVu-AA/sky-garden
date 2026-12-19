# Validation — R7.6 source extraction

## PASS quan sát thực tế
- 434 file tài nguyên, 479 khai báo: kiểm tra byte count và SHA-256 bằng tools/verify.py; tập file khớp manifest.
- SHA-256 của bản release nguyên gốc khớp baseline.
- 19 file JavaScript: node --check thành công.
- Chromium: nạp bản source được inline từ 19 classic scripts riêng và các CSS/asset đã tách (không sử dụng code baseline để thay source). 409/409 ảnh runtime có naturalWidth > 0, UI renderer ready, 27 chậu, 13 cây trồng chính.
- 15 modal: shop, buy, house, mushroom floor 1, mushroom floor 2, warrior equipment, quests, auto, pot upgrade, expedition map, warehouse, personal skills, profile, giftcode, guide. Mở được, không thấy ảnh tải lỗi trong lượt kiểm tra.
- Thăm vườn và về nhà thành công.
- Thu năng lượng lò tầng 1: cộng vàng và phân đúng; nâng từ cấp 1 lên 2: trừ đúng vàng và cỏ 4 lá.
- Không có pageerror hoặc HTTP response >=400 trong lượt source test.

## Chưa xác nhận
- Chromium có URLBlocklist = *; tải trực tiếp qua localhost và URL giả lập bị chặn. Vì vậy dùng page.set_content với dữ liệu trích từ source để kiểm tra script order và game runtime. Chưa kiểm thử trực tiếp HTTP trên máy Windows của người dùng.
- Google Fonts bị chặn trong lượt kiểm thử, sử dụng fallback.
- Lượt browser test đối chiếu với bản baseline kết thúc do timeout sau khi source đã báo PASS. Không tuyên bố pixel-perfect hoặc kiểm thử toàn bộ gameplay.
- Build standalone đã tạo thành công; source test dùng phiên bản inline giữ 19 thẻ script, còn build dist gộp 18 script gameplay lại thành một khối như baseline. Chưa chạy lại toàn bộ smoke suite trên file dist gộp.
