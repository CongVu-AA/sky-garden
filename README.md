# KVTM R14 — Vườn mây và chậu 12 con giáp

- Mở `index.html` qua máy chủ web hoặc chạy `RUN_GAME.bat` trên Windows.
- Mở `chau.html?bo=giap` để xem 12 dòng chậu và `chau.html?bo=ti-than` để trồng thử trên Bạch Xà và Kim Hầu.
- Bản lưu trình duyệt dùng khóa `kvtm_save_v14`. Giữ nguyên địa chỉ và trình duyệt khi nâng cấp từ R13.
- Chạy `python tools/verify.py` để kiểm tra tài nguyên, sau đó chạy `python tools/build.py` để tạo `dist/KVTM.html`.
- Kiểm tra bằng Node.js với `node tests/pots.cjs`, `node tests/atelier.cjs`, `node tests/planter.cjs` và `node tests/gifts.cjs`.

---

# KVTM R13 — Advanced Farming

Chạy `RUN_GAME.bat` và mở http://127.0.0.1:8788/ bằng cùng Chrome/profile như R12. Tự nhập bản lưu hợp lệ v12/v11/v10/v9/v8, giữ nguyên khóa cũ. Hãy xuất JSON từ Hồ sơ trước khi cập nhật. Không chạy đồng thời nhiều tab hoặc server cũ.

- Menu chậu/thú giữ tầng → Thông tin; Hồ sơ → Bộ sưu tập; Nâng cấp chậu → Đúc chậu.
- Gameplay trồng trọt và giao dịch chậu tập trung thêm ở `src/gameplay/farming.js`; lưu trong `kvtm_save_v13`.
- Build `py tools/build.py`. Kiểm tra `py tools/verify.py` và `node tools/test-r13.cjs`. Bản HTML độc lập ở `dist/KVTM.html`.
- Chi tiết thay đổi, thông số remake và giới hạn kiểm thử native reload: `docs/R13_VALIDATION.md`.

---

# KVTM R12 — Core Gameplay & Save Integrity

Chạy `RUN_GAME.bat`, mở http://127.0.0.1:8788/ bằng cùng Chrome/profile như R11. R12 tự nhập bản lưu hợp lệ v11/v10/v9/v8 cùng origin, không ghi đè các khóa cũ. Hồ sơ → Lưu ngay / Xuất bản lưu / Nhập bản lưu / Sổ khu vườn. Không mở nhiều tab cùng lúc. Kiểm thử native localhost bị chặn ở môi trường phát triển; cần xác nhận trên máy người dùng. Xem docs/R12_VALIDATION.md.

Build `py tools/build.py`; kiểm tra `py tools/verify.py` và `node tools/test-r12.cjs`. Bản độc lập: dist/KVTM.html.

---

# KVTM R11 — Natural Progression

Chạy `RUN_GAME.bat` rồi vào http://127.0.0.1:8788/ (cùng Chrome/profile và URL như R10). R11 dùng `kvtm_save_v11`, tự nhập v10/v9/v8 nếu có cùng origin; giữ bản lưu cũ. Hồ sơ → Lưu ngay / Xuất bản lưu / Nhập bản lưu. Không mở nhiều tab. Đọc `docs/R11_VALIDATION.md` để biết các thay đổi và giới hạn kiểm thử.

Nhiệm vụ hằng ngày → Chính tuyến. Kiểm tra: `node tools/test-cloud.cjs`, `node tools/test-offline.cjs`, `node tools/test-career-r11.cjs`, `py tools/verify.py`. Build: `py tools/build.py`. Bản HTML độc lập: `dist/KVTM.html`.

---

Lịch sử phiên bản:

# KVTM R10 — Offline Career & Save Reliability

Chạy `RUN_GAME.bat` rồi mở **http://127.0.0.1:8788/** bằng cùng Chrome/profile đã chơi R9.1. Nếu vẫn còn server cũ, đóng server cũ trước. Không đổi cổng hoặc hostname. R10 tự đọc bản lưu hợp lệ R9/R8 cùng origin; giữ nguyên khóa cũ. Hồ sơ → Lưu ngay / Xuất bản lưu / Nhập bản lưu. Xuất JSON định kỳ để tránh mất khi xóa dữ liệu trình duyệt. Không chơi đồng thời nhiều tab. Có bản HTML tự chứa trong dist/KVTM.html, nhưng nên chạy bằng địa chỉ cố định để đảm bảo origin nhất quán.

