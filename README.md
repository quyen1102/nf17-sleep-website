# Sleep Tracker · web quảng bá

Bản xem trước công khai tại https://quyen1102.github.io/nf17-sleep-website/ (GitHub Pages, nhánh `main`), vẫn đặt `noindex` và chưa có liên kết cài đặt. **Sleep Tracker** là tên hiển thị hiện tại của app; chưa quyết định tên App Store ở đây. Câu chuyện: **Một đêm, một câu chuyện**. Người dùng thư giãn trước khi ngủ → chọn theo dõi âm thanh → xem báo cáo sáng hôm sau → mở lại các đêm theo tuần và lịch tháng.

## Xem trang
```sh
python3 -m http.server 3217 --bind 127.0.0.1
```
- `/` tiếng Việt; `/en/` English; `/support/` và `/privacy/` là bản nháp song ngữ.
- HTML/CSS/JS tĩnh, không cần build, tương thích đường dẫn thư mục. Không tải CDN, không thêm analytics của trang, không bắt đầu video tự động.
- Các hình SVG dùng trong phiên bản thiếu ảnh chụp là minh họa gốc của chiến dịch, **không phải màn hình ứng dụng**.
- `assets/moon.svg` là biểu tượng điều hướng do chiến dịch tạo, không phải icon App Store chính thức. Newsreader lấy từ dự án app; giấy phép tại `assets/OFL-Newsreader.txt`.

## Thêm ảnh thật và phim
Đặt ảnh WebP tại `assets/{vi,en}/{prepare,report,sounds,trends}.webp`. Chỉ thêm ảnh đúng locale từ app chạy, chứa dữ liệu QA tổng hợp; đừng dùng ảnh có dữ liệu cá nhân. Đặt MP4 đã duyệt vào `assets/story.mp4` và poster tùy chọn `assets/story-poster.png`, rồi chạy:

```sh
python3 scripts/media.py
python3 scripts/check.py
```

Dải ảnh ở mục `#screens` dùng `assets/store/{vi,en}/*.webp`, dựng từ `../nf17-sleep-store-kit` bằng `npm run web`. Khung ghi tên hiện tại của app (Sleep Tracker), khác bộ ảnh store đang dùng tên tạm Lunorest.

Nút xem video chỉ xuất hiện khi có MP4; thiếu ảnh nào thì giữ minh họa có nhãn của cảnh đó. Thêm phụ đề độc lập trước khi đưa phim có lời nói lên web; phim không lời vẫn cần cho thấy câu chuyện bằng hình. `assets/media.js` là manifest cho client, không khai đường dẫn không có thật. Xem cài đặt ngôn ngữ qua hai phạm vi URL, không phụ thuộc localStorage hoặc JS để đọc nội dung.

## Đối chiếu tuyên bố với mã app 40b8d546

| Nội dung | Nguồn | Điều kiện |
|---|---|---|
| Âm ru, hẹn giờ, thở 4–6 | `lib/features/tracking/presentation/pages/prepare_sleep_page.dart` | Tùy chọn của người dùng |
| Ngáy, ho, nói mớ; chỉ đo thời gian | `lib/features/tracking/presentation/pages/tracking_page.dart` | Theo dõi âm thanh cần bật micro; nhận diện không bảo đảm |
| Báo cáo từng đêm, nghe đoạn đã lưu | `lib/features/report/presentation/pages/morning_report_page.dart`, `night_explorer_page.dart` | Cần dữ liệu phiên và clip đã lưu |
| So tuần, lịch tháng | `lib/features/report/presentation/` và `pages/sleep_history_page.dart` | Lịch tháng không phải báo cáo thống kê tháng |
| Giai đoạn ngủ | `health_night_section.dart` | Chỉ khi có dữ liệu Apple Health tương thích; không phải chẩn đoán |

### Trước khi public
Thay trạng thái preview bằng tên, iPhone App Store ID và URL xác minh; thêm kênh hỗ trợ và chính sách đã duyệt; sửa `noindex`, `robots.txt`, canonical/OG và sitemap nếu triển khai. Không tự đưa liên kết tải thử nghiệm lên trang public. Không áp dụng tái sử dụng máy móc từ QR Pro; không thay metadata hay deploy từ repo này khi chưa duyệt.


## QA bản nháp
- `python3 scripts/check.py`: bốn trang; anchor, đường dẫn và asset CSS hợp lệ; alt text đầy đủ; tất cả có noindex.
- Chrome/Playwright: VI + EN tại 390 px và 1440 px; không cuộn ngang, font và ảnh tải thành công, CTA tới đúng cảnh, FAQ mở/đóng, đổi ngôn ngữ, trang hỗ trợ/quyền riêng tư và không lỗi mạng. Ngày 21/12/2026 đã chạy lại với ảnh thật, phim và dải ảnh màn hình.
- Khi máy có Playwright, từ server ở trên chạy `node scripts/browser-check.cjs`. Có thể chỉ định `PLAYWRIGHT_PATH` (thư mục module), `CHROME_PATH`, `SITE_URL` hoặc `WEB_QA_SHOTS` để xuất ảnh.
