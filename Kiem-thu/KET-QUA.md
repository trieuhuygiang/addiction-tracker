# Lưu Tinh Tông · Kiểm thử bản 9.3.0

- Đối chiếu từng tệp chạy sau khi áp dụng gói cập nhật vào các bản 9.0.0, 9.0.1, 9.0.2, 9.0.3, 9.1.0 và 9.2.0. Tất cả trùng với bản đầy đủ. Chạy npm test trên bản nâng từ 9.2.0 với cơ sở dữ liệu thử nghiệm PGlite. Cả 30 bài kiểm thử đều đạt.
- Kiểm tra từ trình duyệt Chromium ở 1440 × 810 tiếng Việt và 390 × 844 tiếng Anh. Đã thử chọn, rút, đổi hình thái, lưu, ẩn, theo tông môn, chỉnh trong Chốn Về, hoàn tác, tải lại và đọc đội hình từ phiên khác. Đã kiểm tra thao tác chuột và chạm vào từng thần thú, mở bốn tranh mới, đổi đội hình chung bằng tài khoản quản trị, hoán đổi vị trí rồi xem bằng tài khoản thành viên ở 412 × 890.
- Kiểm tra 320 lần vẽ với 48 hình thái ở ba chế độ, đội 1–4 thần thú và 20 địa điểm dưới năm tổ hợp thời gian và thời tiết. Kiểm tra thêm 576 khung hình WebGL khi làm chậm tải ảnh. Không có ảnh nào đưa lên WebGL trước khi tải xong. Các khung hình đều có chuyển động và đạt ngưỡng điểm ảnh sáng trong bài kiểm tra mảng đen. Có thể chạy lại bài kiểm tra riêng bằng python Kiem-thu/kiem-tra-than-thu.py với Playwright và Chromium.
- Ảnh minh họa giao diện mang tiền tố 9.3.0 trong thư mục này. Video Than-Thu-Ho-Son-v9.3.0.mp4 được phát hành riêng, dùng mã dựng cảnh và âm thanh của ứng dụng với 552 khung hình ở 1440 × 810, 24 hình mỗi giây. Các tranh và báo cáo mang số phiên bản cũ lưu lại lịch sử phát triển.
- Nhật ký nằm trong 9.3.0.txt. Môi trường chạy Linux, Node.js 24, các thư viện cùng phiên bản trong tệp khóa và Chromium có WebGL phần mềm. Màn hình điện thoại và thao tác cảm ứng được giả lập. Chưa chạy trên điện thoại thật, Safari, Windows, máy chủ thực tế hoặc một bản cài mới qua mạng.

# Lưu Tinh Tông · Kiểm thử bản 9.2.0

- Đối chiếu mã chạy sau khi áp dụng bản cập nhật vào từng bản 9.0.0, 9.0.1, 9.0.2, 9.0.3 và 9.1.0. Chạy lại 28 bài kiểm thử trên bản 9.1.0 đã nâng cấp với PGlite tách biệt. Cả 28 đều đạt.
- Kiểm tra tên tiếng Việt ở trang chủ, tên tiếng Anh, đổi tên mặc định từ hai thế hệ cũ, giữ nguyên tên riêng và các trường thông báo, điểm trong dữ liệu mẫu.
- Chạy Chromium trên Linux ở 1440 × 810 tiếng Việt và 390 × 844 tiếng Anh mô phỏng điện thoại. Kiểm tra Quạt lửa, Gọi sấm, Vạn Kiếm Quy Tông, tạm dừng, tiếp tục, bỏ qua, rèn kiếm, tôi kiếm, múa kiếm, vẽ kiếm khí và điều khiển từ Du cảnh. Xác nhận trình duyệt tạo nguồn âm khi bật Tương tác và giữ im lặng khi tắt.
- Kiểm tra thêm 495 lần vẽ Canvas cho 15 tổ hợp cảnh và hiệu ứng, mỗi tổ hợp gồm 11 mốc với ba cấu hình. Đã thử chế độ thường, tiết kiệm kết hợp tắt chớp và giảm chuyển động kết hợp tắt chớp. Video riêng Di-Tuong-Tong-Mon-v9.2.0.mp4 dùng cùng mã vẽ cảnh và âm thanh của ứng dụng, 838 khung hình, 1440 × 810, 24 hình mỗi giây.
- Máy kiểm thử dùng Node.js 24 và các thư viện sẵn có cùng phiên bản trong tệp khóa. Chưa thử thiết bị di động thật, Safari, máy chủ đang hoạt động hoặc cài mới từ mạng. Nhật ký 9.2.0.txt ghi kết quả kiểm tra cục bộ. Các báo cáo bên dưới là lịch sử của bản trước.

