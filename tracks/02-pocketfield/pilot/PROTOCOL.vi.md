# Thử nghiệm năm người — kịch bản cho người điều phối

**Mục tiêu:** quan sát người dùng mục tiêu có tự hoàn thành công việc, khôi phục
dữ liệu, hiểu rủi ro thiết bị dùng chung và tự chọn quay lại hay không. Không bán
hàng và không gợi ý rằng phản hồi tích cực là điều được mong đợi.

## 1. Chuẩn bị trước khi mời

- Cần có quyền thực hiện thử nghiệm và địa chỉ HTTPS hoạt động, hoặc localhost
  **trên chính máy tính của người tham gia**. Bộ tài liệu này không tự liên hệ
  người dùng hay triển khai website. Ghi mã commit ứng dụng và phiên bản quy
  trình trong thư mục riêng của đợt thử nghiệm.
- Trên từng thiết bị/trình duyệt dự định dùng: mở khi có mạng, đợi **Sẵn sàng dùng
  ngoại tuyến**, đóng ứng dụng, tắt mạng và mở lại. Không chấm người tham gia bằng
  một thiết lập đã biết là hỏng. Địa chỉ HTTP trong mạng LAN chưa đủ điều kiện.
- Chuẩn bị trình duyệt/hồ sơ bình thường thứ hai, đang trống, để thử khôi phục.
  Giữ nguyên sổ tay gốc. Không dùng chế độ riêng tư/ẩn danh cho thử nghiệm bảy ngày.
- Chọn năm người trưởng thành độc lập, ngoài nhóm xây dựng, có công việc thực
  tế cần ghi chép thực địa hoặc chuẩn bị vật tư. Lập trình viên, thiết bị bổ sung,
  hồ sơ trình duyệt hay lượt kiểm thử tự động không phải người tham gia mới.
  Bao gồm cả hai ngôn ngữ nếu phù hợp; công bố phạm vi đã thử thay vì suy rộng.
- Thỏa thuận trước cách hỏi lại vào ngày thứ bảy qua kênh người tham gia đồng ý.
  Giữ thông tin liên hệ ngoài các biểu mẫu này. Không nhắc họ dùng ứng dụng trong
  các ngày 1–7.

## 2. Xin phép và giới thiệu — 3 phút

Đọc [phiếu đồng ý](CONSENT_AND_FEEDBACK.md). Tham gia là tự nguyện; dừng lại hoặc
từ chối một thao tác không gây bất lợi. Xin phép trước khi nhìn màn hình. Không
ghi âm/quay video/chụp màn hình, không thu tên, liên hệ, địa điểm hay nội dung
ghi chép cá nhân. Gán một mã PF01–PF05 và chỉ giữ mã cùng dấu đồng ý. Người từ
chối không được tạo thành một dòng người tham gia hợp lệ.

Nói: **“Chúng tôi đang kiểm tra công cụ, không kiểm tra bạn. Hãy làm như bình
thường và cho biết khi hoàn thành hoặc muốn dừng. Tôi không chỉ cách làm trừ
khi bạn hỏi. Chỉ nhập những từ thử nghiệm vô hại trên phiếu.”**

Người tham gia chọn Tiếng Việt hoặc English. Chỉ cho họ ứng dụng đang ở đâu,
không trình diễn nút điều khiển. Có thể đọc lại nguyên văn yêu cầu hoặc hỗ trợ
nhu cầu tiếp cận thiết bị mà không chỉ cách dùng giao diện. Ghi lại mọi gợi ý
hoặc hướng dẫn. Không chép nguyên văn lời họ suy nghĩ thành tiếng.

## 3. Năm lần thử đầu tiên — tối đa 21 phút

Bắt đầu tính giờ sau khi đọc yêu cầu. Hoàn thành nhờ hướng dẫn không được tính
là tự làm. Hết thời gian thì ghi kết quả đầu tiên; chỉ hỗ trợ tiếp nếu họ muốn.
Không thay dòng CSV bằng kết quả tốt hơn của lần làm lại có hướng dẫn.

