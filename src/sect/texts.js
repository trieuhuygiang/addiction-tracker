module.exports = function (tr) {
  const basics = [
    [
      tr('Tĩnh tâm'),
      tr('Khi tâm trí xao động'),
      tr(
        'Rời khỏi điều vừa khiến bạn mất tập trung. Đứng dậy và đi bộ một vòng. Khi quay lại, hãy chọn một việc có thể làm ngay trong năm phút.',
      ),
      'lotus',
    ],
    [
      tr('Nhật khóa'),
      tr('Trước khi nghỉ đêm'),
      tr(
        'Mở nhật ký và chọn trạng thái hôm nay. Điều gì đã khiến bạn dao động? Điều gì đã giúp bạn dừng lại? Viết một câu cho ngày mai.',
      ),
      'scroll',
    ],
    [
      tr('Lập chí'),
      tr('Khởi đầu một hành trình'),
      tr(
        'Viết lý do bạn muốn giữ giới. Chọn một thay đổi cụ thể cho tối nay, chẳng hạn để điện thoại ngoài phòng ngủ. Đọc lại lời nhắc đó khi cần.',
      ),
      'sword',
    ],
  ].map(([ten, mo_ta, noi_dung, img]) => ({ ten, mo_ta, noi_dung, img, loai: tr('Nhập môn') }));
  return basics;
};
