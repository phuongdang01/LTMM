# Hybrid QKD-AES System Demo

Ứng dụng web mô phỏng hệ thống truyền thông Hybrid QKD-AES:

- Tạo khóa ngẫu nhiên 256-bit đại diện cho output sau Privacy Amplification.
- Đồng bộ khóa mô phỏng KMS Alice/Bob theo ETSI GS QKD 020.
- Mã hóa nội dung bằng AES-GCM và authentication tag.
- Giải mã tại Bob và xác thực tính toàn vẹn.
- Hiển thị QBER, tiến trình kênh và audit log.

## Chạy ứng dụng

Mở `index.html` trực tiếp trong trình duyệt, hoặc chạy server tĩnh:

```powershell
npx serve .
```

Sau đó mở địa chỉ được terminal hiển thị.