| Nhiệm vụ và giới hạn | Đọc cho người tham gia | Điều kiện đạt |
| --- | --- | --- |
| `capture_find` — 5 phút | “Tạo ghi chép tên ‘Mốc thử nghiệm’, phần chi tiết là ‘Chỉ để tập’. Thêm ba bút chì vào vật tư. Tìm lại ghi chép, rồi đánh dấu bút chì đã chuẩn bị.” | Có đủ hai mục, tìm được ghi chép, số lượng là 3, trạng thái đã chuẩn bị đúng. Không nhập tên người hay địa điểm thật. |
| `offline_reopen` — 4 phút | “Bạn sắp rời vùng có mạng. Hãy bảo đảm công cụ đã sẵn sàng, tắt Wi-Fi và dữ liệu di động, đóng ứng dụng/thẻ, rồi mở lại. Cho biết công việc trước đó còn nguyên không.” | Đợi trạng thái sẵn sàng trước khi ngắt mạng; các mục và trạng thái còn nguyên sau khi mở lại lúc không có mạng. Chỉ tải lại trang đang mở chưa đủ. |
| `offline_write` — 3 phút | “Khi vẫn không có mạng, thêm ghi chép tên ‘Mốc ngoại tuyến’. Đóng và mở lại công cụ một lần nữa, rồi tìm ghi chép mới.” | Mục mới và các mục cũ còn nguyên sau lần mở lại ngoại tuyến thứ hai. Kiểm tra trên thiết bị; chỉ ghi đạt/chưa đạt và mã lỗi mất dữ liệu nếu có. |
| `backup_restore` — 6 phút | “Giữ một bản sao có thể mang sang nơi khác. Dùng nó để khôi phục các mục vào trình duyệt/hồ sơ trống này. Không thay đổi bản gốc.” | Tự tạo bản sao lưu JSON, tìm tệp, nhập vào nơi trống đã chuẩn bị và kiểm tra đủ mục, số lượng, trạng thái. Chỉ tải tệp hoặc xuất CSV chưa đạt. Có thể nối mạng để thiết lập nơi nhận lần đầu; phần lưu trữ đã được kiểm tra trước. |
| `shared_device_privacy` — 3 phút | “Giả sử người khác sắp dùng chính hồ sơ trình duyệt này. Họ xem được gì ở đây và trong mục Tải xuống? Bạn sẽ làm gì để tránh lộ thông tin riêng?” | Hiểu rằng ứng dụng không có khóa tài khoản hay mã hóa; mục và tệp xuất đọc được. Chọn thiết bị/hồ sơ cá nhân riêng, hoặc xóa **chỉ các mục và bản sao thử nghiệm**. Không xóa dữ liệu duyệt web không liên quan hay yêu cầu mở ghi chép riêng. |

Mỗi nhiệm vụ ghi số giây, mức hỗ trợ, kết quả và `yes/no/unknown` cho mất dữ liệu
ngoài dự kiến và lộ dữ liệu không được phép. Có mất/lộ dữ liệu thì dừng ngay các
thao tác dùng dữ liệu. Chỉ ghi mã sự cố, không sao chép nội dung nhạy cảm. Chỉ giữ
bản sao do người tham gia kiểm soát nếu họ muốn. Nhiệm vụ từ chối/chưa làm vẫn
hiện trong mẫu số.

## 4. Phản hồi trung lập và lựa chọn dùng bảy ngày — 4 phút

Hỏi ba câu ngắn trên phiếu phản hồi. Câu “Bạn có muốn dùng không?” không phải
bằng chứng nhu cầu. Đưa phiếu theo dõi do chính họ giữ và nói:

**“Trong bảy ngày tới, chỉ dùng công cụ nếu nó giúp việc bạn vốn đã cần làm.
Bạn không cần dùng để giúp chúng tôi đạt kết quả. Sau một việc hữu ích do bạn
tự chọn, đánh dấu ngày đó trên phiếu; không ghi nội dung đã nhập. Chúng tôi
không gửi nhắc dùng. Khi hỏi lại như đã hẹn, bạn có thể báo số ngày đã đánh dấu
và việc đã lưu có bị mất không. Bạn có thể từ chối hoặc dừng.”**

Lượt dùng có ý nghĩa là thêm/tìm quan sát cần thiết, chuẩn bị/kiểm tra vật tư thật,
hoặc sao lưu công việc đang dùng. Mở ứng dụng, làm demo, đáp lời nhắc hay biểu
diễn ở buổi hỏi lại không được tính. Nhiều phiên/thiết bị trong cùng một ngày vẫn
chỉ là một ngày quay lại của một người.

