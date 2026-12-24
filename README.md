# NT532 IoT Exam Studio

Hệ thống web **Tạo Đề Kiểm Tra & Đánh Giá Kiến Thức Môn Công nghệ IoT Nâng cao (NT532 — UIT)** tích hợp **Google Gemini API**.

Ứng dụng hỗ trợ cả **Chế độ Sinh viên** (tự ôn tập, bấm giờ, tự lưu nháp, xem % làm chủ kiến thức) và **Chế độ Giảng viên** (xem trước đáp án/barem từng ý, xuất đề đa định dạng).

---

## Tính năng chính

- **Kho tài liệu mặc định & mở rộng:** Tự động trích xuất 11 bài giảng PDF từ thư mục `LyThuyet/` (gồm cả `Week6_Performance_Metrics_IoT_part02.pdf`) và hỗ trợ tải thêm file `.pdf`, `.docx`, `.md`, `.txt`.
- **Tích hợp Google Gemini & Chế độ Demo/Offline:** Hỗ trợ chọn model (`gemini-2.5-flash`, `gemini-2.5-pro`, `gemini-2.0-flash`) qua backend proxy bảo mật; tích hợp sẵn ngân hàng câu hỏi NT532 (33 câu trắc nghiệm + 11 câu tự luận) dùng ngay khi chưa có API Key.
- **Tạo đề linh hoạt:** Chọn preset (*Thường xuyên / Giữa kỳ / Cuối kỳ / Ôn tập trọng tâm*), số câu TN/TL, thời gian, độ khó, thang điểm 10 tùy chỉnh tỉ lệ điểm TN/TL, trộn câu hỏi & đáp án A/B/C/D.
- **Chấm điểm minh bạch:** Giải thích chi tiết cả 4 đáp án A/B/C/D; chấm tự luận theo nguyên tắc **"có ý nào có điểm ý đó"** dựa trên barem từng ý kèm đáp án mẫu.
- **Đánh giá % kiến thức toàn bộ nguồn (Knowledge Matrix):** Tách rõ **% Độ phủ tài liệu đã ôn** và **% Mức độ làm chủ kiến thức** trên toàn bộ kho bài giảng; tự động gợi ý ôn lại các chuyên đề `< 60%`.
- **Xuất đề chuẩn học thuật:** Hiển thị công thức toán với **KaTeX**; hỗ trợ xuất **PDF chuẩn in ấn**, **Word (`.doc`)** và **Markdown (`.md`)** (bản đề thi hoặc bản kèm đáp án & barem).

---

## Cấu trúc thư mục

