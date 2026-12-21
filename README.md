# Lưu Tinh Thánh Tông v7.3.5

Bản 7.3.4 có 29 huy hiệu cảnh giới. Hợp Thể có huy hiệu Song Khí Hợp Châu, tranh mới và dị tượng hai dòng linh khí kết châu. Nhấn huy hiệu ngay trước tên cảnh giới ở Đạo tràng để xem hình lớn và đọc ý nghĩa. Trong mục Cảnh giới, mở từng tranh để xem huy hiệu kèm lời giải bằng ngôn ngữ của tài khoản.

Bản 7.3.3 sử dụng huy hiệu Tịnh Tâm Liên trên thanh điều hướng máy tính, điện thoại và thẻ trình duyệt.

Bản 7.3.2 giữ nguyên tranh Vân Hải và thay bốn tranh còn lại ở đầu trang bằng bản vẽ mới 1.942 × 809 px. Từng tranh được tải khi chọn. Các ảnh bìa nhỏ trong Công pháp vẫn dùng tệp riêng.

Thanh điều hướng luôn hiển thị ở đầu màn hình khi cuộn trang. Trên màn hình nhỏ, nhấn nút trình đơn để mở danh sách và vuốt trong danh sách để xem các mục cuối. Bản đồ Tông Môn giữ giao diện toàn màn hình.

Website và tên tông môn mặc định trên bản đồ hiển thị **Lưu Tinh Thánh Tông** khi dùng tiếng Việt và **Sect of the Pure Heart** khi dùng tiếng Anh. Tên riêng do quản trị viên đặt và thông báo của tông môn được giữ nguyên.

## Chuyển ngôn ngữ

- Chọn **English** hoặc **Tiếng Việt** trên thanh đầu trang. Trên điện thoại, nút này hiển thị **EN** hoặc **VI**. Trong bản đồ, vào **Tông Môn → Thiết lập**.
- Khi đã đăng nhập, ngôn ngữ được lưu riêng cho tài khoản trên máy chủ. Các tab đã mở nhận thay đổi khi tải lại trang. Tài khoản cũ mặc định dùng tiếng Việt đến khi bạn đổi.
- Khi chưa đăng nhập, lựa chọn chỉ áp dụng trên trình duyệt hiện tại. Tài khoản mới đăng ký sẽ dùng ngôn ngữ đó. Khi đăng nhập vào tài khoản đã có, website sẽ dùng cài đặt của tài khoản.
- Tên riêng, nhật ký, công pháp và thông báo do thành viên soạn vẫn giữ nguyên văn. Khi nâng cấp, máy chủ tự thêm cột `users.language` vào cơ sở dữ liệu.

## Sect of the Pure Heart

Select **English** in the header, or **EN** on mobile. On the map, open **Sect → Settings**. To return to Vietnamese, select **Tiếng Việt** or **VI**. Once you sign in, the site remembers your choice across devices. Refresh any open tabs to see the change. Before sign-in, the choice applies to this browser and any new account you register here. Existing accounts keep their own preference. Your entries, custom techniques and announcements stay in their original language.

## Cập nhật trên Ubuntu

Nếu đang dùng bản cũ, dừng máy chủ bằng Ctrl+C, sao lưu dữ liệu và đặt tệp ZIP mới ngay trong thư mục đang chứa `package.json`. Chạy lệnh sau trong thư mục đó.

```sh
unzip -o Luu-Tinh-Thanh-Tong-v7.3.5.zip && npm run setup
```

Khi nâng cấp từ v6 hoặc v7, giữ nguyên thư mục dự án, tệp cấu hình và cơ sở dữ liệu. Nếu đã giải nén đè, chỉ cần chạy `npm run setup`. Bản này giải nén trực tiếp vào thư mục hiện tại. Các tệp mã nguồn cùng tên sẽ được thay thế. Thư mục `data/` và tệp `.env` của bạn được giữ nguyên. Nếu từng tự sửa mã nguồn, hãy sao lưu các thay đổi riêng trước khi cập nhật.

## Chạy trên máy cá nhân

Cài Node.js 22 trở lên kèm npm. Giải nén, mở Terminal hoặc PowerShell trong thư mục có `package.json` và chạy một lệnh.

