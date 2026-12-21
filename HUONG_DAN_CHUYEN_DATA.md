# Hướng dẫn chuyển dữ liệu giữa hai ứng dụng

Tài liệu này giải thích cách chuyển dữ liệu từ `addiction-tracker2` sang
`addiction-tracker` và xuất thành file Markdown để kiểm tra hoặc lưu trữ.

## 1. Xác định nguồn và đích

Trong ví dụ này:

```text
Nguồn: /home/ubuntu/addiction-tracker2
Đích:  /home/ubuntu/addiction-tracker
```

Trước khi chuyển, cần kiểm tra hai ứng dụng đang dùng những bảng nào:

```bash
find /home/ubuntu/addiction-tracker2 -maxdepth 3 -type f | sort
find /home/ubuntu/addiction-tracker -maxdepth 3 -type f | sort
sed -n '1,260p' /home/ubuntu/addiction-tracker/src/config/schema.sql
```

Không nên đoán tên bảng hoặc tên cột. Hãy đọc `schema.sql` của ứng dụng đích
trước, vì hai phiên bản có thể khác nhau.

## 2. Đọc thông tin database an toàn

Thông tin kết nối thường nằm trong file `.env` của ứng dụng nguồn:

```bash
cd /home/ubuntu/addiction-tracker2
sed -E 's/=.*/=<hidden>/' .env
```

Không đưa mật khẩu vào mã nguồn, file Markdown hoặc Git. Trong Node.js, dùng
`dotenv` để đọc biến môi trường:

```js
require('dotenv').config({ path: '/home/ubuntu/addiction-tracker2/.env' });
const { Client } = require('pg');

const client = new Client({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});
```

## 3. Kiểm tra số lượng dữ liệu trước khi xuất

Kết nối database ở chế độ chỉ đọc và kiểm tra các bảng nghiệp vụ:

```js
await client.connect();

const tables = [
  'users',
  'entries',
  'streak_history',
  'clock_history',
  'cong_phap',
  'global_settings'
];

for (const table of tables) {
  const result = await client.query(
    `SELECT COUNT(*)::int AS count FROM "${table}"`
  );
  console.log(table, result.rows[0].count);
}
```

Kết quả kiểm tra của lần xuất hiện tại là:

| Bảng | Số dòng |
| --- | ---: |
| users | 116 |
| entries | 28.553 |
| streak_history | 27 |
| clock_history | 376 |
| cong_phap | 2 |
| global_settings | 1 |

## 4. Chọn dữ liệu cần xuất

Không xuất toàn bộ cột một cách mù quáng. Những cột như sau phải được loại
bỏ khỏi file Markdown:

- `password_hash`
- `reset_token`
- `reset_token_expiry`
- mật khẩu database hoặc `SESSION_SECRET`

Ví dụ câu SQL an toàn cho bảng `users`:

```sql
SELECT id, username, email, is_admin, created_at, clock_start, counter_theme
FROM users
ORDER BY id;
```

Ví dụ cho bảng `entries`:

```sql
SELECT id, user_id, date, had_leakage, failure_level,
       has_morning_wood, note, created_at, updated_at
FROM entries
ORDER BY user_id, date, id;
```

Luôn dùng `ORDER BY`. Nếu không, thứ tự kết quả có thể thay đổi giữa các lần
chạy và khó đối chiếu.

## 5. Chuyển một dòng dữ liệu thành Markdown

Markdown dùng dấu `|` để phân cách cột. Vì vậy dữ liệu phải được escape trước:

```js
function escapeMarkdown(value) {
  if (value === null || value === undefined) return '';

  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, '<br>');
}

function formatValue(value) {
  return value instanceof Date ? value.toISOString() : value;
}
```

Một bảng Markdown có dạng:

```markdown
| id | user_id | date | note |
| --- | --- | --- | --- |
| 1 | 12 | 2026-01-01 | Ghi chú của người dùng |
```

## 6. Xuất thành file trong ứng dụng đích

Đoạn mã khái quát dưới đây cho thấy luồng chính:

```js
const fs = require('fs');

function makeTable(title, columns, rows) {
  let output = `\n## ${title}\n\n`;
  output += `| ${columns.join(' | ')} |\n`;
  output += `| ${columns.map(() => '---').join(' | ')} |\n`;

  for (const row of rows) {
    const values = columns.map(column =>
      escapeMarkdown(formatValue(row[column]))
    );
    output += `| ${values.join(' | ')} |\n`;
  }

  return output;
}

const { rows } = await client.query(`
  SELECT id, user_id, date, had_leakage, failure_level, note
  FROM entries
  ORDER BY user_id, date, id
`);

let markdown = '# Data export\\n';
markdown += makeTable(
  'Entries',
  ['id', 'user_id', 'date', 'had_leakage', 'failure_level', 'note'],
  rows
);

fs.writeFileSync(
  '/home/ubuntu/addiction-tracker/data-export.md',
  markdown,
  'utf8'
);

await client.end();
```

Trong thực tế, nên xuất từng bảng và thêm phần thống kê ở đầu file. File dữ
liệu đã tạo từ lần chạy này là:

[data-export-from-addiction-tracker2.md](./data-export-from-addiction-tracker2.md)

## 7. Kiểm tra sau khi xuất

Sau khi chạy script, kiểm tra file có tồn tại, có đủ section và số dòng không:

```bash
wc -l -c /home/ubuntu/addiction-tracker/data-export-from-addiction-tracker2.md
rg -n '^## ' /home/ubuntu/addiction-tracker/data-export-from-addiction-tracker2.md
rg -n 'password_hash|reset_token' /home/ubuntu/addiction-tracker/data-export-from-addiction-tracker2.md
sha256sum /home/ubuntu/addiction-tracker/data-export-from-addiction-tracker2.md
```

Lệnh cuối giúp lưu checksum để biết file có bị thay đổi sau này hay không.

## 8. Nếu muốn nhập vào database đích

Markdown chỉ phù hợp để đọc, kiểm tra và lưu tài liệu. Không nên dùng Markdown
làm định dạng nhập dữ liệu chính. Khi cần nhập thật vào PostgreSQL:

1. Backup database đích trước.
2. So sánh schema nguồn và schema đích.
3. Ánh xạ tên cột khác nhau, ví dụ `username` hoặc `date`.
4. Chuyển dữ liệu bằng SQL transaction hoặc CSV có kiểm tra kiểu dữ liệu.
5. Nhập bảng `users` trước, rồi mới nhập các bảng có `user_id` để không vi phạm
   khóa ngoại.
6. Đối chiếu lại số dòng và một vài bản ghi mẫu.

Không copy `.env`, `node_modules` hoặc mật khẩu người dùng từ ứng dụng nguồn
sang ứng dụng đích.
