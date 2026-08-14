const CATEGORIES = {
  customer: {
    title: '🛍️ Lệnh Khách Hàng',
    lines: [
      '`!help` / `/help` — Xem danh sách lệnh',
      '`!storeinfo` — Thông tin cửa hàng',
      '`!topthang` — Top khách chi tiêu tháng này',
      '`!thongke` — Thống kê cửa hàng',
      '`!history` — Lịch sử đơn hàng của bạn',
      '`!ticket` — Tạo ticket hỗ trợ',
      '`!order` — Xem đơn hàng hiện tại',
      '`!legit @user` — Kiểm tra độ uy tín',
    ],
  },
  support: {
    title: '🛠️ Lệnh Nhân Viên',
    lines: [
      '`!close` — Đóng ticket hiện tại',
      '`/add` — Tạo đơn hàng trong ticket',
      '`/thanhtoan` — Xác nhận thanh toán',
      '`/done` — Hoàn thành đơn hàng',
      '`/cancel` — Hủy đơn hàng',
      '`!claim` — Nhận xử lý ticket',
      '`!adduser @user` — Thêm người vào ticket',
    ],
  },
  admin: {
    title: '👑 Lệnh Quản Trị',
    lines: [
      '`/setup` — Cấu hình hệ thống',
      '`/menusetup` — Cấu hình bảng giá',
      '`/sendmenu` — Gửi bảng giá',
      '`!menu` — Xem nhanh bảng giá',
      '`!nhanvien` — Quản lý nhân viên',
      '`!calamviec` — Quản lý ca làm việc',
      '`/addgif` `/listgif` `/removegif` — Quản lý GIF',
      '`!setprice` — Đặt giá sản phẩm',
      '`!blacklist` — Blacklist người dùng',
      '`!setlog` — Đặt kênh log',
    ],
  },
};

function buildHelpFields(level) {
  const fields = [{ name: CATEGORIES.customer.title, value: CATEGORIES.customer.lines.join('\n') }];
  if (['support', 'admin', 'owner'].includes(level)) {
    fields.push({ name: CATEGORIES.support.title, value: CATEGORIES.support.lines.join('\n') });
  }
  if (['admin', 'owner'].includes(level)) {
    fields.push({ name: CATEGORIES.admin.title, value: CATEGORIES.admin.lines.join('\n') });
  }
  return fields;
}

module.exports = { CATEGORIES, buildHelpFields };
