# CLAUDE.md

Repo này là **Sổ Tập** (https://huynhduc1007.github.io/lichtap/): sổ tập, ăn uống, chạy bộ của Duc, gắn với Project "Gym". Nguyên tắc coaching, chấn thương, lịch tập nằm trong hướng dẫn của Project Gym. Khi sửa nội dung tập luyện hoặc dinh dưỡng trong app, theo đúng các nguyên tắc đó. Luôn trả lời bằng tiếng Việt.

## Làm việc với repo

- **Không commit thẳng vào `main`.** Mỗi thay đổi: tạo branch → commit → push → mở PR. Chỉ merge khi Duc nói rõ "merge".
- Toàn bộ app nằm trong một file `index.html` (HTML + CSS + JS, không build). GitHub Pages phục vụ từ `main`.
- **Giữ tương thích dữ liệu:** dữ liệu nằm trong `localStorage` khoá `pt-log-v1`. Không đổi tên khoá, không xoá trường cũ. Trường mới phải có giá trị mặc định trong `BLANK()`.
- Lịch race và các ngày đặc biệt nằm trong object `PLAN` (theo ngày), giai đoạn trong `PHASES`, bài tập trong `PROGRAM`. Mọi thay đổi chương trình hoặc dinh dưỡng phải thêm một dòng vào `CHANGELOG`, kèm lý do và nguồn (tác giả + năm).
- Trước khi mở PR: kiểm tra cú pháp JS và mở app ở khung 390 px, cả nền sáng lẫn tối, không có lỗi console.
- Bốn mục: Hôm nay, Buổi tập, Tiến triển, Quy đổi. Lịch mở từ Buổi tập, Race mở từ Tiến triển. Link cũ `#check-in` và `#an-uong` vẫn chạy (`ALIAS`).
- Chụp món: nút giữa thanh dưới là ô chọn ảnh có `capture`, bấm là mở máy ảnh. Món chụp là một mục trong `food.ex` có thêm `it` (từng món), `ph` (mã ảnh), `ai`, `u`, `rp`. Ảnh nằm trong IndexedDB `so-tap-anh` của máy, không vào bản sao lưu. `READER` là địa chỉ dịch vụ đọc ảnh, trống thì nhập tay; không để khoá nào trong repo. Mã dịch vụ ở `doc-anh/worker.js`, chạy trên Cloudflare tên `so-tap-doc-anh` (gắn `AI`, Durable Object `KHOA`; biến `MO_HINH`, `NGAY`, `TRAN`, `MO_DEN`). Chỉ ghép được một máy, và chỉ khi `MO_DEN` còn hạn: mở ngắn lúc cần, xong để trống. Giữ gói miễn phí.
- Ăn trong ngày nằm ở trường `food` (theo ngày); kế hoạch bữa ở `MEALS`, số liệu thực phẩm ở `FD`, `CK`, `OUT`.
- Hình cơ ở `img/anat/` (CC BY-SA 4.0, giữ dòng ghi nguồn trong app). Hình động vẽ bằng `stage3d.js` từ `model.bin.gz` và `motion.json.gz` (máy không vẽ được 3D thì dùng hai hình tĩnh `-0`, `-1`). Đổi mô hình hay chuyển động thì tăng cả `C` và `IMG` trong `sw.js`, và `IMG_CACHE` trong `index.html`. Bài mới cần thêm vào `motion.json.gz`, `FIG`, `X`, `V`, `STP`; số ký tự trong `STP` phải bằng số bước của `how`.
- Repo công khai: không đưa cân nặng, số đo, món đã ăn hay ảnh của Duc vào code hoặc PR.
- `sw.js` lưu đệm cho dùng offline. Khi đổi danh sách file cốt lõi thì tăng tên cache.
- Biểu tượng app là `img/icon-2027-*.png`. Đổi hình thì đổi tên file, vì iPhone giữ biểu tượng cũ của app đã thêm. Nút sao lưu dùng bảng Chia sẻ khi mở từ màn hình chính, đừng đổi lại thành link tải.
