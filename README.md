# Lưu Tinh Thánh Tông v8.4.1 · Mở khóa theo cảnh giới

Bản này phát triển từ v8.4.0, giữ nguyên tranh nền tĩnh và bố cục Đạo tràng.

## Tài khoản quản trị khi cài mới

Lần đầu khởi động với cơ sở dữ liệu trống, website tạo tài khoản **admin** với mật khẩu **1**. Đổi mật khẩu trong **Quản trị → Sửa tài khoản** trước khi đưa trang lên mạng. Có thể đặt biến môi trường **INITIAL_ADMIN_PASSWORD** trước lần chạy đầu tiên để dùng mật khẩu riêng ngay từ khi cài đặt.

Khi nâng cấp cơ sở dữ liệu đã có tài khoản, chương trình không tạo thêm quản trị viên, không cấp quyền cho người dùng trùng tên và không đặt lại mật khẩu. Sau khi kiểm tra lần đầu, chương trình lưu dấu trong global_settings. Xóa hoặc đổi tên tài khoản không khiến chương trình tạo lại admin.

## Mở khóa theo cảnh giới

Các tài khoản quản trị luôn dùng được toàn bộ 17 giao diện web, 63 mẫu đồng hồ và 7 màu. Thành viên bắt đầu với hai giao diện, năm mẫu đồng hồ và hai màu. Mỗi dòng dưới đây là những lựa chọn được mở thêm. Mỗi mốc được tính sau đủ số ngày trọn vẹn trên bộ đếm.

Vào **Cảnh giới** để xem phần thưởng của từng bậc. Trong mục **Giao diện** và **Đổi mẫu**, mỗi mẫu chưa mở có tên cảnh giới và số ngày cần đạt. Màu mới nằm trong **Chỉnh bộ đếm**. Lựa chọn sẽ đồng bộ với các thiết bị cùng tài khoản.

Quyền sử dụng theo cảnh giới hiện tại do máy chủ tính từ mốc bắt đầu bộ đếm. Chỉnh số ngày bằng tính năng có sẵn cũng thay đổi cảnh giới. Khi giảm số ngày hoặc bắt đầu lại, lựa chọn vượt bậc tạm trở về Nguyên bản, Chu Tước hoặc Kim quang cho từng phần bị khóa. Mẫu cũ tự hiện lại khi đủ bậc nếu bạn chưa lưu lựa chọn khác. Thành viên cũ được áp dụng theo đúng số ngày đã có. Không cần đổi đồng hồ hay đăng ký lại.

