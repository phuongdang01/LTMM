# BÁO CÁO HỆ THỐNG TRUYỀN THÔNG HYBRID QKD-AES

## 1. Thông tin dự án

- Tên hệ thống: Hybrid QKD-AES Secure Communication System
- Mục tiêu: Mô phỏng quy trình tạo khóa lượng tử, đồng bộ khóa, mã hóa dữ liệu bằng AES-GCM và xác thực tin nhắn tại người nhận.
- Công nghệ: HTML, CSS, JavaScript và Web Crypto API.
- Giao diện: Dashboard Alice-Bob mô phỏng Alice, Bob, KMS, SDN Orchestrator, kênh lượng tử và kênh cổ điển.
- Trạng thái: Trang web tương tác chạy trên trình duyệt.
- Địa chỉ công khai: https://phuongdang01.github.io/LTMM/

## 2. Giới thiệu

Hybrid QKD-AES kết hợp hai cơ chế bảo mật có vai trò khác nhau:

1. QKD (Quantum Key Distribution) tạo và phân phối khóa bí mật dựa trên các nguyên lý của cơ học lượng tử.
2. AES-GCM sử dụng khóa đã có để mã hóa dữ liệu và tạo authentication tag nhằm bảo đảm tính bí mật và tính toàn vẹn.

Trong một hệ thống bảo mật hybrid, QKD không thay thế AES trong mọi tình huống. Thay vào đó, QKD cung cấp khóa mật mã, còn AES-GCM dùng khóa đó để xử lý khối lượng dữ liệu ứng dụng lớn.

Hệ thống trình bày trong dự án này là mô phỏng trình duyệt. Ứng dụng không điều khiển photon, thiết bị quang, QKD transceiver hoặc mạng vật lý. Các thao tác BB84, KMS và QBER chỉ mô phỏng tại tầng giao diện để minh họa quy trình.

## 3. Mục tiêu của báo cáo

Mục tiêu của hệ thống demo là:

- Trình bày kiến trúc truyền thông bảo mật giữa Alice và Bob.
- Minh họa luồng tạo khóa QKD theo mô hình BB84.
- Minh họa đồng bộ khóa giữa hai Key Management System.
- Mã hóa dữ liệu bằng AES-GCM chuẩn Web Crypto.
- Xác thực authentication tag trước khi chấp nhận plaintext.
- Ghi lại sự kiện truyền và trạng thái phiên khóa.
- Hiển thị chỉ số QBER mô phỏng.

## 4. Kiến trúc hệ thống

Sơ đồ logic gồm các thành phần sau:

```mermaid
flowchart LR
    A[Alice] --> Q[Quantum Channel]
    Q --> B[Bob]
    A --> C[Classical Channel]
    B --> C
    SDN[SDN Orchestrator] --> A
    SDN --> B
    KMSA[Alice KMS] --> E[AES-GCM Encryptor]
    KMSB[Bob KMS] --> D[AES-GCM Decryptor]
    E --> C
    C --> D
```

### 4.1. Node Alice

Alice là đầu gửi dữ liệu. Thành phần gồm:

- QKD Module: mô phỏng phát photon và tạo chuỗi bit.
- Alice Key Management System: lưu khóa do phiên QKD tạo ra.
- AES-GCM Encryptor: mã hóa nội dung do người dùng nhập.
- Application interface: nhận dữ liệu đầu vào và hiển thị kết quả.

### 4.2. Node Bob

Bob là đầu nhận dữ liệu. Thành phần gồm:

- QKD Module: mô phỏng bộ dò photon và đối chiếu basis.
- Bob Key Management System: nhận phiên khóa đồng bộ với Alice.
- AES-GCM Decryptor: giải mã và xác thực ciphertext.
- Application output: hiển thị plaintext chỉ sau khi xác thực thành công.

### 4.3. Kênh lượng tử