```text
web-app/
├── .github/
│   └── workflows/
│       └── ci.yml              # CI: kiểm tra TypeScript & build Vite
├── data/
│   └── .gitkeep                # Lưu cache trích xuất PDF, draft, lịch sử làm bài (*.json được gitignore)
├── server/                     # Backend Express + Node.js proxy
│   ├── index.mjs               # Điểm khởi chạy & REST API routes
│   ├── config.mjs              # Biến môi trường, danh sách model, mapping 11 chương NT532
│   ├── pdfExtractor.mjs        # Trích xuất PDF/DOCX/MD/TXT & cache tài liệu mặc định
│   ├── geminiService.mjs       # Gọi Google Gemini API (sinh đề & chấm tự luận theo barem)
│   ├── demoBank.mjs            # Ngân hàng câu hỏi mẫu NT532 & chấm barem từ khóa Offline
│   ├── examUtils.mjs           # Chuẩn hóa thang điểm 10, trộn câu/đáp án, chấm TN
│   └── storage.mjs             # Đọc/ghi JSON & tính toán Knowledge Matrix
├── src/                        # Frontend React + Vite + TypeScript + Tailwind CSS
│   ├── main.tsx                # Khởi chạy React & nạp KaTeX CSS
│   ├── index.css               # Theme Navy/Royal Blue & hiệu ứng hover tinh gọn
│   ├── types.ts                # Định nghĩa TypeScript interfaces dùng chung
│   ├── App.tsx                 # Shell ứng dụng & điều phối quy trình 4 bước
│   ├── api/
│   │   └── client.ts           # HTTP client gọi backend API
│   ├── utils/
│   │   ├── mathText.tsx        # Render LaTeX ($...$, $$...$$) an toàn với KaTeX
│   │   └── exporters.ts        # Xuất PDF (in ấn), Word (.doc), Markdown (.md)
│   └── components/
│       ├── HeaderHero.tsx      # Thanh tiêu đề & công tắc Sinh viên / Giảng viên
│       ├── StepBar.tsx         # Thanh quy trình 4 bước
│       ├── ApiSettingsModal.tsx# Cấu hình API Key, Model Gemini & Chế độ Demo
│       ├── Step1Sources.tsx    # Kho tài liệu & khu vực upload
│       ├── Step2Config.tsx     # Cấu hình đề kiểm tra
│       ├── Step3Exam.tsx       # Làm bài tính giờ / Xem trước đề & xuất file
│       ├── Step4Results.tsx    # Kết quả chấm điểm & giải thích chi tiết
│       └── KnowledgeDashboard.tsx # Ma trận % kiến thức & gợi ý ôn phần yếu
├── .env.example                # Mẫu biến môi trường (an toàn để commit)
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Hướng dẫn cài đặt & chạy cục bộ

> **Yêu cầu:** Node.js `>= 20` (đã thử nghiệm với Node 24).

1. **Cài đặt dependencies:**
   ```bash
   npm install
   ```

2. **Tạo file môi trường `.env` từ file mẫu:**
   ```bash
   cp .env.example .env
   ```
   Sau đó mở `.env` và điền khóa của bạn (có thể để trống nếu muốn chạy chế độ Demo hoặc nhập trực tiếp trên giao diện):
   ```env
   PORT=3001
   GEMINI_API_KEY=your_gemini_api_key_here
   LYTHUYET_DIR=../../LyThuyet
   ```

3. **Chạy chế độ phát triển (Frontend + Backend song song):**
   ```bash
   npm run dev
   ```
   - Giao diện (Vite): `http://localhost:5173`
   - Backend API (Express): `http://localhost:3001`

4. **Kiểm tra & build bản production:**
   ```bash
   npm run typecheck
   npm run build
   npm start
   ```

---

## Bảo mật

- File `.env` và các dữ liệu cục bộ (`data/*.json`, `node_modules/`, `dist/`) **đã được thêm vào `.gitignore`**.
- **Không bao giờ** commit `GEMINI_API_KEY` thật lên GitHub. Nếu API Key cá nhân được nhập trên giao diện web, khóa chỉ được lưu cục bộ trong `localStorage` của trình duyệt và gửi qua header tới proxy cục bộ.

---

## Deploy lên Vercel

Dự án đã được cấu hình sẵn để chạy trên cả **Local** và **Vercel Serverless** (kèm `vercel.json`, `api/index.mjs`, và dữ liệu 11 slide NT532 đã trích xuất sẵn tại `server/builtin-nt532-data.json`).

1. Import repo `NguyenTris/Soan_De_Tu_Dong` vào Vercel.
2. Trong **Project Settings → Environment Variables**, thêm `GEMINI_API_KEY` (tùy chọn — nếu chưa đặt, người dùng vẫn có thể nhập key cá nhân trên giao diện hoặc dùng chế độ Demo/Offline).
3. Lịch sử làm bài, bản nháp và tài liệu người dùng tải thêm được lưu an toàn trong `localStorage` của trình duyệt (có nút **Xuất/Nhập sao lưu JSON**).

---

## Trạng thái phiên bản v1.0

- [x] Đóng gói & trích xuất sẵn 11 bài giảng PDF môn NT532 (`server/builtin-nt532-data.json`)
- [x] UI kéo-thả upload & xem trước toàn văn tài liệu (`Step1Sources`)
- [x] Kết nối form tạo đề với `POST /api/exams/generate` (`Step2Config`)
- [x] Đồng hồ đếm ngược, tự lưu nháp & chế độ Giảng viên (`Step3Exam`)
- [x] Giải thích chi tiết A/B/C/D, chấm tự luận theo từng ý, Ma trận % kiến thức & sao lưu JSON (`Step4Results`, `KnowledgeDashboard`)
- [x] Hỗ trợ deploy Vercel Serverless (`vercel.json`, `api/index.mjs`)