Xem `docs/R10_VALIDATION.md` về các thay đổi, kiểm thử và giới hạn. Kiểm thử native localhost bị chặn trong môi trường phát triển; test mô phỏng và Chromium inline đã pass. Thông số cân bằng R10 là đề xuất remake.

Kiểm tra: `node tools/test-offline.cjs`, `node tools/test-cloud.cjs`, `py tools/verify.py`. Build: `py tools/build.py`. Không cần npm/database để chơi.

---
## Lịch sử phiên bản (tham khảo)
# KVTM R9.1 — Gem Asset Integration

3 PNG ngọc mới, giữ bản ảnh gốc trong release/R9_1_asset_originals. Giữ khóa lưu kvtm_save_v9 và các quy tắc R9. Xem docs/R9_1_VALIDATION.md.

## Lịch sử R9
# KVTM R9 — Cloud Progression

Tiếp tục R8; chạy RUN_GAME.bat và mở http://127.0.0.1:8788/ hoặc dist/KVTM.html. R9 sử dụng khóa lưu riêng kvtm_save_v9; nhập bản lưu R8 hợp lệ cùng origin nếu chưa có R9, không ghi đè R8. Các tầng đã mở trước đó được giữ lại. Hồ sơ mới bắt đầu tầng 1.

- Quy tắc mở tầng, nhiệm vụ mở tầng, Ngũ Sắc, Đá Mặt Trăng và Giếng Thần: src/core/cloud-progression.js.
- 4 SVG riêng trong assets/items/cloud, không thay đổi bất kỳ byte nào của 434 asset cũ.
- Chạy `node tools/test-cloud.cjs`, `py tools/verify.py`, `py tools/build.py`.
- Xem docs/R9_CLOUD_RULES.md và docs/R9_VALIDATION.md. Các thông số chưa xác minh là thiết kế remake, không phải bảng VNG chính thức.

---
## Lịch sử R8 (tham khảo, quy tắc mở tầng và khóa lưu đã được R9 thay thế)

# Khu Vườn Trên Mây — R8 Offline Progression

Bản R8 tiếp tục source R7.6. Chạy bằng `RUN_GAME.bat`, mở `http://127.0.0.1:8788/` bằng Chrome. Cần Python 3; không cần npm hay database. Có thể mở `dist/KVTM.html` độc lập, nhưng nên dùng một URL cố định để giữ bản lưu.

## Lưu tiến trình
- R7.6 chỉ lưu một phần thông tin trong `kvtm_save_v3`, khởi tạo lại vườn và kho mỗi lần nạp.
- R8 sử dụng `kvtm_save_v8` cùng bản sao trước đó `kvtm_save_v8_backup` trong localStorage. Lưu khi cập nhật HUD, định kỳ 5 giây và khi rời trang/ẩn tab. Khi khởi động lại, khôi phục cây, chậu, kho, trang bị, nhiệm vụ, các lò, tài nguyên và các cấu hình trong danh sách SAVE_FIELDS.
- R8 bắt đầu hồ sơ mới cấp 1. Không nhập bản lưu demo v3 vì chỉ có một số trường và không có dữ liệu vườn/kho. Không xóa hoặc sửa khóa lưu cũ. Mỗi origin/trình duyệt/profile có dữ liệu riêng. Xóa dữ liệu trang web sẽ mất bản lưu; không có cloud sync. Không mở nhiều tab chơi cùng một hồ sơ.
- Cây sử dụng mốc thời gian thực nên có thể tiếp tục trưởng thành khi đóng game. Không chạy tự động thu hoạch hoặc tạo vàng trong lúc offline; không mô phỏng toàn bộ thế giới lúc đóng.
- Lượt chiến đấu đang chạy, animation, giao diện tạm thời không được tiếp tục; lượt đã dùng được ghi nhận. Save hỏng thử phục hồi bản sao; nếu cả hai hỏng, không tự ghi đè.