Kênh lượng tử mô phỏng việc trao đổi trạng thái photon để sinh khóa. Trong hệ thống thực, kênh này có thể chứa fiber quang hoặc đường truyền free-space. QKD phát hiện can thiệp thông qua sai số bit và giao thức đối chiếu cơ sở.

### 4.4. Kênh cổ điển

Kênh cổ điển dùng để:

- Trao đổi thông tin sàng lọc basis.
- Đối chiếu thông tin dò.
- Thực hiện error correction và privacy amplification trong hệ thống thực.
- Truyền ciphertext AES-GCM, IV và dữ liệu ứng dụng.

### 4.5. SDN Orchestrator

SDN Orchestrator đại diện cho lớp điều phối mạng. Nó quản lý cấu hình dịch vụ, định tuyến và kết nối thành phần KMS/QKD trong kiến trúc ETSI. Trong demo, thành phần này được hiển thị trực quan và chưa điều khiển mạng vật lý.

### 4.6. Key Management System

KMS chịu trách nhiệm:

- Lưu khóa theo phiên.
- Cung cấp khóa cho ứng dụng và mã hóa.
- Đồng bộ trạng thái khóa Alice/Bob.
- Truy xuất khóa theo API trong kiến trúc chuẩn hóa.

Demo dùng Key ID rút gọn để minh họa việc hai bên đang sử dụng cùng một phiên khóa.

## 5. Quy trình vận hành

### 5.1. Tạo khóa QKD

Người dùng chọn nút “Tạo khóa QKD”. Hệ thống thực hiện:

1. Mô phỏng gửi chuỗi photon trên kênh lượng tử.
2. Tạo 32 byte dữ liệu ngẫu nhiên bằng `crypto.getRandomValues()`.
3. Import dữ liệu thành khóa AES-GCM 256-bit.
4. Mô phỏng đối chiếu cơ sở và tính giá trị QBER.
5. Hiển thị Key ID cho Alice.
6. Đồng bộ cùng Key ID cho Bob.

### 5.2. Mã hóa dữ liệu

Sau khi khóa được tạo, người dùng nhập nội dung cần truyền và chọn “Gửi dữ liệu mã hóa”. Hệ thống:

1. Mã hóa plaintext bằng AES-GCM.
2. Tạo Initialization Vector 12-byte ngẫu nhiên.
3. Tạo ciphertext kèm authentication tag.
4. Ghép IV và ciphertext thành một envelope.
5. Mã hóa envelope sang Base64 để hiển thị.
6. Giả lập truyền envelope qua kênh cổ điển.

Mã hóa sử dụng API thực của Web Crypto:

```javascript
crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    encoder.encode(plaintext)
)
```

AES-GCM là phương pháp xác thực cấp cao; nếu ciphertext hoặc tag bị thay đổi, thao tác giải mã sẽ thất bại.

### 5.3. Giải mã và xác thực

Bob nhận envelope, tách IV ra khỏi phần ciphertext, sau đó gọi:

```javascript
crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: receivedIv },
    aesKey,
    receivedCipher
)
```

Nếu tag xác thực hợp lệ, plaintext được hiển thị. Nếu dữ liệu bị thay đổi hoặc khóa không khớp, Bob từ chối plaintext và ghi nhận lỗi xác thực.

## 6. Các yêu cầu bảo mật

### 6.1. Tính bí mật

Khóa bí mật được tạo ngẫu nhiên; dữ liệu ứng dụng được mã hóa bằng AES-GCM. Plaintext không xuất hiện trên kênh cổ điển trong bộ mã hóa demo.

### 6.2. Tính toàn vẹn

AES-GCM tạo authentication tag. Tag cho phép Bob phát hiện dữ liệu đã bị sửa đổi.

### 6.3. Tính xác thực

Trong demo, xác thực thể hiện ở trạng thái KMS đồng bộ và authentication tag AES-GCM. Hệ thống thực cần bổ sung cơ chế xác thực endpoint, certificate hoặc pre-shared authentication key.

### 6.4. Quản lý khóa

