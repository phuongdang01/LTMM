# BÁO CÁO HỆ THỐNG TRUYỀN THÔNG HYBRID QKD-AES

## 1. Thông tin dự án

- Tên hệ thống: Hybrid QKD-AES Secure Communication System
- Mục tiêu: Mô phỏng quy trình tạo khóa lượng tử, đồng bộ khóa, mã hóa AES-GCM, xác thực tin nhắn, quản lý vòng đời khóa và phát hiện tấn công tại người nhận.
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
- Đánh giá toàn vẹn bằng AES-GCM/AAD và HMAC-SHA-256.
- Chống replay bằng sequence number và chống ciphertext quá hạn bằng timestamp.
- Mô phỏng Eve nghe thụ động, Eve đánh chặn, key rotation và key revoke.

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

Người dùng chọn một kịch bản kênh lượng tử rồi nhấn “Tạo khóa QKD”. Hệ thống hỗ trợ ba trạng thái:

- **Không nghe lén:** QBER mô phỏng khoảng 1-3%.
- **Eve nghe thụ động:** QBER mô phỏng khoảng 3-5%, hệ thống phát cảnh báo nhưng vẫn có thể tiếp tục khảo sát.
- **Eve đánh chặn:** QBER mô phỏng khoảng 7-10.5%, vượt ngưỡng an toàn nên hủy tạo khóa.

Quá trình tạo khóa bao gồm:

1. Mô phỏng phát basis ngẫu nhiên và truyền photon trên kênh lượng tử.
2. Tạo 32 byte dữ liệu ngẫu nhiên bằng `crypto.getRandomValues()`.
3. Import dữ liệu thành khóa AES-GCM 256-bit.
4. Tạo khóa HMAC-SHA-256 từ cùng phiên khóa để xác thực cấu trúc phiên truyền.
5. Tính và hiển thị QBER mô phỏng.
6. Nếu Eve đánh chặn, chuyển KMS sang trạng thái `Revoked` và yêu cầu tạo phiên mới.
7. Nếu an toàn, hiển thị Key ID cho Alice và Bob đồng bộ cùng Key ID.

### 5.2. Mã hóa dữ liệu

Sau khi khóa được tạo, người dùng nhập nội dung cần truyền và chọn “Gửi mã hóa”. Hệ thống thực hiện:

1. Tăng sequence number của phiên truyền.
2. Tạo timestamp cho lần truyền.
3. Tạo Initialization Vector 12-byte ngẫu nhiên.
4. Tạo chuỗi AAD liên kết phiên `HQC1`, hai đầu, Key ID, sequence và timestamp.
5. Mã hóa plaintext bằng AES-GCM kèm AAD và authentication tag 128-bit.
6. Tạo HMAC-SHA-256 xác thực Key ID, sequence, timestamp, IV và ciphertext.
7. Ghép dữ liệu thành envelope JSON.
8. Mã hóa các trường nhị phân sang Base64 để hiển thị và mô phỏng truyền qua kênh cổ điển.

Ví dụ cấu trúc envelope:

```json
{
  "version": "HQC1",
  "keyId": "4C:58:AD:91",
  "sequence": 1,
  "timestamp": 1796894000000,
  "iv": "Base64-Initialization-Vector",
  "cipher": "Base64-Ciphertext-And-Tag",
  "mac": "Base64-HMAC-SHA256"
}
```

Cấu trúc này liên kết dữ liệu truyền với phiên khóa cụ thể và số thứ tự bản tin. Việc thay đổi bất kỳ trường nào làm HMAC hoặc AAD không còn khớp.

### 5.3. Giải mã và xác thực

Bob kiểm tra envelope theo trình tự sau:

1. Kiểm tra envelope có replay hay không bằng sequence number đã xử lý.
2. Kiểm tra timestamp để loại bản tin quá hạn hoặc sai thời gian.
3. Kiểm tra Key ID có khớp với phiên khóa hiện tại không.
4. Tái tạo HMAC-SHA-256 và so sánh với MAC nhận được.
5. Tách IV và ciphertext rồi chạy AES-GCM với cùng AAD.
6. Chỉ hiển thị plaintext khi HMAC và GCM tag đều hợp lệ.