# Chốn Về · Kiểm thử bản 9.1.0

- Chạy npm test với cơ sở dữ liệu riêng, đạt 28/28. Kiểm tra dữ liệu vượt giới hạn, vật trang trí không hợp lệ, ghi đồng thời và ngăn đổi cài đặt của tài khoản khác. Hồ sơ người dùng không lẫn với tên và thông báo chung.
- Thử trong Chromium trên Linux ở 1440 × 810 tiếng Việt và 390 × 844 tiếng Anh mô phỏng điện thoại. Thiết kế mẫu Liên Đăng, kéo đảo bằng chuột và cảm ứng, đổi kích thước, lật, nhân đôi, xóa, hoàn tác và làm lại. Đổi tên, huy hiệu, lời nhắn, sinh hoạt, nhãn và thần thú, lưu một lần, tải lại và đăng nhập bằng phiên khác. Thử hủy bản nháp và xác nhận đặt lại chỉ thay các trường của Chốn Về.
- Thử cả sáu mẫu, bốn thẻ chỉnh sửa, chín món, giới hạn 24 món và di chuyển bằng phím. Ảnh bản đồ trong trình chỉnh sửa bao quát toàn khu vực. Bản đồ thật trên điện thoại mở ở chính giữa. Có thể kéo ngang để xem hai bên.
- Đối chiếu toàn bộ mã nguồn, ảnh trong src, package.json, tệp khóa, README và bài kiểm tra sau khi áp dụng gói cập nhật cho 9.0.0, 9.0.1, 9.0.2 và 9.0.3. Tất cả đều khớp với bản đầy đủ. Chưa triển khai lên máy chủ thật hoặc thử điện thoại vật lý.
- Tệp 9.1.0.txt lưu kết quả. Video riêng Chon-Ve-v9.1.0.mp4 ghi thao tác minh họa trên tài khoản thử trong trình duyệt, không có âm thanh. Bản phát hành đã chỉnh lại phần cắt ảnh thu nhỏ của các mẫu sau khi ghi video. Các báo cáo phía dưới thuộc những phiên bản trước.

# Tông Môn · Kiểm thử bản 9.0.3

- Đã chạy npm test trên bản 9.0.2 chép đè gói cập nhật 9.0.3. Đạt 27/27 kiểm thử. Cơ sở dữ liệu thử nghiệm có sẵn lựa chọn tranh, phòng riêng và góc máy của bản cũ. Máy chủ trả về bản đồ mặc định, giữ các thiết lập riêng và từ chối yêu cầu lưu vị trí.
- Kiểm tra bằng Chromium trên Linux ở khung 1440 × 810 tiếng Việt và 390 × 844 tiếng Anh mô phỏng điện thoại. Thử phóng, kéo, vào Động Phủ, trở về Đạo tràng, vào lại Tông Môn, dùng nút Back trình duyệt và mở tranh theo liên kết. Trong cùng chuyến đi, nút Trở về vẫn phục hồi góc vừa xem. Khi mở lại từ Đạo tràng, bản đồ về góc mặc định.
- Kiểm tra trên gói cập nhật với 17 điểm đến, Họa Các, sáu tranh toàn cảnh và 12 lựa chọn thời tiết, cùng chế độ tự động. Các mốc đổi thời tiết trong kiểm thử được mô phỏng. Không ghi thay đổi thời tiết tạm thời vào hồ sơ. Trong khi thử đã sửa lỗi trùng tên với hàm lịch và bổ sung kiểm tra cú pháp cho tất cả mô-đun Tông Môn.
- Đã đối chiếu toàn bộ mã nguồn, ảnh trong src, package.json, tệp khóa, README và bài kiểm tra sau khi áp dụng gói cập nhật cho các bản 9.0.0, 9.0.1, 9.0.2. Tất cả đều khớp với bản 9.0.3 đầy đủ. Không cài lên máy chủ đang chạy và chưa thử bằng thiết bị di động thật.
- Tệp 9.0.3.txt ghi kết quả. Video riêng Thoi-Tiet-Tong-Mon-v9.0.3.mp4 minh họa chín cảnh trong 36 giây, dùng mã vẽ của website với góc quay và thời điểm chuyển cảnh dựng sẵn, không có âm thanh. Trong website, chế độ Tự động theo mùa chọn thời tiết theo các mốc cách nhau ba phút. Hình ảnh và kết quả bên dưới là của những phiên bản trước.