| Cảnh giới | Ngày | Giao diện web mới | Đồng hồ mới | Màu mới |
|---|---:|---|---|---|
| Luyện Khí - Tầng 1 | 0 | Nguyên bản, Trúc Lâm Thính Vũ | Lò Chu Tước, Lò Thanh Trúc, Sơn Thủy, Trúc Ảnh, Mặt tròn | Kim quang, Thanh trúc |
| Luyện Khí - Tầng 2 | 2 | — | Lò Thanh Liên, Ngọc Bích | — |
| Luyện Khí - Tầng 3 | 4 | Dao Trì Xuân Sắc | Lò Đào Hoa, Anh Đào | — |
| Luyện Khí - Tầng 4 | 7 | — | Lò Phong Vân, Hồng Phong | Bạch ngọc |
| Luyện Khí - Tầng 5 | 10 | Vạn Đăng Dạ Nguyệt | Lò Địa Hỏa, Đăng Hoa | — |
| Luyện Khí - Tầng 6 | 14 | — | Lò Hải Châu, Cẩm Lý | Bích hải |
| Luyện Khí - Tầng 7 | 18 | Bích Ngọc Động Thiên | Lò Ngọc Điệp, Dạ Huỳnh | — |
| Luyện Khí - Tầng 8 | 23 | — | Lò Tuyết Mai, Tuyết Lang | — |
| Luyện Khí - Tầng 9 | 30 | Đào Hoa Hồ Ảnh | Lò Cửu Vĩ, Hỏa Hồ | — |
| Trúc Cơ - Sơ Kỳ | 40 | Bạch Hổ Tuyết Sơn | Lò Bạch Hổ, Tuyết Hổ | Ngân sương |
| Trúc Cơ - Trung Kỳ | 55 | — | Lò Băng Phách, Băng Sơn | — |
| Trúc Cơ - Hậu Kỳ | 70 | Huyền Vũ Trường Sinh | Lò Huyền Vũ, Thúy Điểu | — |
| Kim Đan - Sơ Kỳ | 90 | Kim Ô Nhật Luân | Lò Kim Ô, Nhật Miện | Xích diễm |
| Kim Đan - Trung Kỳ | 110 | — | Lò Kim Quyên, Kim Quế | — |
| Kim Đan - Hậu Kỳ | 130 | — | Lò Khổng Tước, Thúy Vũ | — |
| Nguyên Anh - Sơ Kỳ | 150 | Tử Khí Đông Lai | Lò Tử Ngọc, Tử Điệp | Tử điện |
| Nguyên Anh - Trung Kỳ | 180 | — | Lò Bạch Hạc, Hải Nguyệt | — |
| Nguyên Anh - Hậu Kỳ | 210 | Bạch Trạch Ngân Nguyệt | Lò Hạo Nguyệt, Linh Trạch | — |
| Hóa Thần - Sơ Kỳ | 240 | — | Lò Thần Lộc, Tiên Sơn | — |
| Hóa Thần - Trung Kỳ | 270 | Chu Tước Phần Thiên | Lò Huyết Nguyệt, Hồng Phiến | — |
| Hóa Thần - Hậu Kỳ | 300 | — | Lò Cổ Chung, Nguyệt Khuyết | — |
| Luyện Hư | 330 | Côn Bằng Du Thiên | Lò Côn Bằng, Vân Kình | — |
| Hợp Thể | 365 | Tinh Hà Lưu Quang | Lò Tinh Hà, Tinh Vân | — |
| Đại Thừa | 420 | — | Lò Kỳ Lân, Tử Liên | — |
| Độ Kiếp - Nhất Trọng | 500 | Cửu Thiên Lôi Đình | Lò Tử Lôi, Dung Nham | — |
| Độ Kiếp - Nhị Trọng | 600 | — | Lò Thiên Thạch, Thiên Nghi | — |
| Độ Kiếp - Tam Trọng | 730 | Thanh Long Vân Hải | Lò Thanh Long, Ngọc Long | — |
| Tiên Vương | 850 | — | Lò Vạn Kiếm, Kiếm Trận | — |
| Tiên Đế | 1000 | Kim Phượng Triều Dương | Lò Phượng Hoàng, Lò Thiên Cung, Vân Khuyết, Tinh Khải | — |

## Có gì mới trong v8.4.0

Sau khi nâng cấp, tải lại một lần các trang còn mở từ phiên bản cũ. Trên hai thiết bị, đăng nhập cùng một tài khoản trên cùng website. Chọn **Giao diện → Lưu** để thay nền hoặc **Đạo tràng → Đổi mẫu → Tiên cảnh → Áp dụng** để thay khung đồng hồ.

Trang đang hiển thị kiểm tra giao diện, kiểu mặt đồng hồ, khung và màu đồng hồ khoảng 8 giây một lần. Khi quay lại trang hoặc kết nối mạng trở lại, trình duyệt kiểm tra ngay. Tab ẩn tạm dừng kiểm tra. Không cần làm mới trang khi đổi giao diện. Nếu bạn đang xem thử một cảnh khác, nhấn **Hủy** để trở về lựa chọn vừa đồng bộ. Nhật ký chưa gửi được giữ trong trang khi đồng bộ giao diện.

Đã vẽ lại 11 khung Tiên cảnh đầu tiên. Giữ nguyên mã lựa chọn cũ nên tài khoản đang dùng một trong 11 mẫu sẽ thấy tranh mới ngay sau khi nâng cấp. 20 khung còn lại và toàn bộ lò đan vẫn giữ nguyên. Bản này không đổi cấu trúc cơ sở dữ liệu.

## Các bản trước

Bản 8.3.2 làm nền khung đồng hồ, điểm danh, nhật ký, lịch và thống kê trong hơn trên 16 giao diện tiên cảnh. Giao diện Nguyên bản giữ nguyên. Trình duyệt hỗ trợ tùy chọn giảm độ trong suốt sẽ dùng nền đặc khi bật tùy chọn này.

Bản 8.3.1 bỏ tên cảnh, câu thơ và đường trang trí phía trên đồng hồ. Cả 16 giao diện dùng cùng bố cục Đạo tràng với Nguyên bản. Tên cảnh vẫn hiển thị trong phần chọn giao diện.