```sh
npm run setup
```

Lần đầu cần Internet để cài thư viện. Mở [http://127.0.0.1:3000](http://127.0.0.1:3000) khi địa chỉ hiện trong Terminal. Chọn **Bắt đầu tu luyện** để đăng ký, rồi **Bắt đầu đếm** trong Đạo tràng. Giữ cửa sổ Terminal mở khi dùng web.

Lệnh trên cài đúng phiên bản thư viện trong tệp khóa, tạo cơ sở dữ liệu PGlite và khóa phiên trên máy, cập nhật các bảng còn thiếu rồi chạy máy chủ. Không cần tạo tệp cấu hình khi cài mới trên máy cá nhân. Hình ảnh và phông chữ được phục vụ từ máy chủ của bạn.

- Dừng bằng Ctrl+C. Lần sau chạy nhanh bằng `npm start` hoặc dùng lại `npm run setup` sau khi đã dừng.
- Dữ liệu cục bộ nằm trong `data/`. Dừng máy chủ trước khi sao lưu toàn bộ thư mục này. Chỉ chạy một tiến trình cho mỗi thư mục dữ liệu.
- Nếu cổng 3000 đang được dùng, tạo tệp `.env` cùng cấp với `package.json` và thêm dòng `PORT=3100`. Mở địa chỉ được in ra sau khi chạy.
- Nếu PowerShell chặn tệp npm.ps1, dùng `npm.cmd run setup` trong cùng thư mục.

## Dùng lại dữ liệu PostgreSQL

Bản ZIP chỉ chứa mã nguồn và tài nguyên. Nếu đã có máy chủ PostgreSQL, sao lưu cơ sở dữ liệu trước khi nâng cấp. Giữ tệp `.env` cũ trong thư mục dự án **trước lần chạy đầu**. Dùng `DATABASE_URL` hoặc bộ biến `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`. Thêm tùy chọn SSL vào chuỗi kết nối nếu nhà cung cấp yêu cầu. Tài khoản kết nối cần được phép tạo và cập nhật bảng.

Khi có cấu hình kết nối, ứng dụng dùng PostgreSQL và tự cập nhật cấu trúc bảng khi khởi động. Khi chạy cục bộ mà không có cấu hình này, ứng dụng dùng PGlite riêng. Hai nguồn dữ liệu không tự đồng bộ. Giữ nguyên tên đăng nhập, mật khẩu và dữ liệu hiện có khi nâng cấp. Các phiên cũ cần đăng nhập lại. Nếu còn tài khoản quản trị dùng mật khẩu mặc định của bản cũ, hãy đổi ngay bằng mã khôi phục trước khi mở truy cập.

Khi triển khai bằng Render, đặt `NODE_ENV=production`, `DATABASE_URL` và `SESSION_SECRET` ngẫu nhiên riêng. Đặt `USE_HTTPS=true` sau proxy HTTPS. Lệnh build là `npm ci`, lệnh khởi động là `npm start`. Chế độ production cần PostgreSQL. Tệp `render.yaml` có sẵn cấu hình mẫu. Bản cục bộ mặc định chỉ nghe trên 127.0.0.1.

## Tông Môn v7

Mở **Tông Môn** sau khi đăng nhập. Mỗi cơ sở dữ liệu có một tông môn chung. Tài khoản quản trị hiện có mặc định là Tông Chủ. Nếu chưa có quản trị viên, dừng máy chủ rồi dùng `npm run admin -- TenDangNhap` với tên tài khoản đã đăng ký. Thao tác cấp quyền làm hết hạn phiên của tài khoản đó.

### Một vòng sơn môn

1. Kéo để di chuyển, cuộn chuột hoặc chụm hai ngón để đổi tầm nhìn. Nhấn **Sơn đồ** hoặc phím M để chọn một trong 17 địa điểm. Có thể dùng các phím mũi tên khi bản đồ được chọn. Nhấn **Trở về** hoặc Esc để đóng bảng.
2. Vào **Nhiệm Vụ Đường** để điểm danh Thanh tịnh, ghi nhật ký và đến **Ngộ Đạo Nhai** tĩnh tâm một phút. Quay lại nhận thưởng nhật khóa sau khi hoàn thành đủ bốn việc. Điểm danh nhanh không ghi đè một ngày đã có nhật ký.
3. Vào **Linh Dược Viên** để gieo Thanh Chi. Sau 60 giây, thu hoạch rồi mang linh dược đến **Linh Thú Sơn**. Chọn thú hộ sơn hoặc linh thú riêng trước khi cho ăn. Thần thú cần 3 lần cho ăn và 20 linh khí để thành niên, sau đó cần thêm 8 lần cho ăn và 40 linh khí để lên Thái Cổ.
4. Nhấn vào thần thú đang tuần tra để nghe tiếng kêu. Chọn một trong ba hình thái để xem tranh và thử thần thông. Chỉ hình thái thật đã nuôi mới xuất hiện khi triệu hồi chính thức. Hình xem trước không thay đổi tiến độ.
5. Chạm vào tên tông môn để xem mốc thăng cấp và xem trước từng cảnh. Chạm thanh tài nguyên để góp linh thạch vào kho. Mỗi linh thạch góp tăng 1 điểm phát triển, mỗi 10 linh thạch góp được 1 công đức. Lệnh đóng góp chuyển ngay tài nguyên vào kho chung.
6. Dùng **Thiết lập** để bật nhạc, âm thanh, giảm hiệu ứng hoặc ngắm cảnh theo thời khắc và thời tiết. Âm thanh tổng hợp bằng Web Audio bắt đầu sau thao tác đầu tiên. Thời tiết tự động đổi theo từng khoảng 5 phút, ngày đêm theo giờ địa phương. Chọn Tự động ở cả hai mục để trở lại thời gian thực. Xem thử thời tiết chỉ có tác dụng trong trang đang mở.

### Phân quyền và riêng tư

- Quản trị viên có thể bổ nhiệm chín chức vị ở Tông Chủ Đại Điện và cấp quyền điều khiển thần thú. Tông Chủ, Phó Tông Chủ và quản trị viên có thể ban cáo thị, đổi tên, nâng cấp kiến trúc và trận pháp. Tông Chủ, quản trị viên và người được cấp quyền thần thú có thể triệu hồi, đổi và tiến hóa thú chung. Mở khóa bằng kho chung cần cả quyền quản lý lẫn quyền thần thú. Mọi người đều có thể dùng linh dược của mình để nuôi thú chung.
- Động phủ, linh thú riêng, túi đồ và cài đặt âm thanh của từng người nằm trên máy chủ. Các thiết bị đang mở bản đồ nhận cập nhật định kỳ mỗi 15 giây và khi quay lại thẻ trình duyệt. Nếu có hai giao dịch dùng cùng một phiên bản dữ liệu, máy chủ có thể từ chối thao tác cũ và yêu cầu thử lại.
- Vạn Tiên Đài chỉ xếp tối đa 100 tài khoản tự ghi danh theo tổng linh thạch đã góp. Chỉ hiện tên đăng nhập và tổng đóng góp. Rút tên ở chính nơi ghi danh. Không công bố nhật ký, chuỗi tu luyện hay lịch sử thất thủ.

### Cách tính thưởng

- Quà khởi đầu mỗi người gồm 180 linh thạch, 40 linh khí, 10 công đức và 2 linh dược. Kho chung khởi đầu với 180 linh thạch. Thanh Long, Bạch Hổ và Chu Tước sẵn có cho cả hai bộ sưu tập.
- Mỗi ngày vào web nhận 10 linh thạch. Thanh tịnh được 50 linh thạch. Viết nhật ký được 10 công đức. Tĩnh tâm xong được 20 linh khí. Thời điểm trồng cây, tĩnh tâm và tính ngày do máy chủ ghi nhận. Việc tải lại hay xóa rồi ghi lại nhật ký không cấp lại cùng phần thưởng trong ngày.
- Chuỗi Thanh tịnh tính theo các ngày liên tiếp trong lịch, đến hôm nay hoặc hôm qua nếu hôm nay chưa ghi. Các mốc 7, 30 và 100 ngày được trao một lần mỗi tài khoản, lần lượt nhận 500 linh thạch, 3.000 linh thạch và Ấn Bách Nhật. Các ngày do thành viên tự khai và điểm danh tự động nếu được bật đều ảnh hưởng đến chuỗi.
- 29 cảnh giới vẫn dùng bộ đếm v6. Độ Kiếp Đài cử hành nghi thức cho tầng đã đạt. Mỗi tầng mới từ tầng 2 có một rương theo thời gian thực đã tích lũy, tối đa một lần mỗi tài khoản. Tua bộ đếm để xem cảnh giới không tạo thêm thời gian xét rương. Khi nâng cấp, mốc xét rương lấy ngày muộn hơn giữa ngày lập tài khoản và thời điểm bắt đầu bộ đếm cũ. Có thể bỏ qua và xem lại dị tượng ở Công Đức Điện.
- Khi ít nhất 10 người có đủ 30 ngày Thanh tịnh trùng nhau, kết thúc vào ngày chung của máy chủ theo múi giờ America/Los_Angeles, **Tử Khí Đông Lai** kéo dài 24 giờ. Tông môn nhận 300 điểm và thú hộ sơn tăng một hình thái nếu chưa đạt tối đa. Tối đa một lần mỗi ngày chung. Không hiển thị danh sách những người đáp ứng điều kiện.


## Ghi nhớ đăng nhập

Trên máy cá nhân, tích **Ghi nhớ đăng nhập** khi đăng nhập hoặc đăng ký. Trình duyệt giữ phiên trong 30 ngày kể từ lần truy cập gần nhất. Để trống ô này trên máy dùng chung. Chọn **Đăng xuất** để hủy phiên trên trình duyệt đó. Đổi mật khẩu sẽ vô hiệu hóa các phiên cũ.

Nếu đã đăng nhập từ bản cũ, đăng xuất rồi đăng nhập lại một lần để bật tùy chọn. Dùng cùng trình duyệt, hồ sơ và địa chỉ web. Khi cập nhật hoặc khởi động lại, giữ nguyên cơ sở dữ liệu và khóa phiên (`data/secret` hoặc `SESSION_SECRET`). Xóa cookie hoặc đóng cửa sổ riêng tư sẽ làm mất phiên trên trình duyệt đó.

## Mật khẩu

Bạn có thể dùng một ký tự, chữ số, khoảng trắng, tiếng Việt hoặc ký tự đặc biệt. Mật khẩu cần có nội dung và khớp với ô xác nhận. Không đặt giới hạn độ dài riêng cho mật khẩu. Giới hạn chung về dung lượng yêu cầu của máy chủ vẫn áp dụng.

Mật khẩu mới được lưu bằng scrypt. Tài khoản cũ vẫn đăng nhập được bằng mật khẩu hiện tại. Khi quản trị viên sửa hồ sơ, để trống cả hai ô mật khẩu nếu muốn giữ nguyên.

## Quản trị và khôi phục

Không tạo sẵn tài khoản quản trị. Đăng ký tài khoản của bạn trước. Khi dùng PGlite, dừng web trước khi chạy lệnh quản trị và mở lại bằng `npm start` sau đó.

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

Trong **Đạo tràng → Đổi mẫu**, chọn **Tiên cảnh** để xem 20 khung mới, **Lò đan** để xem 31 mẫu lò, hoặc **Tất cả** để xem cả 52 mẫu, bao gồm mặt tròn. Bạn có thể tìm tên có dấu hoặc không dấu, xem trước với thời gian hiện tại rồi nhấn **Áp dụng**. Nhấn Esc hoặc đóng cửa sổ để hủy xem thử.

Trong **Tông Môn → Luyện Đan Các**, chọn một khung để áp dụng ngay. Bạn cũng có thể đổi màu số tại **Chỉnh bộ đếm** trong Đạo tràng.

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

Bộ kiểm thử v7 còn kiểm tra phân quyền, đồng bộ, chống cấp trùng, điểm danh, trồng cây, tiến hóa, mốc 100 ngày và Tử Khí Đông Lai trên dữ liệu thử.