# Tông Môn · Kiểm thử bản 9.0.2

- Tái hiện lỗi của bản 9.0.1 khi tải chậm hai ảnh Cửu Vĩ Thiên Hồ và Bạch Hổ ở hình thái Ấu Thú. Trình duyệt đã đọc được kích thước trước khi tải xong. Lệnh texImage2D trả về INVALID_VALUE. Phiên bản cũ vẫn giữ tài nguyên lỗi, khiến vùng vẽ hiện thành mảng đen.
- Kiểm tra lại trên Chromium với máy chủ thử nghiệm giữ lại phần dữ liệu sau 16 KiB đầu của mỗi ảnh. Đã kiểm tra màu sắc và sự thay đổi giữa các khung hình của 12 loài, mỗi loài có ba hình thái, mỗi hình thái lấy 12 mẫu. Không có lần nào tải ảnh chưa hoàn tất vào WebGL. Không phát hiện mảng đen trong 432 mẫu.
- Kiểm tra riêng khi giả lập lỗi giải mã lần đầu, WebGL báo lỗi, bộ đệm đồ họa trả về màu đen, thiết bị thiếu WebGL và chế độ tiết kiệm. Các trường hợp này vẫn hiển thị hình có màu sau khi thử lại hoặc chuyển sang Canvas.
- Thử thay đổi nhanh 36 lần, xem hồ ly cùng Bạch Hổ, tương tác trong khung xem trước và lưu lựa chọn Phượng Hoàng trên phiên thử. Đối chiếu vị trí phần thân theo tám kích thước màn hình trong 32 giây tại bản đồ và Linh Thú Sơn. Phép thử tọa độ không tính từng hạt sáng hoặc đầu lông.
- Đã đối chiếu toàn bộ tệp trong src khi áp dụng bản vá lên 9.0.0 và 9.0.1. Kết quả khớp với mã nguồn bản đầy đủ. Kiểm thử npm test đạt 25/25. Thử trên trình duyệt Chromium trong môi trường Linux với kích thước màn hình mô phỏng. Chưa kiểm tra trực tiếp trên điện thoại thật hoặc máy chủ đang hoạt động.
- Tệp 9.0.2.txt ghi kết quả. Có thể chạy lại bài kiểm tra tải chậm bằng kiem-tra-than-thu.py nếu máy kiểm thử có Python, Playwright và Chromium. Các công cụ này chỉ dành cho kiểm thử. Website vẫn cài đặt bằng npm run setup.
- Video minh họa riêng dài 30 giây dùng mã hoạt họa của 9.0.2 với thời gian, góc máy và tương tác dựng sẵn, không có âm thanh. Ảnh và video lưu từ 9.0.1 và 9.0.0 bên dưới thuộc các lần kiểm thử trước.

# Tông Môn · Kiểm thử bản 9.0.1