Bản 8.3.0 thêm 16 giao diện và giữ tùy chọn Nguyên bản. Sau khi đăng nhập, chọn chiếc quạt trên thanh điều hướng hoặc mục Giao diện ở cuối trang. Trên điện thoại, mở thực đơn rồi chọn Giao diện. Nhấn vào một bức tranh để thử, dùng hai mũi tên để chuyển cảnh. Nhấn Lưu để áp dụng cho tài khoản hoặc Hủy để trở lại giao diện trước. Bạn có thể đổi giao diện khi đang viết nhật ký. Trên máy khác, đăng nhập cùng tài khoản hoặc tải lại trang đang mở để thấy thay đổi.

Khi khởi động, máy chủ tự thêm cột users.site_theme. Tài khoản cũ dùng giao diện Nguyên bản cho tới khi tự chọn. Tranh nền dùng lại các tệp WebP của Tông Môn. Giao diện đổi màu thanh công cụ trong Tông Môn và giữ nguyên tranh trưng bày, đồng hồ cùng tùy chọn ngôn ngữ. Có thể tắt chuyển động trong hệ điều hành hoặc mục quản trị.

Bản 8.2.0 thêm sương và linh khí cho 29 tranh cảnh giới trong Đạo tràng, danh sách và chế độ xem lớn. Hiệu ứng tự dừng khi tranh ngoài màn hình, khi ẩn trang hoặc khi bật giảm chuyển động trong hệ điều hành. Quản trị viên có thể tắt chuyển động chung. Không thay đổi cơ sở dữ liệu.

Bản 8.1.0 bổ sung 11 khung đồng hồ Tiên cảnh. Vào **Đạo tràng → Đổi mẫu → Tiên cảnh** để xem 11 mẫu đầu tiên. Chọn mẫu rồi nhấn **Áp dụng**. Mẫu được lưu theo tài khoản và giữ nguyên mốc bắt đầu đếm. Bản 8.1.0 dùng chung cơ sở dữ liệu với bản 8.0.0.

## Cài đặt trên Windows hoặc Ubuntu

Cài Node.js 22 trở lên có npm. Cần mạng khi npm tải các gói lần đầu. Giải nén vào thư mục riêng. Trong PowerShell hoặc Terminal, mở thư mục chứa package.json rồi chạy

```sh
npm run setup
```

Mở http://localhost:3000 nếu chưa đặt PORT khác. Khi chạy bằng PM2, chỉ dùng một tiến trình cho PGlite. Dừng tiến trình cũ trước khi thử lệnh setup. Sau khi kiểm tra, nhấn Ctrl+C để dừng phiên chạy tay trước khi khởi động dịch vụ.

## Nâng cấp từ v7.3.5, v8.0.0, v8.1.0, v8.2.0, v8.3.0, v8.3.1, v8.3.2 hoặc v8.4.0

1. Ghi lại thư mục chạy và cấu hình dịch vụ hiện tại. Dừng hẳn máy chủ cũ. Không để hai bản cùng chạy trên một cơ sở dữ liệu.
2. Sao lưu nguyên thư mục ứng dụng bao gồm .env, dữ liệu và khóa phiên. Với PGlite, sao chép nguyên thư mục data hoặc DATA_DIR sau khi đã dừng máy chủ. Với PostgreSQL, dùng pg_dump để sao lưu cơ sở dữ liệu trước khi khởi động v8. Giữ bản sao riêng, ngoài thư mục phục vụ web.
3. Giải nén ZIP v8 vào một thư mục mới. Chép .env và bản sao thư mục data cũ sang đúng vị trí nếu dùng dữ liệu cục bộ. Nếu dùng DATA_DIR riêng, kiểm tra đường dẫn thực tế. Với PostgreSQL, giữ kết nối và SESSION_SECRET cũ. Không chép node_modules từ máy khác.
4. Chạy npm run setup trong thư mục v8. Cơ sở dữ liệu tự thêm users.gallery_home với giá trị mặc định 0 cho đại cảnh. Tài khoản, nhật ký, đồng hồ, tên tông môn và các bảng lưu lịch sử trò chơi được giữ lại. Các thao tác cũ tại /api/tong-mon trả về HTTP 410 cho phiên đã đăng nhập. Đóng các thẻ v7 đang mở.
5. Kiểm tra bằng tài khoản cũ, xem nhật ký, bộ đếm và chọn một tranh. Đăng nhập lại ở thiết bị khác để kiểm tra. Nếu dùng PM2, kiểm tra rằng cấu hình trỏ đến src/server.js và thư mục làm việc của v8 trước khi chạy lại.