Hệ thống thực cần quản lý vòng đời khóa: tạo, phân phối, lưu, thu hồi, xoay vòng và hủy khóa. Dự án hiện mô phỏng hai trạng thái chính: chưa có khóa và khóa đồng bộ.

## 7. Tiêu chuẩn liên quan

Nghiên cứu và triển khai thực tế có thể tham chiếu các tài liệu ETSI liên quan đến:

- ETSI GS QKD 014: REST-based Key Delivery API.
- ETSI GS QKD 015: SDN control interface.
- ETSI GS QKD 020: REST-based interoperable Key Management System API.

Các chuẩn này hỗ trợ giao diện API, điều phối mạng và quản lý khóa liên tác. Dự án minh họa chủ đề bằng nhãn “ETSI GS QKD 020” trong SDN Orchestrator.

## 8. Giao diện người dùng

Giao diện gồm:

- Thanh trạng thái hệ thống.
- Khung sơ đồ mạng Alice-Bob.
- Kênh lượng tử và kênh cổ điển.
- SDN Orchestrator.
- Bảng điều khiển phiên truyền.
- Chỉ số khóa, QBER và trạng thái xác thực.
- Audit log.
- Khung ciphertext và plaintext.

Giao diện được thiết kế responsive. Khi màn hình nhỏ, các khu vực chuyển sang bố cục dọc hoặc cho phép cuộn ngang sơ đồ để giữ khả năng xem cấu trúc.

## 9. Luồng xử lý phần mềm

```mermaid
sequenceDiagram
    participant U as Người dùng
    participant A as Alice
    participant Q as Quantum channel
    participant K as KMS Alice/Bob
    participant B as Bob

    U->>A: Yêu cầu tạo khóa
    A->>Q: Mô phỏng chuỗi photon
    Q-->>K: Dữ liệu basis và QBER mô phỏng
    K-->>A: Khóa AES 256-bit
    K-->>B: Key ID đồng bộ
    U->>A: Nhập plaintext
    A->>A: Mã hóa AES-GCM
    A->>B: Truyền IV + ciphertext
    B->>B: Giải mã và kiểm tra tag
    B-->>U: Hiển thị plaintext hoặc từ chối
```

## 10. Hướng dẫn vận hành

1. Mở địa chỉ công khai.
2. Nhấn **Tạo khóa QKD**.
3. Chờ KMS Alice/Bob đồng bộ Key ID.
4. Nhập hoặc giữ nguyên nội dung trong ô dữ liệu.
5. Nhấn **Gửi dữ liệu mã hóa**.
6. Quan sát ciphertext ở khung Alice gửi.
7. Quan sát plaintext ở khung Bob nhận.
8. Kiểm tra log để theo dõi từng giai đoạn.

Có thể mở trên máy cục bộ bằng cách mở `index.html` hoặc chạy một HTTP server tại thư mục dự án.

## 11. Kiểm thử đã thực hiện

Kết quả kiểm thử:

- Trang tải thành công trên GitHub Pages.
- HTML, CSS và JavaScript không có lỗi diagnostics.
- Tạo khóa thành công.
- QBER hiển thị giá trị mô phỏng hợp lệ.
- Key ID đồng bộ giữa Alice và Bob.
- AES-GCM tạo ciphertext.
- Bob giải mã và hiển thị đúng plaintext.
- Authentication status chuyển sang “Xác thực”.
- Audit log ghi đủ các bước tạo khóa, mã hóa và giải mã.

## 12. Hạn chế

Dự án là công cụ demo, không phải triển khai QKD đầu cuối. Các hạn chế gồm:

- Không tạo photon hoặc trạng thái lượng tử thật.
- Không có thiết bị đo, optical attenuator hoặc single-photon detector vật lý.
- Không thực hiện basis reconciliation trên nền tảng mạng lượng tử.
- Không thực hiện error correction hoặc privacy amplification bằng thuật toán mật mã thực.
- Không kết nối phần cứng QKD hoặc API ETSI thật.
- Không mô phỏng attacker, replay attack hoặc eavesdropper chi tiết.
- Key được tạo bằng bộ sinh số ngẫu nhiên của trình duyệt thay vì từ thiết bị QKD.
- Không bao gồm cơ chế xác thực người dùng/network endpoint đầy đủ.

