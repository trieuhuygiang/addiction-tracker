# Hướng dẫn chuyển cổng mặc định từ 3000 sang 3001

Tài liệu này giải thích cách đổi cổng chạy của `addiction-tracker` từ `3000`
sang `3001`.

## 1. Cổng được chọn ở đâu?

Mở file:

```text
/home/ubuntu/addiction-tracker/src/server.js
```

Tìm dòng khởi động HTTP server:

```js
const server = app.listen(Number(process.env.PORT || 3000), host, ...);
```

Đổi `3000` thành `3001`:

```js
const server = app.listen(Number(process.env.PORT || 3001), host, ...);
```

Ý nghĩa của đoạn mã là:

- Nếu có biến môi trường `PORT`, ứng dụng dùng giá trị của `PORT`.
- Nếu không có `PORT`, ứng dụng dùng cổng mặc định `3001`.

Vì vậy, thay đổi này không phá cách chạy trên môi trường khác nếu môi trường
đó tự cung cấp biến `PORT`.

## 2. Chạy tạm thời trên cổng 3001

Không cần sửa mã nguồn nếu chỉ muốn thử một lần:

```bash
cd /home/ubuntu/addiction-tracker
PORT=3001 npm start
```

Hoặc chạy trực tiếp:

```bash
PORT=3001 node src/server.js
```

Lệnh này chỉ có hiệu lực với tiến trình hiện tại. Khi dừng rồi chạy lại mà
không có `PORT=3001`, ứng dụng sẽ dùng cổng mặc định trong `server.js`.

## 3. Đặt mặc định bằng file `.env`

Có thể tạo file `.env` trong thư mục ứng dụng:

```env
PORT=3001
```

Sau đó chạy:

```bash
npm start
```

File `.env` chứa cấu hình riêng và có thể chứa bí mật, nên phải được giữ trong
`.gitignore`, không commit lên Git và không đưa vào file export Markdown.

## 4. Chạy bằng PM2

Để ứng dụng tiếp tục chạy sau khi đóng terminal:

```bash
cd /home/ubuntu/addiction-tracker
PORT=3001 pm2 start src/server.js \
  --name addiction-tracker-3001 \
  --cwd /home/ubuntu/addiction-tracker \
  --update-env
```

Nếu process đã tồn tại:

```bash
PORT=3001 pm2 restart addiction-tracker-3001 --update-env
```

Kiểm tra trạng thái:

```bash
pm2 status addiction-tracker-3001
pm2 logs addiction-tracker-3001 --lines 30 --nostream
```

## 5. Kiểm tra cổng đã hoạt động

Dùng `curl` để gọi trang chủ:

```bash
curl -i http://127.0.0.1:3001/
```

Kết quả đúng sẽ có dạng:

```text
HTTP/1.1 200 OK
```

Có thể kiểm tra tiến trình đang lắng nghe cổng nào:

```bash
ss -ltnp | grep ':3001'
```

Truy cập trên trình duyệt:

```text
http://localhost:3001
```

## 6. Mở cổng 3001 trên Ubuntu

Nếu ứng dụng cần truy cập từ máy khác, phải cho phép TCP `3001` trong firewall
UFW:

```bash
sudo ufw allow 3001/tcp
sudo ufw reload
```

Kiểm tra rule đã được áp dụng:

```bash
sudo ufw status numbered
```

Kết quả cần có dòng tương tự:

```text
3001/tcp                  ALLOW       Anywhere
3001/tcp (v6)             ALLOW       Anywhere (v6)
```

### Quy trình đầy đủ để truy cập bằng IP máy chủ

Ví dụ máy chủ có IP `159.54.164.18`:

```bash
# 1. Mở cổng TCP trong firewall Ubuntu
sudo ufw allow 3001/tcp
sudo ufw reload

# 2. Cho ứng dụng nhận kết nối từ bên ngoài
cd /home/ubuntu/addiction-tracker
HOST=0.0.0.0 PORT=3001 pm2 restart addiction-tracker-3001 --update-env

# 3. Kiểm tra process và cổng đang lắng nghe
pm2 status addiction-tracker-3001
ss -ltnp | grep ':3001'

# 4. Kiểm tra HTTP trên chính máy chủ
curl -i http://127.0.0.1:3001/
```