## Khôi phục

Dừng v8 và sao lưu dữ liệu phát sinh từ sau khi nâng cấp. Chạy lại đúng mã nguồn của phiên bản đã sao lưu cùng .env và bản sao lưu trước nâng cấp. Dùng thư mục data dự phòng riêng hoặc khôi phục bản pg_dump vào một cơ sở dữ liệu riêng rồi đặt lại kết nối. Các bản ghi mới sau thời điểm sao lưu sẽ không có trong bản sao cũ. Không xóa hoặc ghi đè dữ liệu v8 khi chưa kiểm tra xong.

## Tông Môn

- Mở Tông Môn ở cuối thanh điều hướng. Di chuột, chạm hoặc dùng bàn phím để hiện lại điều khiển. Những nơi có thể ghé thăm sẽ hiện tên khi rê chuột. Dùng Họa Các để xem toàn bộ tranh.
- Nhấn G để mở Họa Các. Chọn Sơn Hà hoặc Thần Thú, kéo ngang cuộn tranh. Chọn Du cảnh để tự chuyển sau 12 giây mỗi tranh. Chạm để dừng. Phím Esc đóng bảng hoặc trở về. Khi đang toàn màn hình, trình duyệt có thể dùng lần nhấn Esc đầu tiên để thoát toàn màn hình.
- Vuốt ngang hoặc dùng phím mũi tên để đổi tranh. Chọn Khung để đổi chế độ hiển thị. Cuộn, chạm hai lần, chụm hai ngón hoặc dùng phím + và − để thu phóng. Khi đang phóng lớn, kéo để xem chi tiết. Phím 0 hiển thị trọn tranh. Nút Lấp đầy có thể cắt mép, nút Trọn tranh khôi phục toàn bộ bố cục.
- Mở Đề từ để đọc câu thơ hoặc chọn Đặt làm cảnh trở về. Máy chủ lưu riêng cho tài khoản, có hiệu lực khi mở lại Tông Môn. Vào Tùy chọn để khôi phục mặc định, đổi ngôn ngữ, âm thanh, chuyển động hoặc toàn màn hình (khi trình duyệt hỗ trợ). Âm thanh tắt khi vào trang. Chế độ giảm chuyển động của thiết bị và cài đặt tắt hiệu ứng chung được ưu tiên.
- Ở Đạo tràng, nhấn Tĩnh tâm để đọc lời nhắc hoặc bắt đầu một phút yên tĩnh. Đóng bảng sẽ dừng hẹn giờ. Các hoạt động cá nhân không phát sinh thưởng.
- Tệp tranh ở src/public/sect/paintings. Số 31 là đại cảnh ngang, 0 là đại cảnh điện thoại, 32 là đại cảnh máy tính bảng. Số 1 đến 17 là các thắng cảnh, 18 là Tử Khí Đông Lai, 19 đến 30 là bộ Thần Thú Du Thiên. Ảnh thu nhỏ nằm trong small. V8 dùng tranh gốc theo độ phân giải có sẵn, không nội suy lên 4K. Đại cảnh sử dụng một lớp Canvas động trên tranh tĩnh. Tranh trong Họa Các giữ nguyên nét vẽ tĩnh.

## English

Open Sect → Gallery to browse Landscapes and Guardians. Press G for the gallery, use arrow keys or swipe to move between paintings, and press 0 to fit. Open Verse to choose your opening view. Options includes language, sound, motion and a reset for the opening view. Artwork, fonts and sound synthesis are local. To upgrade, stop v7, back up your database and .env, extract v8 separately, preserve the database configuration and session secret, and run npm run setup with Node.js 22 or newer.

## Dùng lại dữ liệu PostgreSQL

Bản ZIP chỉ chứa mã nguồn và tài nguyên. Nếu đã có máy chủ PostgreSQL, sao lưu cơ sở dữ liệu trước khi nâng cấp. Giữ tệp `.env` cũ trong thư mục dự án **trước lần chạy đầu**. Dùng `DATABASE_URL` hoặc bộ biến `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`. Thêm tùy chọn SSL vào chuỗi kết nối nếu nhà cung cấp yêu cầu. Tài khoản kết nối cần được phép tạo và cập nhật bảng.