- Đã dùng bản 9.0.0 sạch, chép đè gói cập nhật sáu tệp và đối chiếu toàn bộ thư mục src với bản đầy đủ. Hai thư mục mã nguồn giống nhau. Đạt 25/25 kiểm thử npm test với cơ sở dữ liệu tạm.
- Chromium và Playwright đã thử tiếng Việt và Anh, thông tin ở góc trái bản đồ, vị trí các nhãn, vào Động Phủ rồi quay lại, mở Linh Thú Sơn, đưa chuột đến thần thú và tương tác bằng chuột hoặc chạm mô phỏng. Kiểm tra trên các kích thước màn hình mô phỏng, chưa thử điện thoại thật.
- Đã vẽ từng hình thái tại hai thời điểm trong WebGL. Cả 36 hình thái đều hiện và thay đổi theo thời gian. Đã thử khi không có WebGL và khi bật tiết kiệm hiệu ứng cùng giảm chuyển động. Thử vị trí khung thân khi mở bản đồ ở tám kích thước, lấy mẫu mỗi 0,1 giây trong 57 giây. Phép thử hình học không bao gồm hạt sáng, đầu lông hay tư thế đặc biệt khi chạm.
- Các ảnh 01, 07, 08, 09 và tệp 9.0.1.txt thuộc đợt kiểm thử này. Video Van-Son-Quy-Tam-v9.mp4 và các tài liệu còn lại được giữ từ v9.0.0 để tham khảo. Video riêng Than-Thu-Ho-Son-v9.0.1.mp4 minh họa chuyển động bằng mã vẽ của bản mới, với góc máy và thao tác chào được đặt trước, không có âm thanh.

# Vạn Sơn Quy Tâm · Kiểm thử bản 9.0.0

## Môi trường và phạm vi

Dùng tài khoản thử trong cơ sở dữ liệu tạm, Node.js 24.24.0 trên Debian Linux, Chromium 158 chạy tự động bằng Playwright. Đã thử cài mới và nâng cấp bằng npm run setup trên Linux. Chưa chạy trực tiếp trên Windows, Ubuntu, Safari, Firefox hoặc điện thoại thật. Không sử dụng hay sửa máy chủ thật của chủ website.

- PGlite đạt 25/25 bài kiểm thử, gồm khởi tạo tài khoản trên cơ sở dữ liệu trống và kiểm tra sau khởi động lại. PostgreSQL thử nghiệm cục bộ đạt 24/24, không chạy ca riêng cho thư mục PGlite. Chạy npm test để lặp lại các bài kiểm thử tích hợp mặc định.
- Đã khởi tạo v8.4.1 riêng, ghi nhật ký, đặt bộ đếm 155 ngày, giao diện Trúc Lâm và tranh số 23. Đã dừng máy chủ, sao chép dữ liệu, khởi động bằng v9 và đối chiếu tài khoản, nhật ký, phiên, bậc cùng giao diện. Đổi cảnh trở về sang Động Phủ, khởi động lại và đăng nhập ở kích thước điện thoại. Đã kiểm tra cài mới với admin mặc định trên dữ liệu trống khác.
- Hai phiên trình duyệt cùng tài khoản nhận thay đổi thời gian và thời tiết. Hai tài khoản khác nhau có đèn và thần thú riêng. Người thường không thể sửa cấu hình chung. Đã thử gửi bản sửa cũ và hai yêu cầu đồng thời cùng phiên bản. Máy chủ chỉ chấp nhận một yêu cầu. Đã thử mất mạng khi lưu, sau đó kết nối lại và thử lại.
- Đã thử 360 × 800, 390 × 844, 768 × 1024, 1366 × 768, 1920 × 1080 và 844 × 390. Đối chiếu phạm vi thanh điều hướng và nút thao tác. Thử chạm, đổi từ dọc sang ngang, cắt cảnh, mở Họa Các bằng phím G, chuyển tranh, đặt tranh số 0, bật giảm chuyển động, giảm hiệu ứng và tắt chớp sáng. Giả lập giới hạn mạng 512 KiB/s với độ trễ 450 ms, quan sát chỉ báo và cảnh tải thành công.
- Bản đồ đêm 1366 × 768 đạt khoảng 58 lần vẽ/giây, Động Phủ khung dọc 390 × 844 khoảng 60 lần vẽ/giây. Đo số lần vẽ lại lớp Canvas trong khoảng 2,5 giây. Đây là hai mẫu đo trình duyệt trên máy kiểm thử. Tốc độ trên thiết bị thật còn tùy phần cứng.
- Đã kiểm tra 29 bậc, 63 kiểu đồng hồ, 7 màu, 17 giao diện website và quyền chọn bên ngoài Tông Môn. Không kích hoạt lại kinh tế của v7. Không tự thay đổi mốc tu luyện do trình diễn.