Kịch bản **Giả lập mất toàn vẹn ciphertext** thay đổi một byte của ciphertext. Bob phát hiện HMAC không khớp và GCM không giải mã được. Kịch bản **Giả lập replay message** gửi lại envelope đã xử lý. Bob phát hiện sequence đã xuất hiện trong phiên và từ chối.

## 6. Các yêu cầu bảo mật

### 6.1. Tính bí mật

Khóa bí mật được tạo ngẫu nhiên; dữ liệu ứng dụng được mã hóa bằng AES-GCM. Plaintext không xuất hiện trên kênh cổ điển trong bộ mã hóa demo.

### 6.2. Tính toàn vẹn

AES-GCM tạo authentication tag 128-bit. Hệ thống còn dùng HMAC-SHA-256 để xác thực metadata: Key ID, sequence, timestamp, IV và ciphertext. Khi một byte thay đổi, ít nhất một lớp xác thực sẽ thất bại.

### 6.3. Tính xác thực

Session binding đảm bảo Alice/Bob đang tham chiếu cùng Key ID và sequence. KMS đồng bộ trạng thái khóa còn góp phần xác nhận phiên truyền ở mức mô phỏng.

Đây là giả lập trong trình duyệt, chưa thay thế mutual authentication thật. Triển khai thực cần mutual TLS, certificate, signed identity hoặc cơ chế pre-shared authentication key.

### 6.4. Chống replay

Bob duy trì tập hợp sequence đã xử lý cho từng phiên khóa. Một envelope chỉ được chấp nhận nếu sequence mới hoặc chưa xuất hiện. Timestamp giúp loại bản tin stale sau cửa sổ truyền 5 phút của demo.

### 6.5. Quản lý vòng đời khóa

KMS mô phỏng hỗ trợ trạng thái:

- `None`: chưa tạo phiên khóa.
- `Active`: khóa đang sử dụng và còn thời gian sống.
- `Expired`: khóa hết thời gian 5 phút hoặc hết TTL.
- `Revoked`: khóa bị thu hồi thủ công hoặc do phát hiện Eve đánh chặn.

Nút **Rotate key** tạo phiên khóa mới. Nút **Revoke key** vô hiệu hóa khóa hiện tại và ngừng nút gửi mã hóa cho đến khi rotate hoặc tạo lại khóa.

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
- Chọn kịch bản QKD/QBER và mô phỏng Eve.
- Nút tạo khóa, gửi mã hóa, rotate key và revoke key.
- Công tắc mô phỏng tamper và replay.
- Chỉ số Key state, lifetime, sequence và integrity.
- Chỉ số khóa, QBER và trạng thái xác thực.
- Audit log.
- Khung ciphertext và plaintext.
- Nút chạy bộ kiểm thử hệ thống.

Giao diện được thiết kế responsive. Desktop dùng bố cục mạng ngang với thanh điều khiển bên phải; màn hình nhỏ chuyển sang bố cục dọc hoặc cuộn ngang sơ đồ để giữ cấu trúc Alice-Kênh-Bob.

Bản giao diện điều khiển đã được nén theo grid cố định và cho phần điều khiển cuộn trong panel, nhằm tránh chồng lấn lên phần Metrics hoặc Audit log ở màn hình 1280×800.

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
2. Chọn kịch bản kênh lượng tử.
3. Nhấn **Tạo khóa QKD**.
4. Chờ KMS Alice/Bob đồng bộ Key ID và xem QBER.
5. Nhập hoặc giữ nguyên nội dung trong ô dữ liệu.
6. Nhấn **Gửi mã hóa** để quan sát ciphertext và plaintext.
7. Bật **Giả lập mất toàn vẹn ciphertext** để kiểm tra tamper detection.
8. Bật **Giả lập replay message** để kiểm tra sequence chống replay.
9. Dùng **Rotate key** để đổi Key ID và vòng đời khóa.
10. Dùng **Revoke key** để vô hiệu hóa khóa hiện tại.
11. Nhấn **Chạy kiểm thử hệ thống** để chạy liên tiếp happy path, tamper và replay.