Khi có cấu hình kết nối, ứng dụng dùng PostgreSQL và tự cập nhật cấu trúc bảng khi khởi động. Khi chạy cục bộ mà không có cấu hình này, ứng dụng dùng PGlite riêng. Hai nguồn dữ liệu không tự đồng bộ. Giữ nguyên tên đăng nhập, mật khẩu và dữ liệu hiện có khi nâng cấp. Các phiên cũ cần đăng nhập lại. Nếu còn tài khoản quản trị dùng mật khẩu mặc định của bản cũ, hãy đổi ngay bằng mã khôi phục trước khi mở truy cập.

Khi triển khai bằng Render, đặt `NODE_ENV=production`, `DATABASE_URL` và `SESSION_SECRET` ngẫu nhiên riêng. Đặt `USE_HTTPS=true` sau proxy HTTPS. Lệnh build là `npm ci`, lệnh khởi động là `npm start`. Chế độ production cần PostgreSQL. Tệp `render.yaml` có sẵn cấu hình mẫu. Bản cục bộ mặc định chỉ nghe trên 127.0.0.1.

## Ghi nhớ đăng nhập

Trên máy cá nhân, tích **Ghi nhớ đăng nhập** khi đăng nhập hoặc đăng ký. Trình duyệt giữ phiên trong 30 ngày kể từ lần truy cập gần nhất. Để trống ô này trên máy dùng chung. Chọn **Đăng xuất** để hủy phiên trên trình duyệt đó. Đổi mật khẩu sẽ vô hiệu hóa các phiên cũ.

Nếu đã đăng nhập từ bản cũ, đăng xuất rồi đăng nhập lại một lần để bật tùy chọn. Dùng cùng trình duyệt, hồ sơ và địa chỉ web. Khi cập nhật hoặc khởi động lại, giữ nguyên cơ sở dữ liệu và khóa phiên (`data/secret` hoặc `SESSION_SECRET`). Xóa cookie hoặc đóng cửa sổ riêng tư sẽ làm mất phiên trên trình duyệt đó.

## Mật khẩu

Bạn có thể dùng một ký tự, chữ số, khoảng trắng, tiếng Việt hoặc ký tự đặc biệt. Mật khẩu cần có nội dung và khớp với ô xác nhận. Không đặt giới hạn độ dài riêng cho mật khẩu. Giới hạn chung về dung lượng yêu cầu của máy chủ vẫn áp dụng.

Mật khẩu mới được lưu bằng scrypt. Tài khoản cũ vẫn đăng nhập được bằng mật khẩu hiện tại. Khi quản trị viên sửa hồ sơ, để trống cả hai ô mật khẩu nếu muốn giữ nguyên.

## Quản trị và khôi phục

Từ v8.4.1, cài đặt mới có tài khoản admin. Xem hướng dẫn đổi mật khẩu ở đầu tài liệu. Khi dùng PGlite, dừng web trước khi chạy lệnh quản trị và mở lại bằng `npm start` sau đó.

- Cấp quyền quản trị cho tài khoản đã đăng ký bằng `npm run admin -- TenDangNhap`. Đăng nhập lại và cuộn xuống chân trang để thấy **Quản trị** bên cạnh **Cảnh giới**.
- Tạo mã đặt lại mật khẩu bằng `npm run recover -- TenDangNhap`. Nhập mã cùng tên đăng nhập và mật khẩu mới ở **Quên mật khẩu** trong 15 phút. Chỉ chuyển mã cho chính chủ sau khi xác minh.
- Quản trị viên có thể quản lý thành viên, viết công pháp, bật tắt hiệu ứng và điểm danh hàng loạt. Ba bài nhập môn được tích hợp sẵn trong giao diện.

### Đăng nhập gần nhất

Mở **Quản trị → Đăng nhập gần nhất** bằng tài khoản quản trị viên.

