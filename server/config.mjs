import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env') });

export const PORT = Number(process.env.PORT || 3001);
export const LYTHUYET_DIR = path.resolve(
  ROOT_DIR,
  process.env.LYTHUYET_DIR || '../../LyThuyet'
);
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const DIST_DIR = path.join(ROOT_DIR, 'dist');
export const SERVER_GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();

export const DEFAULT_MODEL = 'gemini-2.5-flash';

export const AVAILABLE_MODELS = [
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash',
    description: 'Mới nhất & nhanh nhất — Khuyên dùng cho tạo đề và chấm bài',
  },
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    description: 'Nhanh & cân bằng — Dự phòng ổn định',
  },
  {
    id: 'gemini-2.5-pro',
    label: 'Gemini 2.5 Pro',
    description: 'Suy luận sâu — Phù hợp đề cuối kỳ & chấm tự luận nâng cao',
  },
];

export const BUILTIN_CHAPTER_MAP = {
  'NT532-L1 Introduction to IoT.pdf': {
    sourceId: 'nt532-ch01',
    order: 1,
    chapterLabel: 'Chương 1',
    chapterTitle: 'Chương 1: Tổng quan IoT & Thách thức',
    topicTag: 'Tổng quan IoT',
    fallbackSummary:
      'Định nghĩa IoT (Things + Internet + Semantic), lịch sử phát triển và tiến hóa kiến trúc IoT (IoT 1.0–3.0). Các đặc trưng cốt lõi, thành phần hệ thống IoT và 6 thách thức lớn: Quy mô (Scale), Tính không đồng nhất (Heterogeneity), Quyền riêng tư (Privacy), Quyền sở hữu dữ liệu (Data Ownership), An ninh mạng (Security) và Khả năng tương tác (Interoperability).',
  },
  'Week1_Slides_IoTs_DangHV_Sep8.pdf': {
    sourceId: 'nt532-ch02',
    order: 2,
    chapterLabel: 'Chương 2',
    chapterTitle: 'Chương 2: Modern IoT Stack & Digital Twin',
    topicTag: 'Digital Twin',
    fallbackSummary:
      'Modern IoT Stack và kiến trúc Digital Twin (Bản sao số). Phân biệt Simulation (mô phỏng offline), Digital Shadow (đồng bộ 1 chiều từ vật lý sang số) và Digital Twin (đồng bộ 2 chiều, điều khiển vòng kín). 3 cấp độ Cognitive Digital Twin: Level 1 (Connected Twin), Level 2 (Intelligent Edge), Level 3 (Cognitive System tích hợp LLM). Chuẩn mô hình hóa dữ liệu: AAS (Industry 4.0), DTDL (Microsoft/Azure), NGSI-LD (Smart Cities). Đặc trưng cốt lõi: Network Connectivity, Synchronization, Fidelity, Twinning Rate, Persistency, Composability, Contextualization.',
  },
  'NT532-L2 IoT Hardwares.pdf': {
    sourceId: 'nt532-ch03',
    order: 3,
    chapterLabel: 'Chương 3',
    chapterTitle: 'Chương 3: Phần cứng IoT, Cảm biến & Chấp hành',
    topicTag: 'Phần cứng IoT',
    fallbackSummary:
      'Phân lớp thiết bị phần cứng (Class 0: <<10KB RAM, <<100KB Flash; Class 1: ~10KB RAM, ~100KB Flash; Class 2). Các nền tảng phần cứng: WSN Motes (TelosB với MSP430/TinyOS, MicaZ), vi điều khiển (Arduino Uno ATmega328, ESP32), máy tính nhúng SBC (Raspberry Pi, Orange Pi, BeagleBone Black, Rock Pi), và Edge AI Accelerators (NVIDIA Jetson Nano GPU Maxwell 128-core, Google Coral Edge TPU). Cảm biến (gia tốc, con quay hồi chuyển, từ kế, nhiệt độ, áp suất, hình ảnh, mưa, tiệm cận, Hall-effect) và cơ cấu chấp hành (LED/LCD, động cơ, relay, buzzer, bộ gia nhiệt).',
  },
  'Week3_Slides_DangHV.pdf': {
    sourceId: 'nt532-ch04',
    order: 4,
    chapterLabel: 'Chương 4',
    chapterTitle: 'Chương 4: Nền tảng Mã nguồn mở, TinyML & Edge AI',
    topicTag: 'TinyML & Edge AI',
    fallbackSummary:
      'Hệ sinh thái mã nguồn mở IoT: RISC-V (BL602, GD32V, CH32V), ESP32-S3 (Edge AI), ESP32-C3 (RISC-V), ESP32-C6 (Wi-Fi 6 & Thread). IoT OS (FreeRTOS, Zephyr RTOS, Contiki-NG, RIOT OS, TinyOS) và Middleware (ThingsBoard, Mainflux, Node-RED, EdgeX Foundry, OpenWrt). Động lực đưa AI xuống biên: giảm độ trễ, tiết kiệm băng thông, tăng sẵn sàng offline, bảo vệ riêng tư, tiết kiệm năng lượng phát sóng. Quy trình TinyML End-to-End: thu thập dữ liệu -> tiền xử lý -> huấn luyện -> tối ưu hóa (Quantization float32 sang int8 giảm ~4x bộ nhớ, Pruning) -> triển khai TFLite Micro (không cấp phát động) -> OTA A/B rollback. Case study MCUNet (TinyNAS + TinyEngine) chạy ImageNet >70% Top-1 trên STM32, và Edge LLMs với TinyChatEngine (AWQ/SmoothQuant).',
  },
  'NT532-L3a IoT Wireless Technologies.pdf': {
    sourceId: 'nt532-ch05',
    order: 5,
    chapterLabel: 'Chương 5',
    chapterTitle: 'Chương 5: Công nghệ Kết nối Không dây (Wi-Fi, BLE, LPWAN)',
    topicTag: 'Không dây IoT',
    fallbackSummary:
      'WLAN: IEEE 802.11 (Wi-Fi) băng thông cao, tiêu thụ năng lượng lớn, CSMA/CA; Wi-Fi HaLow (802.11ah Sub-1GHz) tầm phủ ~1km. WPAN: IEEE 802.15.4, Bluetooth/BLE mô hình Peripheral–Central (Advertise/Scan), pin nhiều năm. LPWAN: LoRaWAN, NB-IoT, Sigfox — tầm xa nhiều km, năng lượng cực thấp (pin ~10 năm), tốc độ dữ liệu thấp (vài chục kbps). Đánh đổi tam giác năng lượng – tầm phủ – băng thông.',
  },
  'NT532-L3b Zigbee.pdf': {
    sourceId: 'nt532-ch06',
    order: 6,
    chapterLabel: 'Chương 6',
    chapterTitle: 'Chương 6: Giao thức ZigBee, Bảo mật & Cấp phát Địa chỉ',
    topicTag: 'ZigBee',
    fallbackSummary:
      'Kiến trúc phân tầng ZigBee: IEEE 802.15.4 (PHY/MAC) kết hợp ZigBee Alliance (NWK/APL). Tốc độ tối đa 250 kbps ở băng tần 2.4 GHz, hỗ trợ Star/Tree/Mesh. Vai trò thiết bị: Coordinator, Router, End Device. Bảo mật 3 tầng (Link Key, Network Key, Master Key; AES-128). Cơ chế cấp phát địa chỉ 16-bit: Distributed Address Assignment dùng hàm $S(d)$ (Cskip) dựa trên Cm, Rm, Lm và Stochastic Address Assignment (ngẫu nhiên có xử lý xung đột).',
  },
  'Week4-Slides-DangHV-v2.pdf': {
    sourceId: 'nt532-ch07',
    order: 7,
    chapterLabel: 'Chương 7',
    chapterTitle: 'Chương 7: Mạng Lưới Thread & Chuẩn Matter',
    topicTag: 'Thread & Matter',
    fallbackSummary:
      'Giải quyết vấn đề phân mảnh ("Tower of Babel") trong Smart Home bằng mô hình Local-First & IP-Native. Thread: mạng lưới IPv6/6LoWPAN trên 802.15.4, tự phục hồi (self-healing), không có single point of failure; vai trò gồm Leader, Router, End Device (MED/SED), Border Router. Matter: tầng ứng dụng thống nhất chạy trên IPv6 (Wi-Fi, Ethernet, Thread), commissioning qua BLE, bảo mật chứng chỉ DAC/PAA và hỗ trợ Multi-Admin (chia sẻ thiết bị giữa Google Home, Apple Home, Amazon Alexa).',
  },
  'Week5_Messaging Protocols in IoT-Oct06.pdf': {
    sourceId: 'nt532-ch08',
    order: 8,
    chapterLabel: 'Chương 8',
    chapterTitle: 'Chương 8: Giao thức Truyền Thông điệp (MQTT, CoAP, AMQP, DDS, Kafka)',
    topicTag: 'Messaging Protocols',
    fallbackSummary:
      'Hai mô hình tương tác: Request/Response (HTTP, CoAP) và Pub/Sub (MQTT, AMQP, DDS). MQTT chạy TCP (1883/8883/443), header tối thiểu 2 byte; Topic phân cấp với wildcards `+` và `#`; QoS 0 (1 gói), QoS 1 (2 gói, at least once, có thể trùng -> cần idempotent consumer trên AWS IoT Core), QoS 2 (4 gói, exactly once); Retained message; LWT (báo offline sau 1.5×keep-alive); MQTT 5.0 (Session/Message Expiry, Reason Codes, Shared Subscriptions `$share/...`, Topic Alias) và Sparkplug B (Unified Namespace cho IIoT). CoAP (RFC 7252) chạy UDP (5683/5684 DTLS), header 4 byte, CON/NON với exponential backoff, Observe, Block-wise transfer, `/.well-known/core`, OSCORE, nền tảng của LwM2M. AMQP (Exchange -> Binding -> Queue), HTTP/REST, DDS (brokerless real-time cho ROS 2), Kafka (distributed streaming ở Cloud). Chuỗi kiến trúc: CoAP/MQTT -> MQTT/AMQP -> Kafka/HTTP.',
  },
  'Week6_Performance_Metrics_IoT_part01.pdf': {
    sourceId: 'nt532-ch09a',
    order: 9,
    chapterLabel: 'Chương 9A',
    chapterTitle: 'Chương 9A: Chỉ số Hiệu năng IoT – Phần 1 (Continuum & Tầng Mạng)',
    topicTag: 'Performance Metrics P1',
    fallbackSummary:
      'Khung phân loại ~66 chỉ số hiệu năng trên Distributed Computing Continuum (IoT -> Edge -> Fog -> Cloud). 8 tiêu chí chọn metric: Relevance, Sensitivity, Consistency, Repeatability, Easy to understand, Coverage, Independence, Comparability; xác định rõ Scope – Phase – Method. Các chỉ số tầng mạng: Latency ($L_{e2e} = \\sum(L_{prop} + L_{trans} + L_{queue} + L_{proc})$), RTT vs 1-way delay, Jitter ($J = \\text{mean}|L_p - L_{p-1}|$), Percentiles (p50, p95, p99 thay vì chỉ trung bình), PLR/PDR ($PDR_{e2e} = \\prod PDR_{ij}$), Throughput vs Goodput (chỉ tính byte hữu ích), Queueing M/M/1 ($W = 1/(\\mu-\\lambda)$, bùng nổ trễ khi $\\rho > 80\\%$), Định luật Little ($Q = \\Lambda W$), Availability ($A = MTTF/(MTTF+MTTR)$) và Reliability ($R(t) = e^{-\\lambda t}$).',
  },
  'Week6_Performance_Metrics_IoT_part02.pdf': {
    sourceId: 'nt532-ch09b',
    order: 10,
    chapterLabel: 'Chương 9B',
    chapterTitle: 'Chương 9B: Chỉ số Hiệu năng IoT – Phần 2 (Tính toán, Ứng dụng & Novel Metrics)',
    topicTag: 'Performance Metrics P2',
    fallbackSummary:
      'Tầng Tính toán (Computing-level): Task Completion Time ($TCT = Q_T + d/B + \\omega/\\mu + r/B$), quyết định offloading Local/Edge/Cloud qua cross-over bandwidth; Task Completion Ratio (TCR) và Deadline-aware TCR (DTCR với hạn $\\delta$); Speedup theo định luật Amdahl ($S = 1/((1-\\alpha) + \\alpha/\\zeta)$) và hiệu suất song song ($PE = S/\\zeta$); cân bằng tải Jain Fairness Index (JFI) và Load Imbalance Degree (LID); năng lượng tiêu thụ $E$, tích năng lượng–độ trễ $EDP = E \\times RT$, tuổi thọ pin theo duty cycle; Elasticity (EA, Over-provisioning OP, Under-provisioning UP). Tầng Ứng dụng: Task Success Ratio (TSR/DTSR), Accuracy/Precision/Recall/F1-score (chú trọng Recall khi bỏ sót lỗi gây hậu quả lớn), SLO Compliance (SLOCR), CPST, QoE. Chỉ số mới (Novel Continuum Metrics): Age of Information (AoI ≈ delay + period/2), Data Locality Index (DLI), Continuum Fragmentation Index (CFI), bền vững Carbon (CEUT), nước (WUE, WPT), Trustworthiness Score, Equilibrium. 6 lỗi đo lường cần tránh: clock skew, chỉ báo cáo trung bình, quên warm-up, trộn định nghĩa, observer effect, môi trường không kiểm soát.',
  },
  'NT532_R12_Project_Topics_Sep22.pdf': {
    sourceId: 'nt532-ch10',
    order: 11,
    chapterLabel: 'Chương 10',
    chapterTitle: 'Chương 10: Yêu cầu & Đề tài Đồ án NT532',
    topicTag: 'Đồ án NT532',
    fallbackSummary:
      '5 thành phần bắt buộc của mọi đồ án NT532: (1) Sensing/Actuation (ESP32, ESP8266, Arduino, Raspberry Pi), (2) Connectivity (Wi-Fi, BLE, LoRa, ZigBee), (3) Data Pipeline (MQTT, HTTP/REST, Firebase, ThingsBoard, Blynk), (4) User Interface (Grafana, Node-RED, Web/Mobile App), (5) Basic Logic (ít nhất 1 luật tự động hóa hoặc quyết định theo ngưỡng). 10 nhóm đề tài (30 đề tài gợi ý): Smart Home, Smart Agriculture, Smart Health/Wearables, Environmental Monitoring, Smart Mobility/Logistics, Industrial/Campus IoT, Security/Access Control, Energy/Sustainability, Cloud & Edge Computing, Digital Twin. Stack tham khảo: ESP32 -> MQTT/Wi-Fi -> Raspberry Pi (Docker: Mosquitto + Node-RED + InfluxDB) -> Grafana Dashboard. Yêu cầu báo cáo: bảng Topic/QoS/Retain/LWT, 6 Metric Cards (2/tầng, có p95/p99, năng lượng/chi phí, độ tươi/chất lượng), thực nghiệm kiểm soát trên 300 bản tin với tc netem và Wireshark.',
  },
};
