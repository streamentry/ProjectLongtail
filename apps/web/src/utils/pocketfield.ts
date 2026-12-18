// A localized guide to the same notebook. Keep one application record and storage key.
export const fieldGuides = {
  en: '/tools/pocketfield-notes/',
  vi: '/vi/so-tay-thuc-dia/',
} as const;

export const viFieldGuide = {
  title: 'PocketField — Sổ tay thực địa ngoại tuyến',
  description: 'Ghi chú, kiểm tra vật dụng và sao lưu trên điện thoại. Mở lần đầu khi có mạng, sau đó dùng ngoại tuyến bằng tiếng Việt. Không cần tài khoản.',
  updated: '2026-12-18',
  launch: '/field/?lang=vi',
  steps: [
    { icon: 'smartphone', title: 'Mở khi có mạng', text: 'Chọn “Mở sổ tay” rồi đợi “Sẵn sàng ngoại tuyến”. Đánh dấu trang sổ tay để mở lại khi mất mạng.' },
    { icon: 'layers', title: 'Ghi tại chỗ', text: 'Chọn “Ghi chú” hoặc “Vật dụng”. Thử nhập “Nước uống”, thêm số lượng và đơn vị nếu cần, rồi nhấn “Lưu”.' },
    { icon: 'check', title: 'Kiểm tra trước khi đi', text: 'Tắt mạng, mở lại sổ tay và tìm mục vừa lưu. Đánh dấu đồ đã chuẩn bị. Chọn “Chưa chuẩn bị” để xem còn thiếu gì.' },
  ],
  backup: 'Trong “Sao lưu”, chọn “Sao lưu JSON”. Mở sổ tay ở trình duyệt khác, chọn “Nhập JSON”, kiểm tra số mục rồi xác nhận hợp nhất. Kiểm tra lại dữ liệu trước khi xóa bản cũ. CSV chỉ dùng cho bảng tính.',
  privacy: 'Dữ liệu chỉ lưu trong trình duyệt, không được ứng dụng mã hóa và có thể bị xóa. Cất tệp sao lưu ở nơi riêng tư. Đừng ghi hồ sơ bệnh án hay thông tin nhạy cảm.',
  limits: 'Bản thử nghiệm, chưa được kiểm chứng ngoài thực địa. Tối đa 1.000 mục hoặc 2 MB. Cần trình duyệt hỗ trợ chế độ ngoại tuyến và bật JavaScript để sử dụng sổ tay.',
} as const;