Có thể mở trên máy cục bộ bằng cách mở `index.html` hoặc chạy một HTTP server tại thư mục dự án.

## 11. Kiểm thử đã thực hiện

### 11.1. Kiểm thử truyền thống

- Trang tải thành công trên GitHub Pages.
- HTML, CSS và JavaScript không có lỗi diagnostics.
- Tạo khóa thành công ở kịch bản bình thường.
- QBER hiển thị giá trị mô phỏng hợp lệ.
- Key ID đồng bộ giữa Alice và Bob.
- AES-GCM tạo ciphertext và authentication tag.
- Bob giải mã và hiển thị đúng plaintext.
- HMAC xác thực metadata và khóa phiên.
- Audit log ghi đủ các bước tạo khóa, mã hóa và giải mã.

### 11.2. Kiểm thử an ninh

- Tamper ciphertext làm HMAC/AES-GCM từ chối bản tin.
- Replay envelope làm Bob phát hiện sequence đã xử lý.
- Eve đánh chặn làm QBER cao, hiển thị cảnh báo và hủy khóa.
- Eve thụ động hiển thị cảnh báo nhiễu tăng.
- Revoke làm trạng thái khóa chuyển `Revoked` và chặn gửi dữ liệu.
- Rotate tạo Key ID mới và làm khóa trở lại `Active`.
- Bộ kiểm thử chạy tuần tự happy path, tamper và replay.

### 11.3. Kiểm thử giao diện

- Kiểm tra desktop viewport 1280×800.
- Xác nhận control panel không tràn hoặc chồng lên metrics/audit log.
- Kiểm tra nút, checkbox, dropdown và metric strip hiển thị trong khung panel.

## 12. Hạn chế

Dự án là công cụ demo, không phải triển khai QKD đầu cuối. Các hạn chế gồm:

- Không tạo photon hoặc trạng thái lượng tử thật.
- Không có thiết bị đo, optical attenuator hoặc single-photon detector vật lý.
- Không thực hiện basis reconciliation trên nền tảng mạng lượng tử.
- Không thực hiện error correction hoặc privacy amplification bằng thuật toán mật mã thực.
- Không kết nối phần cứng QKD hoặc API ETSI thật.
- Kịch bản Eve, replay, tamper, QBER và lifecycle là mô phỏng trong trình duyệt, không phải telemetry thiết bị thật.
- Key được tạo bằng bộ sinh số ngẫu nhiên của trình duyệt thay vì từ thiết bị QKD.
- HMAC chia sẻ cùng khóa AES trong demo; hệ thống thật có thể dùng key hierarchy riêng.
- Không bao gồm cơ chế xác thực người dùng/network endpoint đầy đủ.
- Lifetime 5 phút và replay window hiện dùng giá trị demo, chưa cấu hình theo chính sách sản xuất.

## 13. Hướng phát triển

### 13.1. Giai đoạn kỹ thuật

- Cài đặt số qubit, basis, sifted key, error correction và privacy amplification chi tiết.
- Cho phép cấu hình ngưỡng QBER và lifetime khóa.
- Hiển thị trực tiếp từng photon, basis và kết quả đo.
- Thêm eavesdropper detector dựa trên phân phối QBER theo thời gian.
- Bổ sung renew key, grace period và bản ghi lịch sử key lifecycle.
- Thêm API giả lập theo ETSI GS QKD 014/020.

### 13.2. Giai đoạn ứng dụng

- Cho phép nhiều phiên Alice-Bob.
- Lưu audit log xuống file hoặc backend có truy vết.
- Mở rộng chế độ kiểm tra lỗi HMAC, GCM, stale message và replay.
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