Kết quả của `ss` phải hiển thị `0.0.0.0:3001`, không phải chỉ
`127.0.0.1:3001`. Sau đó mở trên máy cá nhân:

```text
http://159.54.164.18:3001
```

Nếu process chưa tồn tại, dùng lệnh `start` thay cho `restart`:

```bash
cd /home/ubuntu/addiction-tracker
HOST=0.0.0.0 PORT=3001 pm2 start src/server.js \
  --name addiction-tracker-3001 \
  --cwd /home/ubuntu/addiction-tracker \
  --update-env
```

`sudo ufw allow 3001/tcp` chỉ mở đường truyền qua firewall; nó không tự chạy
ứng dụng. Cần có cả hai điều kiện: PM2 đang `online` và `ss` hiển thị
`0.0.0.0:3001`.

Nếu chỉ muốn cho phép một IP cố định, an toàn hơn việc mở cho mọi nơi:

```bash
sudo ufw allow from <IP-TRUY-CAP> to any port 3001 proto tcp
```

Không dùng đồng thời rule `Anywhere` và rule IP giới hạn nếu mục tiêu là chỉ
cho phép một IP. Có thể xem số thứ tự rule rồi xóa rule quá rộng:

```bash
sudo ufw status numbered
sudo ufw delete <SO-THU-TU>
```

Mở firewall không tự khởi động ứng dụng. Cần bảo đảm server đang lắng nghe trên
địa chỉ có thể truy cập từ bên ngoài:

```bash
ss -ltnp | grep ':3001'
```

Nếu kết quả là `127.0.0.1:3001`, chỉ máy chủ truy cập được. Để nhận kết nối
bên ngoài, ứng dụng cần bind vào `0.0.0.0:3001` hoặc dùng reverse proxy. Trong
`src/server.js`, ứng dụng production đã chọn host `0.0.0.0` khi dùng PostgreSQL:

```js
const host = process.env.HOST || (db.local ? '127.0.0.1' : '0.0.0.0');
```

Nếu chạy bằng PGlite cục bộ nhưng vẫn cần truy cập từ xa, có thể đặt:

```bash
HOST=0.0.0.0 PORT=3001 pm2 restart addiction-tracker-3001 --update-env
```

Cuối cùng, kiểm tra từ máy khác:

```bash
curl -i http://<IP-MAY-CHU>:3001/
```

Nếu máy chủ chạy trên AWS, Google Cloud, Azure hoặc nhà cung cấp khác, còn
phải mở TCP `3001` trong Security Group/Firewall Rules của nhà cung cấp. UFW
chỉ là firewall bên trong Ubuntu.

## 7. Nếu cổng 3001 đã được sử dụng

Kiểm tra process đang chiếm cổng:

```bash
ss -ltnp | grep ':3001'
```

Không nên dừng process lạ một cách tùy tiện. Nếu đó là process cũ của ứng
dụng, hãy dừng bằng PM2:

```bash
pm2 stop addiction-tracker-3001
```

Sau đó khởi động lại ứng dụng. Nếu process không thuộc ứng dụng này, có thể
dùng một cổng khác bằng `PORT=3002`, thay vì ép dừng process đó.

## 8. Những nơi cần cập nhật khi đổi cổng

Thông thường cần kiểm tra các nơi sau:

1. `src/server.js`: cổng mặc định của `app.listen`.
2. `.env`: biến `PORT`, nếu có.
3. PM2: biến môi trường của process đang chạy.
4. Reverse proxy như Nginx: `proxy_pass`, nếu có.
5. Firewall hoặc cloud service: rule cho cổng mới, nếu ứng dụng chạy trên máy
   chủ bên ngoài.
6. Link kiểm thử, tài liệu và bookmark: đổi `3000` thành `3001`.

Không cần sửa các route như `/`, `/login` hoặc `/entries`; cổng và route là
hai phần khác nhau.

## 9. Quy trình an toàn mỗi lần đổi cổng

```text
Sửa server.js hoặc .env
        ↓
Restart ứng dụng
        ↓
Kiểm tra pm2 status
        ↓
curl http://127.0.0.1:3001/
        ↓
Mở trình duyệt kiểm tra giao diện
```

Sau khi xác nhận thành công, có thể lưu cấu hình PM2 để khởi động lại sau khi
reboot:

```bash
pm2 save
```

