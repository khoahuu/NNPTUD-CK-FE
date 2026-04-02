# Website bán sách (Community)

Dự án gốc trên Figma: [Website bán sách](https://www.figma.com/design/X2pQcgtVUXwol8vehTzV2v/Website-b%C3%A1n-s%C3%A1ch--Community-)

## Cài đặt

```bash
npm i
```

## Cấu hình môi trường

Tạo file `.env` ở thư mục gốc dựa theo `.env.example`:

```bash
cp .env.example .env
```

Sau đó điền các giá trị vào `.env`:

```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
```

### Lấy Google Client ID

1. Vào [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo project mới hoặc chọn project có sẵn
3. Vào **APIs & Services > Credentials**
4. Tạo **OAuth 2.0 Client ID** (loại Web application)
5. Thêm `http://localhost:5173` vào **Authorized JavaScript origins**
6. Copy Client ID và dán vào `VITE_GOOGLE_CLIENT_ID`

## Chạy dự án

```bash
npm run dev
```