## 17 điểm đã mở trong trình duyệt với thành viên mới

| Điểm đến | Thao tác đã thử |
|---|---|
| Sơn Môn | Qua cổng, gióng chuông và mở bản đồ |
| Tông Chủ Đại Điện | Vào nội điện, kiểm tra sa bàn 17 điểm và tông sử |
| Tu Luyện Phong | Mở góc tọa thiền và đọc bộ đếm |
| Luyện Đan Các | Kiểm tra danh sách 31 lò, đổi mẫu ngắm và sang bộ chọn đồng hồ |
| Tàng Kinh Các | Mở kệ sách, đọc sách và kiểm tra lưu mã sách |
| Linh Thú Sơn | Thử 12 loài × 3 hình thái ở bảng chọn, triệu hồi Cửu Vĩ và gọi thú |
| Linh Dược Viên | Dẫn nước, chuyển nhánh Hỏa liên |
| Luyện Khí Các | Rèn, tôi, múa kiếm, kéo nét kiếm |
| Ngộ Đạo Nhai | Rót trà, khởi động, tạm dừng và dừng phiên tĩnh tâm |
| Thiên Cơ Các | Mở lịch riêng, xem tháng trước |
| Vân Du Lang | Đổi tranh và kiểm tra cửa vào tranh |
| Trường Minh Điện | Viết và thả lời nguyện tạm, kiểm tra không ghi nội dung lên máy chủ |
| Lưu Ly Động | Xoay gương, trình diễn tinh hà |
| Hộ Sơn Đại Trận | Khai trận |
| Độ Kiếp Đài | Gọi sấm, mở từng dị tượng, tạm dừng và bỏ qua |
| Động Phủ | Thử đèn, tranh, linh thú, bàn trà, đàn, cảnh mở đầu, đồng bộ ngang dọc |
| Vạn Tiên Đài | Khởi chạy Vạn Kiếm Quy Tông và bỏ qua |

## Giới hạn và cách thể hiện

Trò chơi dùng tranh nhiều lớp, chuyển động Canvas và vùng chạm gắn với từng cảnh. Máy quay chuyển giữa các góc vẽ sẵn. Cảnh xa và góc cận có thể khác nhau về hình dáng công trình. Nhóm cảnh chính có tranh mới. Các thắng cảnh khác dùng lại tranh v8.4.1 có thêm tương tác và hiệu ứng. Chuyển động thần thú dựa trên hình thể vẽ sẵn, khớp cánh hoặc đuôi, điểm mắt, hơi thở, quầng sáng và phản ứng môi trường. Mức chi tiết chuyển động riêng của các chi, người qua lại và vật lý thay đổi theo cảnh. Một số chi tiết điện ảnh trong đề bài được giản lược, gồm đoàn người sinh hoạt, hiệu ứng che khuất, tuyết đọng và thay đổi vật liệu theo mùa. Lò đan dùng ảnh minh họa xoay nhẹ trong mặt phẳng. Cảnh tu luyện, thời tiết và nghi lễ dùng hoạt cảnh ngắn. Âm thanh tự tổng hợp, không dùng bản thu nhạc cụ.

Phim MP4 dài khoảng 22 giây, quay màn hình trình duyệt trên bản chạy, không thu âm. Các ảnh JPG cũng là ảnh chụp từ trình duyệt. Tệp TXT ghi lại từng lượt thử. Kiểm thử tự động kiểm tra hành vi đã liệt kê, không chấm điểm mỹ thuật cho từng khung hình.