## 13. Hướng phát triển

### 13.1. Giai đoạn kỹ thuật

- Tích hợp mô phỏng BB84 có basis bits, sifted keys và tham số nhiễu.
- Thêm nút cài đặt độ dài khóa và tần suất truyền.
- Hiển thị trực tiếp từng photon và basis.
- Thêm mô phỏng Eve/eavesdropper và hiệu ứng nâng QBER.
- Triển khai hủy khóa, renew key và key rotation.
- Thêm API giả lập theo ETSI GS QKD 014/020.

### 13.2. Giai đoạn ứng dụng

- Cho phép nhiều phiên Alice-Bob.
- Lưu audit log xuống file.
- Thêm chế độ kiểm tra lỗi AES-GCM.
- Bổ sung vai trò quản trị viên và nhật ký truy cập.
- Hiển thị số liệu theo thời gian thực.
- Bổ sung test tự động cho tạo khóa, mã hóa và giải mã.

### 13.3. Giai đoạn hệ thống thực

- Kết nối thiết bị QKD thật qua vendor SDK hoặc ETSI REST API.
- Tích hợp HSM hoặc module bảo mật phần cứng.
- Thêm mutual TLS cho kênh điều khiển và quản lý khóa.
- Tích hợp KMS sản xuất với RBAC, audit và key lifecycle.
- Xây dựng SDN controller thực để điều phối tài nguyên mạng.
- Đánh giá theo yêu cầu vận hành, an toàn và tuân thủ tiêu chuẩn.

## 14. Tính năng bảo mật nâng cao

Phiên bản demo đã bổ sung các cơ chế sau:

- HMAC-SHA-256 session binding để xác thực dữ liệu, Key ID, sequence và timestamp.
- AES-GCM với Additional Authenticated Data (AAD) nhằm liên kết ciphertext với phiên Alice-Bob.
- Sequence number và replay window để phát hiện việc gửi lại bản tin cũ.
- Kiểm tra timestamp để từ chối ciphertext quá hạn.
- Kịch bản tamper ciphertext để mô phỏng mất toàn vẹn.
- Kịch bản Eve đánh chặn để hủy khóa khi QBER vượt ngưỡng.
- Kịch bản Eve nghe thụ động để cảnh báo tình trạng nhiễu tăng.
- Key lifecycle với trạng thái Active, Expired và Revoked.
- Rotate key để tạo phiên khóa mới và revoke key để vô hiệu hóa phiên hiện tại.
- Bộ kiểm thử tự động cho happy path, tamper và replay.

Các cơ chế này là mô phỏng trình duyệt để minh họa kiến trúc. Hệ thống thực cần HSM/KMS, chứng thư endpoint, mutual TLS, anti-replay cửa sổ lõm và thiết bị QKD kết nối phần cứng.

## 15. Kết luận

Hệ thống Hybrid QKD-AES trong dự án là một bản demo trình duyệt minh họa kiến trúc truyền thông bảo mật kết hợp QKD và mã hóa AES-GCM. Quy trình trình bày bao gồm tạo khóa mô phỏng, đồng bộ KMS, truyền ciphertext qua kênh cổ điển, giải mã và xác thực tại Bob.

AES-GCM trong ứng dụng là mã hóa thật thông qua Web Crypto API. Tuy nhiên, phần phân phối khóa và đường truyền lượng tử chỉ mô phỏng giao diện, chưa đại diện cho thiết bị hoặc mạng QKD vật lý.

Về vai trò học tập, ứng dụng cho phép quan sát được toàn bộ câu chuyện end-to-end: từ sinh khóa lượng tử mô phỏng, qua quản lý khóa và điều phối mạng, đến bảo vệ dữ liệu ứng dụng bằng mã hóa hiện đại.
