# THE IEC Store Bot V5.0

Bot Discord Store/Ticket đầy đủ tính năng: hệ thống ticket, đơn hàng, nhân viên, ca làm việc, bảng giá và GIF ngẫu nhiên. Xây dựng bằng **discord.js v14** + **MongoDB (Mongoose)**, hỗ trợ song song **Slash Commands** và **Prefix Commands** (`!`).

## 1. Yêu cầu hệ thống

- Node.js **>= 18**
- MongoDB (local hoặc MongoDB Atlas)
- Một Discord Application + Bot Token tại https://discord.com/developers/applications

## 2. Cài đặt

```bash
npm install
```

## 3. Cấu hình

Sao chép `.env.example` thành `.env` rồi điền đầy đủ:

```
DISCORD_TOKEN=...
CLIENT_ID=...
GUILD_ID=...          # để trống nếu muốn deploy global (mất tối đa 1h để cập nhật)
MONGODB_URI=...
OWNER_IDS=id1,id2     # user ID của chủ bot, có toàn quyền
DEFAULT_PREFIX=!
```

### Bật Privileged Gateway Intents

Vào **Developer Portal -> Application của bạn -> Bot**, bật:
- **MESSAGE CONTENT INTENT** (bắt buộc để đọc lệnh prefix `!`)
- **SERVER MEMBERS INTENT** (bắt buộc để đọc role/member)

### Quyền bot khi tạo link mời (invite)

Khi tạo OAuth2 URL, chọn scope `bot` + `applications.commands`, và các quyền tối thiểu:
`View Channels`, `Send Messages`, `Manage Channels`, `Embed Links`, `Attach Files`, `Read Message History`.

## 4. Đăng ký Slash Commands

```bash
npm run deploy
```

## 5. Chạy bot

```bash
npm start
```

## 6. Hướng dẫn sử dụng nhanh

1. Mời bot vào server, chạy `npm run deploy` rồi `npm start`.
2. Trong Discord, Admin chạy `/setup` để cấu hình:
   - Kênh gửi Ticket Panel (bot tự gửi panel vào đây)
   - Danh mục (category) chứa các kênh ticket
   - Role Support / Role Admin (người có role này được coi là Support/Admin dù không có quyền Discord Administrator)
   - Kênh Log (nhận transcript khi đóng ticket)
   - Kênh Bảng giá
   - Thời gian tự đóng ticket khi không hoạt động
3. Thêm sản phẩm bằng `!setprice <tên> <giá>` hoặc `/menusetup` (giao diện nút + modal).
4. Gửi bảng giá bằng `/sendmenu` (hoặc `!menu`). Khách bấm nút **Mua ngay** hoặc dùng `!ticket` để mở ticket.
5. Trong ticket, Support dùng `/add`, `/thanhtoan`, `/done`, `/cancel` để quản lý đơn hàng; `!claim`, `!adduser`, `!close` để quản lý ticket.
6. Quản lý nhân viên bằng `!nhanvien them @user [chức vụ]` / `!nhanvien xoa @user` / `!nhanvien`.
7. Quản lý ca làm việc bằng `!calamviec tao "Tên Ca" <bắt đầu> <kết thúc>` / `!calamviec them <shiftId> @user` / `!calamviec`.
8. Quản lý GIF bằng `/addgif`, `/listgif`, `/removegif` — 20 GIF mặc định đã được tự động seed vào database khi bot khởi động lần đầu ở mỗi server.

## 7. Hệ thống phân quyền

| Cấp | Điều kiện |
|---|---|
| **Owner** | User ID nằm trong `OWNER_IDS`, hoặc là chủ sở hữu server |
| **Admin** | Có quyền Discord Administrator, hoặc có role Admin đã cấu hình trong `/setup` |
| **Support** | Có role Support đã cấu hình trong `/setup` |
| **Customer** | Mặc định cho mọi thành viên khác |

## 8. Cấu trúc thư mục

```
the-iec-store-bot/
├── package.json
├── .env.example
├── deploy-commands.js       # đăng ký slash commands
└── src/
    ├── index.js             # entry point
    ├── config/config.js     # biến môi trường, GIF mặc định, màu sắc
    ├── database/connect.js  # kết nối MongoDB
    ├── models/               # GuildConfig, Ticket, Order, Staff, Shift, Gif, Blacklist, Product
    ├── utils/                 # embeds, gifPicker, permissions, transcript, cooldown, idGenerator, autoClose, menuBuilder, helpData
    ├── handlers/              # ticketHandler, buttonHandler, selectMenuHandler, modalHandler
    ├── events/                # ready, interactionCreate, messageCreate
    └── commands/
        ├── slash/             # help, setup, menusetup, sendmenu, addgif, listgif, removegif, add, thanhtoan, done, cancel
        └── prefix/             # help, storeinfo, topthang, thongke, history, ticket, order, legit, close, claim, adduser, menu, nhanvien, calamviec, setprice, blacklist, setlog
```

## 9. Ghi chú

- Danh sách GIF mặc định trỏ tới các link dạng `.mp4` trên imgur. Discord embed `.setImage()` hiển thị tốt nhất với `.gif/.png/.jpg/.webp` — nếu GIF không hiển thị trong embed, hãy dùng `/addgif` để thay bằng link định dạng ảnh động (`.gif`) tương ứng.
- Auto-close ticket được kiểm tra mỗi 5 phút; ticket không hoạt động quá thời gian cấu hình sẽ tự đóng kèm transcript gửi vào kênh log.
- Transcript được xuất dạng văn bản (`.txt`) đính kèm khi đóng ticket, không lưu trên đĩa của bot.