## Cân bằng mới (giá trị thiết kế remake, không phải bảng VNG xác minh)
- Cấp 1, 25.000 Vàng, 20 Cỏ 4 Lá, 5 Xu; 3 chậu đất đang trồng, 3 chậu dự trữ, hạt giống và dụng cụ cơ bản. Không tặng sẵn 19 tầng chậu VIP.
- Hai tầng đầu mở sẵn. Mỗi 3 cấp mở một tầng tiếp theo; tầng 19 ở cấp 52, tầng 20 vẫn cần ngọc và điều kiện cấp. Các bản đồ mở từ cấp 5–15. Hạt giống cao cấp có điều kiện cấp.
- 13 cây chính: 15 phút đến 4 giờ (thời gian cơ bản, thay đổi theo chăm sóc). Điều chỉnh giá hạt, sản lượng, EXP. EXP lên cấp theo công thức tăng dần, bỏ thưởng 500.000 Vàng + Artemis mỗi cấp. Năng lực có tác dụng đến thu hoạch.
- Thu năng lượng lò nấm mỗi 30 phút, sò mỗi giờ, gỗ hồi 10 phút, mỏ hồi 10 phút sau thu. Sửa lỗi clover/clovers. Thêm giới hạn phần thưởng ngày, giảm thưởng demo, bỏ nạp Xu giả miễn phí, giảm thưởng sâu/bướm, chăm sóc bạn bè và một số sự kiện.
- Tự động bón phân được thực thi, tự động thu hoạch dùng chung đường tính thưởng với thao tác tay. Nhiệm vụ theo ngày, thống kê tổng không bị xóa.
- Chiến binh: chỉ số dựa cấp và sao, không cộng dồn vì mở UI, tiêu hao vật phẩm khi trang bị, giới hạn lượt đấu. Khiêu chiến nhanh dùng mô phỏng sát thương thay cho xác suất thắng dựng sẵn. Chưa phải tái tạo đầy đủ hệ chiến đấu gốc.

## Thay đổi kỹ thuật
`src/core/progression.js` và `src/core/persistence.js` chứa policy tiến trình và lưu. Cân bằng cây nằm ở `src/data/catalogs.js`. Các module cũ giữ cấu trúc. `tools/build.py` dựng HTML, `tools/verify.py` kiểm tra tài nguyên. `release/KVTM_R7_6_Original.html` là baseline không sửa. Xem `docs/R8_VALIDATION.md` để biết giới hạn kiểm thử.

## Assets
Giữ nguyên toàn bộ 434 file độc lập và 479 khai báo từ R7.6, xác minh SHA-256. ZIP_STORED, không resize/re-encode. Google Fonts vẫn là URL ngoài với fallback.

## Giới hạn
Đây là đợt triển khai nền tảng tiến trình, không phải hoàn tất mọi tính năng nguyên bản. Chưa có bảng dữ liệu gốc VNG được xác minh; cần cân bằng dài hạn, hoàn thiện hệ kinh tế cuối game, nhiệm vụ nhiều vòng, chiến binh/trang bị theo item thực, bạn bè online, sự kiện, toàn bộ hoạt động và kiểm thử hồi quy. Dữ liệu offline không chống được chỉnh localStorage/đồng hồ hệ thống. Không có backend hoặc tài khoản Online.

## Tài liệu kiến trúc R7.6 gốc
## Phát triển
- `index.html`: cấu trúc HTML và thứ tự nạp các stylesheet/script.
- `src/assets/registry.js`: tên tài nguyên runtime -> đường dẫn ảnh/âm thanh.
- `src/core/`: viewport, trạng thái, khởi tạo.
- `src/data/`: catalogue chậu, hạt giống, phân bón, vật phẩm, bạn bè.
- `src/gameplay/`: khởi tạo vườn, tương tác, chiến đấu, lò luyện nấm.
- `src/ui/`: HUD/kho, shop, popup, nâng cấp, các hoạt động, renderer UI R7.
- `src/render/`: Canvas, sprite, anchor, animation chậu/cây, game loop.
- `src/input/`: chuột, kéo thả, bàn phím, điều khiển.
- `src/platform/`: nhạc nền và âm thanh tổng hợp bằng WebAudio.
- `src/styles/`: CSS nền, theme R7 và các điều chỉnh đã tích hợp.
- `assets/`: ảnh/nhạc được trích xuất nguyên byte, phân loại theo nhóm.
- `docs/asset-manifest.json`: tất cả tên khai báo, đường dẫn, MIME, kích thước ảnh, byte, SHA-256.
- `docs/asset-sha256.txt`: checksum từng file asset duy nhất.
- `tools/verify.py`: kiểm tra checksum, danh mục và đường dẫn baseline.
- `tools/build.py`: dựng HTML tự chứa từ source hiện tại; không cần thư viện ngoài.

Sau khi sửa source, chạy:
```powershell
py tools/verify.py
py tools/build.py
```
Build xuất ra `dist/KVTM.html`. Nếu chủ động sửa hoặc thêm asset, cập nhật manifest (tên, MIME, byte, SHA-256) tương ứng. Không sửa trực tiếp bản `release/` dùng làm baseline.