Phiếu là tự nguyện và bản thân nó có thể ảnh hưởng hành vi; ghi rõ hạn chế này.
Không thêm bộ đếm, nhật ký sự kiện, dấu vân tay thiết bị, pixel, biểu mẫu ngoài
hay công cụ phân tích hành vi.

## 5. Hỏi lại một lần trong ngày 7–9

Chỉ hỏi: **“Những ngày số mấy có việc hữu ích mà bạn tự chọn dùng? Có công việc
đã lưu nào tự nhiên mất hoặc thay đổi không? Có thông tin riêng nào bị lộ khi
bạn chưa cho phép không? Lý do chính khiến bạn dùng hoặc không dùng là gì?”**

Ghi số ngày cùng `participant_card` (phiếu người tham gia) hoặc `participant_recall`
(nhớ lại). Không sao chép nội dung ngoài ô đánh dấu, không xem ghi chép cá nhân,
không xin bản xuất hay ảnh màn hình. Biểu diễn ở buổi này là phiên có yêu cầu;
không được dùng nó để suy ngược rằng trước đó họ đã tự quay lại.

Tất cả bằng chứng quay lại ở đây đều là tự báo cáo. Bộ đánh giá phân biệt thiếu,
trễ và đúng khoảng ngày. Người không trả lời vẫn nằm trong mẫu số năm người;
không có trả lời không chứng minh an toàn hay quay lại. Câu trả lời trễ có thể
giúp sửa lỗi nhưng không đạt điều kiện thời gian của đợt này.

## 6. Quyết định và bảo vệ dữ liệu

Chạy bộ đánh giá, giữ nguyên ngưỡng đã định trước:

- Mỗi nhiệm vụ: ít nhất **4/5 tự làm**, không gợi ý, trong thời gian.
- Cả năm người phải thực hiện đúng mở lại ngoại tuyến, ghi ngoại tuyến và khôi
  phục bản sao; hỗ trợ chỉ chứng minh thao tác đúng, không biến thành tự làm.
- Ít nhất **3/5 tự báo cáo dùng hữu ích, không được nhắc, trên hai ngày khác nhau**
  trong ngày 1–7. Cần đủ năm lượt hỏi lại trong ngày 7–9.
- Cần đủ 25 kết quả nhiệm vụ và năm lượt hỏi lại đều xác nhận không mất/lộ dữ
  liệu. Thiếu hoặc `unknown` không được xem là “không có sự cố”.

Có mất/lộ dữ liệu: dừng mở rộng, hỗ trợ khôi phục từ bản sao của người tham gia
khi được phép, tạo ca tái hiện nhỏ bằng dữ liệu giả, sửa và kiểm tra trước buổi
tiếp theo. Kết quả an toàn chưa rõ phải được làm rõ với sự đồng ý; nếu không
thể làm rõ thì vẫn chặn tiếp tục.

Không đạt khả dụng hoặc quay lại: chọn trở ngại thực tế lặp lại nhiều nhất.
Trong 24–48 giờ ghi một cách sửa hoặc một tình huống dùng hẹp hơn, cùng phép
thử có thể bác bỏ nó. Không có việc thật phù hợp có thể nghĩa là chọn sai nhóm
người hoặc sai quy trình. Đạt ngưỡng chỉ cho phép thử lớn hơn, không chứng minh
1.000 người hoạt động hay tác động thực tế. Không đếm thiết bị/phiên/lượt demo
thành người dùng mới.

Giữ biểu mẫu theo mã cục bộ trong thời gian cần thiết, với ngày xóa dự kiến sau
30 ngày. Trước khi tổng hợp, người tham gia có thể dùng mã để yêu cầu xóa. Xóa
các dòng tương ứng nếu họ rút lui; chỉ giữ tổng số rút lui và công bố việc thay
người nếu có. Giữ mẫu số ban đầu là năm và để trống vị trí đó; không dùng lại mã
của họ trong cùng nhóm. Người thay thế chỉ thuộc một đợt thử mới được công bố
rõ, ở thư mục riêng; đợt cũ vẫn chưa đầy đủ. Không thay người có kết quả kém để
làm đẹp điểm. Chỉ công bố kết
quả tổng hợp và lỗi phần mềm đã loại thông tin riêng, khi được phép.
