# Hướng dẫn sử dụng — Bảng giá & Lợi nhuận

Tài liệu dành cho người **không biết code**. Làm lần lượt từ trên xuống; phần 1–4 chỉ cần làm **một lần**.

---

## Mục lục

1. [App gồm những gì, dữ liệu nằm ở đâu](#1-app-gồm-những-gì-dữ-liệu-nằm-ở-đâu)
2. [Tạo Google Sheets và dán Apps Script](#2-tạo-google-sheets-và-dán-apps-script)
3. [Bật GitHub Pages để có đường link app](#3-bật-github-pages-để-có-đường-link-app)
4. [Mở app lần đầu](#4-mở-app-lần-đầu)
5. [Cách dùng hằng ngày](#5-cách-dùng-hằng-ngày)
6. [Cập nhật Code.gs khi có phiên bản mới](#6-cập-nhật-codegs-khi-có-phiên-bản-mới)
7. [Tài khoản nhân viên, đổi mật khẩu, lịch sử, sao lưu](#7-tài-khoản-nhân-viên-đổi-mật-khẩu-lịch-sử-sao-lưu)
8. [Lỗi thường gặp](#8-lỗi-thường-gặp)
9. [Dành cho người phát triển](#9-dành-cho-người-phát-triển)

---

## 1. App gồm những gì, dữ liệu nằm ở đâu

| Thành phần | Nằm ở đâu | Ghi chú |
|---|---|---|
| **App** (giao diện, cách tính) | GitHub Pages — một đường link web | Repo public: ai có link đều mở được app, nhưng **không thấy dữ liệu** nếu không có URL Apps Script |
| **Dữ liệu dùng chung** (bảng phí, giá vốn, gán tay SKU, campaign, bảng tính đã lưu, lịch sử) | Google Sheets **của shop** | Truy cập qua Google Apps Script (Web App) |
| **URL Apps Script** | Trình duyệt **từng máy** (nhập ở ⚙️ Cài đặt) | Không bao giờ nằm trong code |
| **Tài khoản** (tên đăng nhập, vai trò, mật khẩu đã mã hóa) | Sheet `TAI_KHOAN` trong Google Sheets của shop | Mật khẩu lưu dạng hash SHA-256 + salt, **không** lưu mật khẩu thô; không nằm trong code |
| **Phiên đăng nhập** | Trình duyệt, chỉ trong tab đang mở | Tự hết sau 6 giờ hoặc khi đóng tab / bấm Đăng xuất |
| **File Excel** bạn thả vào (prefill, file sản phẩm, giá vốn…) | Chỉ trong trình duyệt | Không gửi lên máy chủ nào |

**Vai trò** (Apps Script kiểm tra ở mọi lần đọc / ghi, không chỉ ẩn nút trên giao diện):

| Vai trò | Được xem | Được sửa |
|---|---|---|
| `admin` | Tất cả (Shopee + TikTok) | Bảng phí, danh mục, bảng tính… + **quản lý tài khoản** (tab 👥 Tài khoản) |
| `shopee` | Bảng phí Shopee, Tính lợi nhuận chế độ Shopee | **Bảng phí Shopee**: sửa ô, Lưu, Xóa bộ phí tháng, Nhập Excel, thêm / bớt gian Shopee. Không xem / sửa được gì của TikTok |
| `tiktok` | Bảng phí TikTok, Tính lợi nhuận chế độ TikTok | **Bảng phí TikTok**: sửa ô, Lưu, Xóa bộ phí tháng, Nhập Excel, thêm / bớt gian và ngành TikTok. Không xem / sửa được gì của Shopee |
| `ctv` (cộng tác viên) | Tính lợi nhuận (cả 2 sàn), Bảng phí 2 sàn **chỉ xem** | Chỉ bảng tính **của mình**: tự nhập giá vốn, giá bán, xem lãi, lưu. Không xem giá vốn của shop, campaign, lịch sử sửa phí, tài khoản; không sửa bảng phí / gian / ngành |

**Bảng tính ở Tính lợi nhuận**: mỗi tài khoản (cả shopee / tiktok) có bảng **riêng của mình**, tự lưu, chỉ mình thấy — kể cả admin cũng không xem được bảng của người khác. Tab Tài khoản: chỉ admin. Mọi lần sửa đều ghi tên người sửa vào lịch sử.

> ⚠️ Vẫn nên **giữ kín URL Apps Script**: không có tài khoản thì không đọc được dữ liệu, nhưng URL lộ thì người lạ có thể thử đoán mật khẩu (mỗi tài khoản bị khóa 10 phút sau 5 lần sai).

---

## 2. Tạo Google Sheets và dán Apps Script

### 2.1. Tạo file Google Sheets
1. Vào <https://sheets.google.com> bằng tài khoản Google **của shop** → **Trống** (Blank).
2. Đặt tên, ví dụ `Bang gia loi nhuan - DU LIEU`.

### 2.2. Dán Apps Script
1. Trong file Sheets vừa tạo: menu **Tiện ích mở rộng** (Extensions) → **Apps Script**.
2. Tab mới mở ra, có sẵn file `Code.gs` với vài dòng `function myFunction() {}` → **xóa hết**.
3. Mở file [`apps-script/Code.gs`](apps-script/Code.gs) trong repo này trên GitHub → bấm nút **Copy raw file** (biểu tượng 2 tờ giấy) → quay lại Apps Script → **dán** vào.
4. Bấm 💾 **Lưu** (hoặc Ctrl + S). Đặt tên dự án nếu được hỏi, ví dụ `Bang gia API`.

### 2.3. Tạo admin đầu tiên (làm 1 lần)
Tài khoản admin đầu tiên được tạo **trong Apps Script**, không qua app (vì lúc đó chưa ai đăng nhập được):

1. Bên trái màn hình Apps Script, bấm ⚙️ **Cài đặt dự án** (Project Settings).
2. Kéo xuống **Thuộc tính của tập lệnh** (Script properties) → **Thêm thuộc tính** 2 lần:
   - `SETUP_ADMIN_TEN` = tên đăng nhập admin (3–32 ký tự, chữ không dấu, số, `.` `_` `-`; ví dụ `chu-shop`)
   - `SETUP_ADMIN_MAT_KHAU` = mật khẩu admin (ít nhất 8 ký tự; nên dài, khó đoán — ví dụ 4 từ ngẫu nhiên ghép lại)
3. Bấm **Lưu thuộc tính tập lệnh**.
4. Quay lại trình soạn thảo (biểu tượng `< >`). Ô chọn hàm ở thanh trên → chọn **`taoAdminDauTien`** → bấm ▶ **Chạy**.
   Lần đầu Google hỏi quyền: **Xem xét quyền** → chọn tài khoản → "Google chưa xác minh…" → **Nâng cao** → **Đi tới … (không an toàn)** → **Cho phép** (script của chính bạn).
5. **Nhật ký thực thi** hiện `Đã tạo admin "…"`. Hàm **tự xóa** 2 thuộc tính ở bước 2 (kiểm tra lại: phải không còn `SETUP_ADMIN_MAT_KHAU`).
6. Nhớ tên + mật khẩu admin. Từ giờ đăng nhập app bằng tài khoản này và tạo tài khoản cho nhân viên trong app (mục 7).

> Hàm chỉ chạy được khi **chưa có admin nào** — người khác vào được Apps Script cũng không dùng nó để tạo thêm admin. Quên mật khẩu admin duy nhất: mở sheet `TAI_KHOAN`, xóa dòng admin đó rồi làm lại các bước trên.

### 2.4. Tạo sẵn các sheet (không bắt buộc, nhưng nên làm)
1. Quay lại trình soạn thảo (biểu tượng `< >` bên trái).
2. Ở thanh trên cùng, ô chọn hàm → chọn **`taoCacSheet`** → bấm ▶ **Chạy**.
3. Lần đầu Google sẽ hỏi quyền: **Xem xét quyền** → chọn tài khoản → nếu thấy "Google chưa xác minh ứng dụng này" bấm **Nâng cao** → **Đi tới … (không an toàn)** → **Cho phép**. (Đây là script của chính bạn nên an toàn.)
4. Mở lại file Sheets: sẽ có các sheet `DANH_MUC`, `BANG_PHI`, `BANG_PHI_SHOPEE`, `GIA_VON`, `NOI_SKU`, `CAMPAIGN`, `CAMPAIGN_KQ`, `BANG_TINH`, `BANG_TINH_DONG`, `LICH_SU`, `TAI_KHOAN`.

> Chia sẻ file Google Sheets cho ai thì người đó thấy được mọi sheet (kể cả cột hash trong `TAI_KHOAN`). Chỉ chia sẻ cho người được làm admin.

> **Không sửa tay** tên sheet, dòng tiêu đề (dòng 1) hay thứ tự cột. Muốn sửa số liệu thì sửa trong app để có lịch sử.

### 2.5. Triển khai Web App (lấy URL)
1. Góc trên bên phải: **Triển khai** (Deploy) → **Tùy chọn triển khai mới** (New deployment).
2. Bấm ⚙️ cạnh "Chọn loại" → **Ứng dụng web** (Web app).
3. Điền:
   - **Mô tả**: `v1`
   - **Thực thi dưới dạng** (Execute as): **Tôi** (Me — tài khoản của bạn)
   - **Người có quyền truy cập** (Who has access): **Bất kỳ ai** (Anyone)
4. **Triển khai** → (cho phép quyền nếu được hỏi) → copy **URL ứng dụng web**, có dạng
   `https://script.google.com/macros/s/AKfy…/exec`
5. Lưu URL này ở chỗ an toàn (ví dụ ghi chú riêng). **Không** dán vào code, không đăng công khai.

---

## 3. Bật GitHub Pages để có đường link app

1. Mở repo trên GitHub → **Settings** (Cài đặt) → mục **Pages** (cột trái).
2. **Source**: chọn **Deploy from a branch**.
3. **Branch**: chọn **`main`** → thư mục **`/ (root)`** → **Save**.
4. Chờ 1–2 phút, tải lại trang: GitHub hiện link dạng
   `https://nsspace-dot.github.io/bang-gia-loi-nhuan/`
5. Mở link đó → app hiện ra. Lưu link vào dấu trang (bookmark).

> Mỗi lần có code mới đẩy lên nhánh đó, GitHub Pages tự cập nhật sau 1–2 phút. Nếu app chưa đổi, bấm **Ctrl + F5** để tải lại.
>
> Repo đã có file `.nojekyll` — **đừng xóa** (để GitHub phục vụ nguyên trạng các file).

---

## 4. Mở app lần đầu

Làm trên **mỗi máy** sẽ dùng app.

1. Mở link app → cửa sổ **⚙️ Cài đặt** tự hiện (hoặc bấm ⚙️ góc phải trên).
2. Dán **URL Apps Script** (bước 2.5) → **Kiểm tra kết nối** → phải thấy dòng xanh "Kết nối được Apps Script (phiên bản 2.x)". Nếu báo "chưa có tài khoản admin" thì làm bước 2.3.
3. Bấm **Lưu cài đặt** → trang tải lại và hiện **🔐 Đăng nhập**.
4. Nhập tên đăng nhập + mật khẩu → **Đăng nhập**. Góc phải trên hiện 👤 tên (vai trò) và 🟢 **Đã đồng bộ hh:mm**.

Mỗi lần mở tab mới hoặc sau 6 giờ, app hỏi đăng nhập lại. Máy dùng chung: bấm **Đăng xuất** khi xong (xóa luôn dữ liệu tạm trên máy).

### 4.1. Nạp bảng phí ban đầu
1. Đăng nhập bằng **admin**. Tab **💸 Bảng phí** → **📥 Nhập từ Excel** → chọn file `bang-phi-khoi-tao.xlsx` (file đã gửi riêng, không có trong repo).
2. Xác nhận **Lưu 17 bộ phí** → thông báo "Đã lưu…".
3. Kiểm tra lại từng gian. Sửa ô nào thì ô đó tô vàng; bấm **💾 Lưu bộ phí tháng …**.

### 4.2. Nạp giá vốn
1. Tab **📦 Giá vốn** → kéo thả các file `Von_Laminate.xlsx`, `Von_Lien.xlsx`, `Von_Decal.xlsx` (thả nhiều file cùng lúc được).
2. Màn **Xem trước** liệt kê: thêm mới / thay đổi (giá cũ → mới) / giữ nguyên / dòng lỗi, kèm cảnh báo "size lớn mà vốn rẻ hơn".
3. Bấm **💾 Lưu … thay đổi**.

---

## 5. Cách dùng hằng ngày

### Thanh trạng thái (góc phải trên)
- 🟢 **Đã đồng bộ hh:mm** — dữ liệu mới nhất từ Google Sheets.
- 🟡 **Đang đồng bộ…**
- 🔴 **Lỗi đồng bộ** — rê chuột để xem lý do; app vẫn chạy bằng dữ liệu tạm lần trước. Bấm vào để thử lại.

App **chỉ báo "Đã lưu"** khi Google Sheets xác nhận thành công. Thấy "**CHƯA lưu được: …**" nghĩa là chưa lưu — đọc lý do và làm lại.

### 🎨 Giao diện (theme)
- Bấm **🎨** góc phải trên → chọn 1 trong 8 giao diện: Kẹo hồng (mặc định), Sáng tối giản, Tối, Cam Shopee, Đen Cyan TikTok, Xanh biển, Mint pastel, Giấy cổ điển. Áp ngay, không tải lại trang. Mỗi giao diện khác cả màu lẫn hình khối (bo góc, viền, kiểu nút / tab / bảng, chữ); chỉ đổi cách hiển thị, không đổi dữ liệu.
- Lựa chọn nhớ **riêng trên từng máy / trình duyệt** (không lưu lên Google Sheets), giữ nguyên khi đăng xuất, khi người khác đăng nhập, và khi chuyển Shopee / TikTok.

### Nhập số nhanh (mọi bảng)
- Gõ số kiểu nào cũng được: `8,14` hoặc `8.14` (%), `2.008` hoặc `2008` (đ). App tự chuẩn hóa khi bạn **rời ô** hoặc bấm **Enter**.
- **Enter** hoặc **Tab**: sang ô kế tiếp · **Shift + Enter**: về ô trước · **Esc**: hủy phần đang gõ.
- Lăn chuột hay bấm ↑↓ trong ô **không** làm đổi số.
- Ô tô vàng = đã sửa, chưa lưu. Ô tô đỏ = nhập sai (rê chuột để xem lý do).
- App tự đồng bộ với Google Sheets 5 phút/lần. Nếu bạn đang sửa dở, app **không** tự làm mới bảng mà hiện thông báo nhỏ góc trái dưới **"Có dữ liệu mới từ Google Sheets — Tải lại"**. Bấm **Tải lại** khi tiện; số bạn đang sửa vẫn được giữ.

### 💸 Bảng phí
- Có 2 tab con **Shopee | TikTok**. Hai bảng phí lưu riêng (sheet `BANG_PHI_SHOPEE` và `BANG_PHI`), sửa bên này không ảnh hưởng bên kia. Các mục dưới đây là của TikTok.
- Ngành nào có **Chi phí QC** = 0 / trống: ô tô vàng ⚠ và ghi *"Chưa nhập phí QC – lãi Có QC sẽ bị tính cao hơn thực tế"*. Ở tab Tính lợi nhuận, cột **Có QC** của ngành đó có dấu ⚠.
- Chọn **gian** → chọn **tháng áp dụng** → sửa → **Lưu**.
- Phí tháng mới **không** xóa phí tháng cũ. Khi tính, app dùng **bộ phí mới nhất có tháng áp dụng ≤ tháng đang tính**.
- Ví dụ: sàn tăng phí từ 11/2026 → chọn tháng `11/2026`, sửa ngành bị đổi, Lưu. Ngành không sửa vẫn dùng bộ phí cũ.
- **Gian hàng & ngành (thêm / bớt)** ở cuối trang.

**Shopee**
- Gian mặc định: Nhà Sách, CN1, CN2, Tường Vip, Tranh Vip, Tường Vip New. Thêm / bớt gian và ngành ở mục **Gian hàng & ngành Shopee (thêm / bớt)** cuối trang (lưu ở sheet `DANH_MUC`, loại `GIAN_SHOPEE` / `NGANH_SHOPEE`); gian / ngành mới tự hiện ở Tính lợi nhuận chế độ Shopee. Ngành mặc định: Sách, Tranh, Lịch, Decal, Trà. Ngành mới chưa lưu phí thì bảng phí hiện giá trị mặc định — sửa rồi Lưu.
- 9 khoản phí: Phí cố định, Voucher Xtra, Phí hạ tầng (đ/đơn), Phí xử lý, Phí dịch vụ, Quảng cáo, Voucher shop, AFF, Phí hoàn V/C KTC.
- Gian/ngành chưa lưu bộ phí nào thì hiện **giá trị mặc định** (cột ghi "mặc định"): Phí cố định 18,7% (Lịch) / 19,1% (ngành khác), Voucher Xtra 5,5%, Phí hạ tầng 3.000 đ, Phí xử lý 6%, Phí dịch vụ 7,5%, Quảng cáo 8,2%, Voucher shop 1,2%, AFF 2%, Phí hoàn V/C KTC 0,5%. Bấm **Lưu** để lưu thành bộ phí của tháng đang chọn.
- Lãi Shopee = Giá bán − Giá vốn − Phí hạ tầng − Giá bán × (tổng 8 khoản %).
- Chọn gian → tháng áp dụng → sửa → Lưu, giống TikTok.
- **📤 Xuất Excel**: tải toàn bộ bảng phí Shopee (mỗi dòng: gian, ngành, tháng áp dụng, 9 khoản phí). **📄 File mẫu**: file đúng cột, sẵn 5 ngành với giá trị mặc định.
- **📥 Nhập Excel**: chọn file đúng mẫu → app kiểm tra và hiện **bản xem trước**: dòng mới, dòng thay đổi (ô nào đổi, cũ → mới), dòng lỗi (gian chưa có, ngành sai, tháng sai, ô trống / không phải số / âm / % ≥ 100, trùng dòng). **Chưa ghi gì** cho tới khi bấm **Lưu**; còn dòng lỗi thì không lưu được — sửa file rồi nhập lại. Dòng giống hệt bảng phí hiện có được bỏ qua. Mỗi ô đổi được ghi vào `LICH_SU_BANG_PHI_SHOPEE`.

### 📦 Giá vốn
- Bộ phận giá vốn gửi file mới → thả vào → xem trước → Lưu. Chỉ dòng thay đổi được ghi (có lịch sử).
- Sửa nhanh 1 dòng: bấm ✏️ → gõ giá → Enter.

### 🧮 Tính lợi nhuận
- Đầu trang chọn nền tảng **Shopee | TikTok** (app nhớ lựa chọn lần trước). **Mỗi sàn có bảng tính riêng** (của tài khoản đang đăng nhập):
  - **TikTok**: các gian TikTok, mỗi gian 2 cột lãi Có QC / Không QC, theo bảng phí TikTok.
  - **Shopee**: các gian Shopee, mỗi gian 1 cột lãi, theo bảng phí Shopee: Lãi = Giá bán − Giá vốn − Phí hạ tầng − Giá bán × tổng 8 khoản %. Gian × ngành chưa lưu bộ phí Shopee thì hiện **chưa có phí** (không tính lãi), giống TikTok — vào Bảng phí → Shopee để lưu.
- Thả file Excel sản phẩm (cột: Tên sản phẩm | Phân loại | Ngành hàng | Giá vốn | Giá bán) hoặc **➕ Thêm dòng**. Bấm **📄 File mẫu** để lấy mẫu.
- Lãi tính theo **bộ phí đang áp dụng hiện tại**, cho từng gian (bấm tên gian để ẩn / hiện).
- **Biên lợi nhuận phải đạt** (chỉ chế độ **TikTok**, khối bên phải, dính khi cuộn; điện thoại thì nằm dưới khối đầu; nút **›** để thu gọn): bảng 3 cột **Giá bán | % phải đạt (không QC) | % phải đạt (có QC)**, mặc định 4 mức (dưới 50.000: 22,5% · 50.000 – dưới 150.000: 20,5% · 150.000 – dưới 300.000: 16,5% · từ 300.000: 15,5%). Chỉ nhập **mốc trên** của mỗi mức, mốc dưới tự nối với mức trước (giá đúng bằng mốc thuộc mức sau). **+ Thêm mức**, **×** xóa mức, **Đặt lại mặc định**, **💾 Lưu**. Chỉ để tham chiếu — **không** ảnh hưởng bảng phí hay cách tính lãi. Lưu dùng chung cả shop (sheet `BIEN_LOI_NHUAN`): admin và tài khoản tiktok sửa được, ctv chỉ xem; phần đang sửa dở giữ tạm trên máy.
- **🎯 Giá cần đạt** (mỗi sàn thiết lập riêng, nhớ trên máy): tích ô → TikTok chọn **Lãi mong muốn: Theo bảng biên lợi nhuận** (mặc định — ô mỗi gian hiện 2 dòng giá tối thiểu **Có QC / Không QC**, chỉ con số; Giá = (Vốn + phí cố định) ÷ (1 − tổng % phí − % biên của mức giá), dò từng mức; không đạt được thì "—") hoặc **Tự nhập**: nhập **lãi mong muốn** (% giá bán hoặc đ / đơn), chọn cách làm tròn (lên 1.000 / đuôi 9.000 / không); TikTok chọn thêm kịch bản QC (Có QC / Không QC / **Cả 2** = lấy kịch bản phí cao hơn, an toàn). Mỗi gian có thêm cột **giá bán tối thiểu** để đạt mức lãi đó: giá đang thấp hơn thì báo **thiếu bao nhiêu**, đủ thì hiện ✓. Ô tổng kết đếm số dòng dưới giá cần đạt; Xuất Excel có thêm cột này. Dòng chưa có giá bán vẫn tính được giá cần đạt (chỉ cần giá vốn).
- **Chỉ dòng lỗ**: lọc nhanh. Bấm tiêu đề cột lãi (**Có QC / Không QC**, hoặc **Lãi** với Shopee) của một gian để sắp xếp theo lãi.
- **Bảng tính của bạn** (mọi tài khoản, chỉ mình thấy):
  - Đăng nhập / đổi sàn → **tự mở bảng bạn dùng gần nhất** của sàn đó (máy mới thì mở bảng sửa gần nhất). Chưa có bảng nào thì tự tạo **"Bảng của <tên> – <Sàn>"** trống.
  - Đầu tab: **👤 tên · Sàn · 📄 Tên bảng** + ô **chọn nhanh** các bảng của bạn (có **➕ Bảng mới…**, **📂 Quản lý bảng tính…**).
  - **Tự lưu** lên Sheets 3 giây sau lần sửa cuối: *Đang lưu…* → *✓ Đã lưu lúc hh:mm*. Thấy **⚠ Chưa lưu được – bấm để thử lại** thì bấm vào đó (rê chuột xem lý do). Đổi bảng / đổi sàn khi đang sửa: app lưu ngay trước khi đổi.
  - **💾 Lưu lên Sheets**: lưu ngay không chờ (mờ **✓ Đã lưu** khi không có thay đổi). **Lưu thành bản mới**: tách 1 bản sao.
  - **🧹 Bảng mới** → mở ngay **bảng nháp** trống (không hỏi tên), nhãn **📝 Nháp – chưa lưu**. Bảng nháp **không tự lưu** lên Sheets (chỉ giữ tạm trên máy, lỡ tải lại trang không mất). Muốn giữ thì bấm **💾 Lưu lên Sheets** → lúc đó mới đặt tên; từ đó bảng tự lưu như bảng thường.
  - Rời bảng nháp có dữ liệu (Bảng mới, mở bảng khác, đổi sàn, đăng xuất) → app hỏi **"Bảng nháp này chưa lưu"**: **💾 Lưu** / **🗑 Bỏ, không lưu** / **Ở lại**. Nháp trống thì không hỏi.
  - **🗑 Xóa hết dòng**: hỏi lại 1 lần, sau đó hiện **"Đã xóa n dòng · ↩ Hoàn tác"** trong 10 giây. Bảng đã lưu thì tự lưu sau khi xóa (hoàn tác thì tự lưu lại).
  - **📂 Mở bảng tính**: bảng của bạn ở sàn đang chọn (tên, số dòng, ngày tạo, sửa cuối) — Mở / ✏️ đổi tên / **Xóa bảng** (có hỏi lại).
  - **📦 Bảng cũ chưa có chủ** (lưu trước khi có bảng riêng): ai cũng thấy → **Nhận vào TikTok / Shopee** (sàn mình được dùng) → thành bảng của bạn, biến khỏi danh sách người khác. Dữ liệu cũ không bị xóa.
- **⚠ phí tạm**: gian đã có bộ phí tháng mới hơn cho ngành khác nhưng ngành của dòng này chỉ có phí tháng cũ (vd Trà) → ô lãi có **⚠ phí tạm MM/YYYY**, dưới bảng ghi *"Gian X chưa có phí ngành Y tháng Z – đang dùng tạm phí tháng …"*, ô tổng kết đếm số dòng dùng phí tạm. Vào Bảng phí lưu phí ngành đó cho tháng mới để hết cảnh báo.
- **📤 Xuất Excel**: 5 cột đầu đúng mẫu nhập (nhập lại được) + lãi từng gian.

### ⚖️ So sánh 2 sàn (chỉ admin)
- Dùng **danh sách sản phẩm của bảng đang mở** ở tab Tính lợi nhuận (sàn đang chọn ở tab đó; sửa ở đó, quay lại đây thấy ngay).
- Chọn **1 gian TikTok** (và kịch bản Có QC / Không QC) và **1 gian Shopee** → mỗi sản phẩm hiện lãi ở 2 sàn với **cùng giá vốn, cùng giá bán**, chênh lệch (Shopee − TikTok: dương = Shopee lời hơn) và **Nên bán** ở sàn nào (chênh dưới 1.000 đ = Ngang).
- Ô tổng kết: số sản phẩm lời hơn ở mỗi sàn, lãi trung bình, chênh lệch trung bình. Bấm tiêu đề cột Chênh lệch để sắp xếp; có thể ẩn dòng "ngang"; **📤 Xuất Excel**.
- Dòng thiếu giá bán hoặc gian chưa có phí ở 1 trong 2 sàn: không so (để trống).
- Chỉ admin thấy tab này vì cần dữ liệu cả 2 sàn.

### 🏷️ Set giá
1. Chọn nhóm giá vốn đã lưu (hoặc thả file giá vốn).
2. Chọn gian, mức lãi mong muốn (% trên giá hoặc đ/đơn), kịch bản (Có QC / Không QC / Cả 2), cách làm tròn.
3. Xem **giá đề xuất**, lãi, **giá hòa vốn**, **giảm tối đa còn hòa vốn**. Dòng tô vàng = **sai bậc giá** (size lớn rẻ hơn size nhỏ, hoặc bộ 3 tấm không rẻ hơn 3 × bộ 1 tấm).
4. Muốn chỉnh giá size nào thì gõ vào cột **Giá chốt**.
5. **📤 Xuất file**: sheet "Sản phẩm" đúng mẫu nhập tab Tính lợi nhuận (để kiểm chứng).

### 🎯 Campaign
1. **＋ Campaign mới** (hoặc **Nhân bản cài đặt** từ campaign cũ).
2. **Thông tin**: tên, gian, ngày bắt đầu – kết thúc. *Tháng phí* tự lấy theo ngày bắt đầu (sửa được).
3. **File**: thả **file prefill** TikTok + **các file sản phẩm** `all_information` (thả nhiều file một lúc). Phải thấy "Tìm thấy X / X SKU".
4. **Cài đặt giá**:
   - **A** — giảm cố định X% so với giá bán lẻ (làm tròn xuống; vượt trần thì hạ sát dưới trần).
   - **B** — giá thấp nhất mà cả có QC và không QC vẫn đạt lãi tối thiểu (làm tròn lên).
   - **C** — sát dưới trần.
   - **Lãi tối thiểu**: nhập **mỗi lần**.
   - **Làm tròn**: 100 / 500 / 1.000.
5. **🧮 Tính giá campaign** → màn duyệt có 4 ô: ✅ Vào được · ❌ Bị loại · ❓ Cần gán · ⊘ Ngoài phạm vi (bấm để xem).
   - Sửa **giá** / **số lượng** từng dòng: lãi tính lại ngay. Bỏ tích ✓ để loại 1 dòng.
   - Nhãn **"suy ra từ tên"**: app đoán từ tên sản phẩm (vd "Bộ 3 tấm") — nên kiểm tra lại.
   - **❓ Cần gán**: chọn nhóm + size + số tranh/tấm → **Gán** (lưu theo SKU, lần sau tự nhận). Có nút **Áp dụng cùng phân loại** và **Gán cho cả sản phẩm**.
   - **Chỉ dòng có cảnh báo**: giá bán lẻ lẻ (không chia hết 1.000), SKU đang ở campaign khác trùng thời gian với giá khác, SKU lần trước vào được mà lần này bị loại.
6. **✅ Xuất cả 2 file & lưu**:
   - `<tên>_dang-ky.xlsx` — giữ nguyên cấu trúc file TikTok, chỉ điền Campaign price (số) + Campaign stock và **xóa dòng không vào được**. Tải file này lên TikTok.
   - `<tên>_bao-cao.xlsx` — Tổng hợp, Vào được, Bị loại, Cần gán.
   - Kết quả lưu lên Google Sheets để xem lại / so sánh lần sau.

---

## 6. Cập nhật Code.gs khi có phiên bản mới

Chỉ làm khi được báo **"Code.gs có thay đổi"**. **KHÔNG tạo triển khai mới** — làm như sau để **giữ nguyên URL**:

1. Mở file Google Sheets → **Tiện ích mở rộng** → **Apps Script**.
2. Mở `Code.gs` → **xóa hết** → dán nội dung mới từ [`apps-script/Code.gs`](apps-script/Code.gs) → 💾 **Lưu**.
3. **Triển khai** (Deploy) → **Quản lý các bản triển khai** (Manage deployments).
4. Chọn bản triển khai đang dùng → bấm ✏️ **Chỉnh sửa** (Edit).
5. Ô **Phiên bản** (Version) → chọn **Phiên bản mới** (New version) → **Triển khai** (Deploy).
6. URL **giữ nguyên** — không cần nhập lại ở các máy.
7. Kiểm tra: mở app → ⚙️ Cài đặt → **Kiểm tra kết nối** → xem số phiên bản.

> ❌ Nếu lỡ bấm "Tùy chọn triển khai mới" thì sẽ ra **URL mới**; các máy phải nhập lại URL. Bản cũ vẫn chạy code cũ.

> Bản **2.6.0**: thêm sheet `BIEN_LOI_NHUAN` (Biên lợi nhuận phải đạt — TikTok). Không cần chạy hàm nào (sheet tự tạo khi lưu lần đầu).

> Bản **2.5.0**: thêm vai trò `ctv` (tạo ở tab 👥 Tài khoản). Không cần chạy hàm nào.

> Bản **2.4.0**: tài khoản `shopee` được thêm / bớt **ngành Shopee** (admin không cần bản này). Không cần chạy hàm nào.

> Bản **2.3.0** (bảng tính riêng từng người theo sàn): **không cần chạy hàm nào**. Sheet mới `BANG_TINH_TIKTOK`, `BANG_TINH_SHOPEE`, `BANG_TINH_DONG_TIKTOK`, `BANG_TINH_DONG_SHOPEE` và 3 cột mới cuối sheet `BANG_TINH` (`da_nhan_boi`, `nhan_vao_san`, `nhan_luc`) tự tạo khi dùng lần đầu. Muốn tạo sẵn thì chạy `taoCacSheet`. Không cột cũ nào bị đổi / xóa.

### Nâng cấp lên Code.gs 2.x (có đăng nhập) từ bản cũ dùng mật khẩu chung
1. Dán Code.gs mới và triển khai **phiên bản mới** như các bước 1–6 ở trên.
2. Làm **bước 2.3** để tạo admin đầu tiên.
3. Apps Script → ⚙️ Cài đặt dự án → Thuộc tính tập lệnh → **xóa** thuộc tính `MAT_KHAU` cũ (bản 2.x không dùng nữa).
4. Trên mỗi máy: mở app (Ctrl + F5) → đăng nhập. Mật khẩu chung cũ còn nhớ trong trình duyệt sẽ tự bị xóa.
5. Đăng nhập admin → tab **👥 Tài khoản** → tạo tài khoản cho nhân viên (mục 7).

---

## 7. Tài khoản nhân viên, đổi mật khẩu, lịch sử, sao lưu

**Tạo tài khoản cho nhân viên** (admin):
1. Đăng nhập admin → tab **👥 Tài khoản**.
2. Mục **Thêm tài khoản**: nhập tên đăng nhập (vd `nv-shopee-lan`), mật khẩu tạm (≥ 8 ký tự), chọn vai trò **shopee** / **tiktok** (xem + sửa bảng phí của nền tảng đó) hoặc **admin** → **+ Thêm**.
3. Gửi tên + mật khẩu cho nhân viên qua kênh riêng (không gửi chung nhóm). Nhân viên mở link app → đăng nhập.

**Sửa tài khoản** (admin, tab 👥 Tài khoản):
- **Đổi vai trò**: chọn vai trò mới ở cột Vai trò → Đồng ý. Có hiệu lực ngay, kể cả khi người đó đang mở app.
- **Đổi mật khẩu** (kể cả của chính mình): 🔑 **Đổi mật khẩu** → nhập mật khẩu mới. Mật khẩu lưu dạng mã hóa một chiều nên **không xem lại được** — quên thì đặt mật khẩu mới.
- **Xóa** (nhân viên nghỉ việc): 🗑 → người đó bị đăng xuất ở lần đồng bộ kế tiếp.
- Luôn phải còn ít nhất 1 admin; admin không tự xóa / tự bỏ quyền admin của mình được.

- **Đăng nhập sai 5 lần** liên tiếp: tài khoản đó tạm khóa **10 phút**.
- **Xem lịch sử sửa phí ngay trong app**: cuối tab Bảng phí › Shopee / › TikTok → mở **🕘 Lịch sử sửa phí**: thời gian, **người sửa**, thêm / sửa / xóa, tháng, gian, ngành, khoản phí, cũ → mới (mới nhất trước, 300 lần gần nhất; lọc theo gian / tháng đang xem). Tự tải lại sau mỗi lần Lưu. Ai xem được bảng phí sàn nào thì xem được lịch sử sàn đó.
- **Lịch sử bảng phí**: sheet `LICH_SU_BANG_PHI` (TikTok) và `LICH_SU_BANG_PHI_SHOPEE` (Shopee) — mỗi ô thay đổi 1 dòng: thời gian, hành động (THEM / SUA / XOA), tháng, gian, ngành, ô, giá trị cũ → mới.
- **Lịch sử**: sheet `LICH_SU` — mỗi lần thêm / sửa / xóa có: thời gian, hành động (THEM / SUA / XOA), sheet, khóa, dữ liệu cũ, dữ liệu mới, **người làm**. Lưu campaign / bảng tính ghi 1 dòng tóm tắt. Tạo / đổi vai trò / đổi mật khẩu / xóa tài khoản cũng được ghi (không ghi mật khẩu). Các sheet lịch sử bảng phí cũng có cột người làm.
- **Sao lưu**: Google Sheets → **Tệp** → **Tạo bản sao**, hoặc **Tải xuống** → Excel. Nên làm hằng tháng.
- **Dung lượng**: mỗi campaign lưu khoảng 6.000 dòng kết quả. Google Sheets giới hạn 10 triệu ô (đủ vài chục campaign). Khi sheet `CAMPAIGN_KQ` quá lớn, sao lưu file rồi xóa bớt dòng của các campaign cũ.

---

## 8. Lỗi thường gặp

| Thông báo | Nguyên nhân | Cách xử lý |
|---|---|---|
| Không kết nối được Apps Script | Mất mạng, URL sai, chưa triển khai | Kiểm tra mạng; URL phải kết thúc bằng `/exec`; làm lại bước 2.5 |
| Apps Script trả về trang web thay vì dữ liệu | Quyền truy cập không phải "Bất kỳ ai" | Quản lý các bản triển khai → Chỉnh sửa → "Bất kỳ ai" → Phiên bản mới |
| Apps Script chưa có tài khoản admin | Chưa chạy `taoAdminDauTien` | Làm bước 2.3 |
| Code.gs … là bản cũ (chưa có đăng nhập) | Apps Script chưa cập nhật | Mục 6 → "Nâng cấp lên Code.gs 2.x" |
| Sai tên đăng nhập hoặc mật khẩu | Gõ sai | Kiểm tra lại; quên mật khẩu thì nhờ admin đặt lại |
| Đăng nhập sai quá 5 lần… tạm khóa 10 phút | Sai liên tiếp | Chờ 10 phút |
| Phiên đăng nhập đã hết hạn… | Quá 6 giờ, hoặc admin vừa xóa / đổi tài khoản | Đăng nhập lại |
| … không được sửa dữ liệu này / chỉ admin | Tài khoản shopee / tiktok sửa phần của nền tảng khác, hoặc việc chỉ admin làm (bảng tính, tài khoản) | Nhờ admin, hoặc admin đổi vai trò |
| Máy chủ đang bận | Người khác đang lưu cùng lúc | Chờ vài giây, bấm lưu lại |
| chưa có phí (trong bảng) | Gian/ngành chưa có bộ phí ≤ tháng đang tính | Tab Bảng phí → nhập phí cho ngành đó |
| Không thấy sheet "Template" | Thả nhầm file vào ô file sản phẩm | Dùng file `…all_information….xlsx` tải từ TikTok |
| Tìm thấy ít SKU hơn trong file sản phẩm | Thiếu file sản phẩm | Tải đủ các file `all_information` của gian rồi thả thêm |
| App không đổi sau khi cập nhật | Trình duyệt giữ bản cũ | Ctrl + F5 |

---

## 9. Dành cho người phát triển

- Web tĩnh, **không cần build**. Thư viện nằm trong `vendor/` (SheetJS 0.20.3, JSZip 3.10.1), font trong `fonts/`.
- Chạy thử trên máy (Node 20+), có Apps Script giả lập + dữ liệu giả:
  ```
  node scripts/may-chu-thu.mjs 8080 --du-lieu-gia
  ```
  Mở <http://localhost:8080> — URL Apps Script: `http://localhost:8080/gas`. Tài khoản GIẢ (chỉ có trong máy chủ thử): `admin` / `mat-khau-thu`, `nv-shopee` / `shopee-123`, `nv-tiktok` / `tiktok-123`.
- Test: `node --test "tests/*.test.js"` (test trình duyệt tự bỏ qua nếu máy không có Playwright).
- File mẫu thật để trong `mau/` (đã chặn bằng `.gitignore`). **Repo public — không commit số liệu kinh doanh, URL Apps Script, tài khoản / mật khẩu thật.**
- Chi tiết thiết kế: [docs/KE-HOACH.md](docs/KE-HOACH.md).