- **Theo tài khoản** liệt kê tất cả thành viên, kể cả quản trị viên. Tài khoản vừa đăng nhập đứng đầu. Tìm theo tên rồi chọn thời gian để xem tối đa 10 lượt gần nhất của người đó.
- **Theo thời gian** hiển thị 10 lượt gần nhất trên toàn hệ thống. Thời gian hiển thị theo múi giờ của trình duyệt quản trị viên.
- Lịch sử bắt đầu từ bản v5. Tài khoản chưa có sự kiện sẽ hiện **Chưa ghi nhận đăng nhập**. Đăng nhập tự động ngay sau khi tạo tài khoản được ghi riêng. Mở lại phiên đã ghi nhớ, tải lại trang và nhập sai mật khẩu không tạo lượt mới.
- Mỗi lượt chỉ lưu mã tài khoản, thời điểm và dấu hiệu đăng ký mới cùng số thứ tự. Hệ thống giữ tối đa 10 lượt mỗi tài khoản và tự xóa lịch sử khi xóa tài khoản.

## Giao diện đồng hồ

Trong **Đạo tràng → Đổi mẫu**, chọn **Tiên cảnh** để xem 31 khung, **Lò đan** để xem 31 mẫu lò, hoặc **Tất cả** để xem cả 63 mẫu, bao gồm mặt tròn. Bạn có thể tìm tên có dấu hoặc không dấu, xem trước với thời gian hiện tại rồi nhấn **Áp dụng**. Nhấn Esc hoặc đóng cửa sổ để hủy xem thử.


- Mẫu đồng hồ được lưu theo tài khoản. Khi đăng nhập cùng tài khoản trên máy khác, bạn sẽ thấy mẫu đã chọn. Tải lại trang nếu tab trên máy khác đang mở.
- Chuyển sang **Mặt tròn** vẫn giữ khung gần nhất. Nhấn tên khung để quay về mẫu cũ.
- Đổi mẫu giữ nguyên thời gian, lịch sử và cảnh giới. Khi nâng cấp từ v7.2.4, mẫu đã chọn vẫn được giữ nguyên.

In English, open **Sanctuary → Designs → Enchanted** to preview the 20 new designs. Choose **Apply** to save your selection across devices.

## Cách tính tiến độ

- **Bộ đếm** chạy theo thời gian thực từ lúc bắt đầu. Mỗi 24 giờ trọn vẹn tính một ngày. Có 29 mốc từ Luyện Khí đến Tiên Đế. Mỗi tầng có một bức tranh trừu tượng riêng, từ giọt linh khí đầu tiên đến đế ấn chứa tinh hà. Chọn **Đổi mẫu** để thay khung đồng hồ hoặc **Mặt tròn** để xem số lớn hơn. Số ngày ở giữa, bên dưới là giờ, phút và giây. Vòng sáng chạy theo giây. Đổi kiểu không đặt lại thời gian. Thanh tiến độ tính từ mốc hiện tại đến mốc kế tiếp. Khi đủ thời gian, tên và tranh tự đổi. Vào **Xem cảnh giới** để mở bộ sưu tập, chọn một tranh để xem lớn rồi dùng nút chuyển ảnh hoặc phím mũi tên. Đặt lại sẽ lưu lượt vừa qua, dừng đồng hồ và ghi hôm nay là Thất thủ.
- **Nhật ký** ghi theo ngày trên trình duyệt. Điểm danh nhanh chỉ đổi trạng thái. Chuỗi ghi chép đếm các ngày liền nhau có ghi nhận ở mọi trạng thái. Chuỗi thanh tịnh chỉ tính ngày Thanh tịnh liên tiếp.
- **Điểm danh tự động** mặc định tắt để ngày chưa ghi nhận được để trống. Thêm `AUTO_TRACK=true` trong `.env` và chạy lại nếu muốn tự ghi Thanh tịnh lúc 23 giờ 59 theo múi giờ gần nhất của thành viên. Máy chủ cần chạy tại thời điểm đó.
- **Lịch sử nhật ký** cho phép bắt đầu lại. Thao tác này chỉ giữ tổng số ngày và khoảng thời gian của lượt cũ, xóa nội dung từng ngày sau khi xác nhận.

## Kiểm tra

Sau khi cài thư viện, chạy `npm test`. Bộ kiểm thử dùng thư mục tạm riêng, kiểm tra đăng ký, đăng nhập, ghi chép, lịch, chuỗi ngày, bộ đếm, quyền quản trị, công pháp và mở lại dữ liệu.

V8 kiểm tra thêm kho tranh, quyền đặt cảnh mở đầu, API đã dừng và việc giữ nguyên dữ liệu cũ.
