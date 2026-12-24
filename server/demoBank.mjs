import { round2, shuffleArray } from './examUtils.mjs';

const DEMO_MCQS = [
  // Chương 1: Tổng quan IoT (nt532-ch01)
  {
    id: 'demo-ch01-q1',
    sourceId: 'nt532-ch01',
    topicName: 'Chương 1: Tổng quan IoT & Thách thức',
    difficulty: 'easy',
    sourceRef: 'NT532-L1 Introduction to IoT',
    question: 'Công thức khái niệm cốt lõi nào thường được dùng để mô tả đầy đủ bản chất của Internet of Things (IoT)?',
    options: [
      { key: 'A', text: 'IoT = Sensors + Cloud + AI', isCorrect: false, explanation: 'Sai. Đây chỉ là một mô hình triển khai phổ biến, không bao gồm lớp ngữ nghĩa (Semantic) và kết nối liên mạng chuẩn hóa.' },
      { key: 'B', text: 'IoT = Things + Internet + Semantic', isCorrect: true, explanation: 'Đúng. IoT kết hợp các đối tượng vật lý (Things), hạ tầng kết nối Internet, và lớp ngữ nghĩa (Semantic) giúp diễn giải dữ liệu có ý nghĩa.' },
      { key: 'C', text: 'IoT = Hardware + Firmware + Dashboard', isCorrect: false, explanation: 'Sai. Công thức này thiếu yếu tố mạng Internet toàn cầu và ngữ nghĩa dữ liệu.' },
      { key: 'D', text: 'IoT = Wi-Fi + Database + Mobile App', isCorrect: false, explanation: 'Sai. IoT không giới hạn ở Wi-Fi và Mobile App.' },
    ],
    conceptSummary: 'Bản chất của IoT gồm 3 trụ cột: Things, Internet và Semantic.',
  },
  {
    id: 'demo-ch01-q2',
    sourceId: 'nt532-ch01',
    topicName: 'Chương 1: Tổng quan IoT & Thách thức',
    difficulty: 'medium',
    sourceRef: 'NT532-L1 Introduction to IoT',
    question: 'Thách thức "Interoperability" (khả năng tương tác) trong hệ sinh thái IoT chủ yếu xuất phát từ nguyên nhân nào?',
    options: [
      { key: 'A', text: 'Thiết bị IoT luôn có băng thông quá lớn gây nghẽn mạng', isCorrect: false, explanation: 'Sai. Phần lớn thiết bị IoT có băng thông hạn chế chứ không phải quá lớn.' },
      { key: 'B', text: 'Sự phân mảnh giao thức, chuẩn dữ liệu và hệ sinh thái đóng giữa các nhà sản xuất', isCorrect: true, explanation: 'Đúng. Tính không đồng nhất và thiếu chuẩn chung (gọi là "Tower of Babel") khiến thiết bị của các hãng khác nhau khó giao tiếp trực tiếp.' },
      { key: 'C', text: 'Chi phí lưu trữ Cloud ngày càng đắt đỏ hơn phần cứng', isCorrect: false, explanation: 'Sai. Đây là vấn đề kinh tế vận hành, không phải nguyên nhân gốc rễ của Interoperability.' },
      { key: 'D', text: 'Tất cả vi điều khiển đều chỉ hỗ trợ duy nhất ngôn ngữ Assembly', isCorrect: false, explanation: 'Sai. MCU hiện đại hỗ trợ C/C++, MicroPython, Rust, v.v.' },
    ],
    conceptSummary: 'Khả năng tương tác (Interoperability) bị cản trở bởi sự phân mảnh chuẩn giao tiếp và mô hình dữ liệu.',
  },
  {
    id: 'demo-ch01-q3',
    sourceId: 'nt532-ch01',
    topicName: 'Chương 1: Tổng quan IoT & Thách thức',
    difficulty: 'hard',
    sourceRef: 'NT532-L1 Introduction to IoT',
    question: 'So với IoT 2.0 (Cloud-Centric Era), hạn chế nào của mô hình tập trung trên Cloud thúc đẩy sự ra đời của IoT 3.0 (Digital Twin Era)?',
    options: [
      { key: 'A', text: 'Cloud không có khả năng lưu trữ dữ liệu lịch sử dài hạn', isCorrect: false, explanation: 'Sai. Lưu trữ lịch sử lớn chính là thế mạnh của IoT 2.0 trên Cloud.' },
      { key: 'B', text: 'Độ trễ cao khi điều khiển vòng kín, lo ngại quyền riêng tư và thiếu dự đoán tự trị theo thời gian thực', isCorrect: true, explanation: 'Đúng. IoT 2.0 phụ thuộc vào gửi dữ liệu lên Cloud rồi mới phân tích, gây độ trễ cao và lộ dữ liệu thô; IoT 3.0 đồng bộ thời gian thực với Digital Twin và AI để tối ưu vòng kín.' },
      { key: 'C', text: 'IoT 2.0 không thể vẽ biểu đồ Dashboard cho người dùng', isCorrect: false, explanation: 'Sai. Dashboard lịch sử là đặc trưng tiêu biểu của IoT 2.0.' },
      { key: 'D', text: 'IoT 2.0 chỉ chạy trên mạng có dây Ethernet', isCorrect: false, explanation: 'Sai. IoT 2.0 hỗ trợ đầy đủ Wi-Fi, LTE, ZigBee, LoRaWAN.' },
    ],
    conceptSummary: 'IoT 3.0 khắc phục độ trễ, quyền riêng tư và tính thụ động của IoT 2.0 bằng Digital Twin & AI.',
  },

  // Chương 2: Digital Twin (nt532-ch02)
  {
    id: 'demo-ch02-q1',
    sourceId: 'nt532-ch02',
    topicName: 'Chương 2: Modern IoT Stack & Digital Twin',
    difficulty: 'easy',
    sourceRef: 'Week1_Slides_IoTs_DangHV_Sep8',
    question: 'Điểm khác biệt mấu chốt giữa "Digital Shadow" và "Digital Twin" là gì?',
    options: [
      { key: 'A', text: 'Digital Shadow dùng mô hình 3D còn Digital Twin chỉ dùng bảng số', isCorrect: false, explanation: 'Sai. Cả hai đều có thể trực quan hóa 2D hoặc 3D tùy bài toán.' },
      { key: 'B', text: 'Digital Shadow đồng bộ 1 chiều (vật lý -> số), còn Digital Twin đồng bộ 2 chiều (điều khiển vòng kín)', isCorrect: true, explanation: 'Đúng. Trong Digital Shadow dữ liệu chỉ chảy tự động từ thực thể vật lý sang bản sao số; trong Digital Twin có phản hồi điều khiển ngược lại hệ vật lý.' },
      { key: 'C', text: 'Digital Shadow hoàn toàn không kết nối Internet', isCorrect: false, explanation: 'Sai. Mô phỏng offline không đồng bộ trực tiếp là Simulation, không phải Digital Shadow.' },
      { key: 'D', text: 'Digital Twin không sử dụng dữ liệu cảm biến thực tế', isCorrect: false, explanation: 'Sai. Dữ liệu cảm biến thời gian thực là xương sống của Digital Twin.' },
    ],
    conceptSummary: 'Simulation (offline) vs Digital Shadow (1 chiều) vs Digital Twin (2 chiều vòng kín).',
  },
  {
    id: 'demo-ch02-q2',
    sourceId: 'nt532-ch02',
    topicName: 'Chương 2: Modern IoT Stack & Digital Twin',
    difficulty: 'medium',
    sourceRef: 'Week1_Slides_IoTs_DangHV_Sep8',
    question: 'Trong 3 cấp độ Cognitive Digital Twin, cấp độ nào tích hợp LLM để phân tích log và đề xuất hành động tự trị?',
    options: [
      { key: 'A', text: 'Level 1 – Connected Twin', isCorrect: false, explanation: 'Sai. Level 1 chỉ dừng ở kết nối, đồng bộ trạng thái và hiển thị dữ liệu.' },
      { key: 'B', text: 'Level 2 – Intelligent Edge', isCorrect: false, explanation: 'Sai. Level 2 tập trung vào mô hình 3D và chạy AI dự đoán tại biên.' },
      { key: 'C', text: 'Level 3 – Cognitive System', isCorrect: true, explanation: 'Đúng. Level 3 là Cognitive System kết hợp khả năng suy luận (ví dụ LLM) để phân tích nhật ký, chẩn đoán nguyên nhân và đề xuất/thực thi hành động tự trị.' },
      { key: 'D', text: 'Level 0 – Static Simulation', isCorrect: false, explanation: 'Sai. Không có cấp độ Level 0 trong thang 3 cấp của Cognitive Digital Twin.' },
    ],
    conceptSummary: '3 cấp độ: Connected Twin -> Intelligent Edge -> Cognitive System.',
  },
  {
    id: 'demo-ch02-q3',
    sourceId: 'nt532-ch02',
    topicName: 'Chương 2: Modern IoT Stack & Digital Twin',
    difficulty: 'hard',
    sourceRef: 'Week1_Slides_IoTs_DangHV_Sep8',
    question: 'Cặp chuẩn mô hình hóa dữ liệu nào sau đây được ánh xạ ĐÚNG với lĩnh vực ứng dụng?',
    options: [
      { key: 'A', text: 'AAS – Smart Cities; NGSI-LD – Industry 4.0', isCorrect: false, explanation: 'Sai. Thứ tự bị đảo ngược giữa AAS và NGSI-LD.' },
      { key: 'B', text: 'AAS – Industry 4.0; DTDL – Microsoft/Azure; NGSI-LD – Smart Cities', isCorrect: true, explanation: 'Đúng. AAS (Asset Administration Shell) phục vụ Công nghiệp 4.0, DTDL dùng trong Azure Digital Twins, và NGSI-LD chuẩn hóa ngữ cảnh cho Thành phố thông minh.' },
      { key: 'C', text: 'DTDL – ZigBee PHY; NGSI-LD – CoAP UDP Header', isCorrect: false, explanation: 'Sai. DTDL và NGSI-LD là chuẩn mô hình dữ liệu ngữ nghĩa, không phải tầng PHY hay header truyền vận.' },
      { key: 'D', text: 'MQTT – Asset Modeling; CoAP – Smart Cities Ontology', isCorrect: false, explanation: 'Sai. MQTT và CoAP là giao thức truyền thông điệp, không phải chuẩn ontology mô hình hóa Twin.' },
    ],
    conceptSummary: 'AAS (Industry 4.0), DTDL (Azure), NGSI-LD (Smart Cities).',
  },

  // Chương 3: Phần cứng IoT (nt532-ch03)
  {
    id: 'demo-ch03-q1',
    sourceId: 'nt532-ch03',
    topicName: 'Chương 3: Phần cứng IoT, Cảm biến & Chấp hành',
    difficulty: 'easy',
    sourceRef: 'NT532-L2 IoT Hardwares',
    question: 'Theo phân lớp thiết bị IoT hạn chế tài nguyên, thiết bị Class 0 có đặc điểm bộ nhớ như thế nào?',
    options: [
      { key: 'A', text: 'RAM $\\ll 10\\text{ KB}$ và Flash $\\ll 100\\text{ KB}$', isCorrect: true, explanation: 'Đúng. Class 0 là các node cảm biến siêu hạn chế (như WSN motes), không thể chạy ngăn xếp IP/TLS đầy đủ mà cần gateway.' },
      { key: 'B', text: 'RAM khoảng $512\\text{ MB}$ và Flash $4\\text{ GB}$', isCorrect: false, explanation: 'Sai. Đây là cấu hình của máy tính nhúng SBC (như Raspberry Pi), vượt xa Class 0–2.' },
      { key: 'C', text: 'RAM xấp xỉ $10\\text{ KB}$ và Flash xấp xỉ $100\\text{ KB}$', isCorrect: false, explanation: 'Sai. Mức $\\approx 10\\text{ KB}$ RAM / $\\approx 100\\text{ KB}$ Flash thuộc về Class 1.' },
      { key: 'D', text: 'RAM tối thiểu $2\\text{ GB}$ để chạy Docker', isCorrect: false, explanation: 'Sai. Vi điều khiển Class 0 không chạy Linux hay Docker.' },
    ],
    conceptSummary: 'Phân lớp phần cứng RFC 7228: Class 0 (<<10KB RAM, <<100KB Flash), Class 1 (~10KB / ~100KB).',
  },
  {
    id: 'demo-ch03-q2',
    sourceId: 'nt532-ch03',
    topicName: 'Chương 3: Phần cứng IoT, Cảm biến & Chấp hành',
    difficulty: 'medium',
    sourceRef: 'NT532-L2 IoT Hardwares',
    question: 'Khi cần triển khai bài toán Object Detection/Segmentation thời gian thực ngay tại biên, nền tảng nào phù hợp hơn hẳn Raspberry Pi 3?',
    options: [
      { key: 'A', text: 'TelosB (TI MSP430)', isCorrect: false, explanation: 'Sai. TelosB là WSN mote siêu nhỏ chạy TinyOS, không thể chạy mô hình thị giác máy tính.' },
      { key: 'B', text: 'Arduino Uno R3 (ATmega328)', isCorrect: false, explanation: 'Sai. ATmega328 chỉ có 2 KB SRAM, không đủ để xử lý khung hình camera.' },
      { key: 'C', text: 'NVIDIA Jetson Nano (GPU Maxwell 128-core) hoặc Google Coral Edge TPU', isCorrect: true, explanation: 'Đúng. Jetson Nano và Coral Edge TPU được thiết kế chuyên biệt để tăng tốc suy luận AI song song tại biên.' },
      { key: 'D', text: 'MicaZ mote', isCorrect: false, explanation: 'Sai. MicaZ là thiết bị cảm biến không dây công suất thấp, không phải Edge AI accelerator.' },
    ],
    conceptSummary: 'Edge AI Accelerators (Jetson Nano, Coral TPU) tối ưu cho bài toán thị giác thời gian thực.',
  },
  {
    id: 'demo-ch03-q3',
    sourceId: 'nt532-ch03',
    topicName: 'Chương 3: Phần cứng IoT, Cảm biến & Chấp hành',
    difficulty: 'easy',
    sourceRef: 'NT532-L2 IoT Hardwares',
    question: 'Thiết bị nào sau đây là cơ cấu chấp hành (Actuator) chứ KHÔNG phải cảm biến (Sensor)?',
    options: [
      { key: 'A', text: 'Cảm biến Hall-effect', isCorrect: false, explanation: 'Sai. Hall-effect là cảm biến đo từ trường.' },
      { key: 'B', text: 'Con quay hồi chuyển (Gyroscope)', isCorrect: false, explanation: 'Sai. Gyroscope là cảm biến đo vận tốc góc.' },
      { key: 'C', text: 'Relay (Rơ-le) đóng cắt tải', isCorrect: true, explanation: 'Đúng. Relay nhận tín hiệu điều khiển điện từ MCU để tác động vật lý đóng/ngắt mạch công suất cao.' },
      { key: 'D', text: 'Cảm biến tiệm cận (Proximity)', isCorrect: false, explanation: 'Sai. Đây là cảm biến phát hiện vật thể ở gần.' },
    ],
    conceptSummary: 'Sensors thu thập tín hiệu môi trường; Actuators (LED, Relay, Motor, Buzzer, Heater) tác động ngược lại môi trường.',
  },

  // Chương 4: Mã nguồn mở & TinyML (nt532-ch04)
  {
    id: 'demo-ch04-q1',
    sourceId: 'nt532-ch04',
    topicName: 'Chương 4: Nền tảng Mã nguồn mở, TinyML & Edge AI',
    difficulty: 'medium',
    sourceRef: 'Week3_Slides_DangHV',
    question: 'Trong quy trình tối ưu hóa mô hình TinyML, kỹ thuật Quantization chuyển trọng số từ `float32` sang `int8` mang lại lợi ích trực tiếp nào?',
    options: [
      { key: 'A', text: 'Giảm dung lượng bộ nhớ mô hình khoảng $4\\times$ và tăng tốc tính toán trên MCU', isCorrect: true, explanation: 'Đúng. Chuyển từ 32-bit float (4 byte) sang 8-bit integer (1 byte) giúp giảm kích thước khoảng 4 lần và tận dụng tập lệnh số nguyên nhanh trên MCU.' },
      { key: 'B', text: 'Tăng gấp đôi độ chính xác Top-1 của mọi mô hình AI', isCorrect: false, explanation: 'Sai. Quantization thường làm giảm nhẹ hoặc giữ nguyên độ chính xác, không làm tăng gấp đôi.' },
      { key: 'C', text: 'Loại bỏ hoàn toàn nhu cầu thu thập dữ liệu huấn luyện', isCorrect: false, explanation: 'Sai. Vẫn phải huấn luyện (và thường cần dữ liệu hiệu chuẩn cho post-training quantization).' },
      { key: 'D', text: 'Tự động sinh ra mã nguồn HTML cho Dashboard', isCorrect: false, explanation: 'Sai. Quantization là kỹ thuật nén mô hình học máy, không liên quan đến giao diện web.' },
    ],
    conceptSummary: 'Quantization (float32 -> int8) giảm ~4x bộ nhớ; Pruning cắt tỉa trọng số dư thừa.',
  },
  {
    id: 'demo-ch04-q2',
    sourceId: 'nt532-ch04',
    topicName: 'Chương 4: Nền tảng Mã nguồn mở, TinyML & Edge AI',
    difficulty: 'hard',
    sourceRef: 'Week3_Slides_DangHV',
    question: 'Đóng góp đột phá của hệ thống **MCUNet (MIT)** cho phép chạy ImageNet (>70% Top-1) ngay trên vi điều khiển STM32 là gì?',
    options: [
      { key: 'A', text: 'Gửi toàn bộ ảnh JPEG thô lên Cloud qua LoRaWAN', isCorrect: false, explanation: 'Sai. LoRaWAN không đủ băng thông cho ảnh và MCUNet chạy hoàn toàn cục bộ trên MCU.' },
      { key: 'B', text: 'Đồng thiết kế (co-design) giữa tìm kiếm kiến trúc mạng (`TinyNAS`) và runtime tiết kiệm SRAM (`TinyEngine`)', isCorrect: true, explanation: 'Đúng. MCUNet tối ưu đồng thời mô hình mạng nơ-ron (TinyNAS) và engine thực thi bộ nhớ tĩnh (TinyEngine) để vượt qua giới hạn SRAM cực nhỏ của MCU.' },
      { key: 'C', text: 'Cài đặt hệ điều hành Linux đầy đủ lên STM32', isCorrect: false, explanation: 'Sai. Vi điều khiển STM32 không chạy Linux chuẩn cho tác vụ này.' },
      { key: 'D', text: 'Sử dụng cấp phát bộ nhớ động `malloc` liên tục trong khi suy luận', isCorrect: false, explanation: 'Sai. TinyML tránh cấp phát bộ nhớ động để ngăn phân mảnh SRAM và lỗi tràn bộ nhớ.' },
    ],
    conceptSummary: 'MCUNet = TinyNAS + TinyEngine (co-design cho MCU hạn chế SRAM).',
  },
  {
    id: 'demo-ch04-q3',
    sourceId: 'nt532-ch04',
    topicName: 'Chương 4: Nền tảng Mã nguồn mở, TinyML & Edge AI',
    difficulty: 'easy',
    sourceRef: 'Week3_Slides_DangHV',
    question: 'Trong dòng vi điều khiển ESP32, phiên bản nào được giới thiệu nổi bật với hỗ trợ đồng thời **Wi-Fi 6 & Thread**?',
    options: [
      { key: 'A', text: 'ESP32-S3', isCorrect: false, explanation: 'Sai. ESP32-S3 nổi bật với tăng tốc lệnh vector cho Edge AI.' },
      { key: 'B', text: 'ESP32-C3', isCorrect: false, explanation: 'Sai. ESP32-C3 là dòng RISC-V giá rẻ hỗ trợ Wi-Fi 4 & BLE 5.' },
      { key: 'C', text: 'ESP32-C6', isCorrect: true, explanation: 'Đúng. ESP32-C6 (nhân RISC-V) hỗ trợ Wi-Fi 6 và IEEE 802.15.4 (Thread/ZigBee).' },
      { key: 'D', text: 'ATmega328', isCorrect: false, explanation: 'Sai. ATmega328 là MCU 8-bit trên Arduino Uno, không có radio tích hợp.' },
    ],
    conceptSummary: 'ESP32-S3 (Edge AI), ESP32-C3 (RISC-V), ESP32-C6 (Wi-Fi 6 & Thread).',
  },

  // Chương 5: Wireless (nt532-ch05)
  {
    id: 'demo-ch05-q1',
    sourceId: 'nt532-ch05',
    topicName: 'Chương 5: Công nghệ Kết nối Không dây (Wi-Fi, BLE, LPWAN)',
    difficulty: 'easy',
    sourceRef: 'NT532-L3a IoT Wireless Technologies',
    question: 'Bài toán cảm biến độ ẩm đất nông trại rộng 5 km, gửi 20 byte mỗi 15 phút và yêu cầu chạy pin 5–10 năm nên chọn nhóm công nghệ nào?',
    options: [
      { key: 'A', text: 'Wi-Fi (IEEE 802.11n/ac)', isCorrect: false, explanation: 'Sai. Wi-Fi tiêu thụ năng lượng rất lớn và tầm phủ chỉ vài chục mét.' },
      { key: 'B', text: 'LPWAN (ví dụ LoRaWAN hoặc NB-IoT)', isCorrect: true, explanation: 'Đúng. LPWAN tối ưu cho tầm phủ nhiều km, gói tin nhỏ tần suất thấp và tuổi thọ pin có thể lên đến 10 năm.' },
      { key: 'C', text: 'Bluetooth Classic', isCorrect: false, explanation: 'Sai. Bluetooth Classic tầm ngắn và tốn pin hơn nhiều so với LPWAN.' },
      { key: 'D', text: 'Ethernet có dây', isCorrect: false, explanation: 'Sai. Không thực tế để kéo dây cho cảm biến phân tán trên nông trại rộng 5 km.' },
    ],
    conceptSummary: 'LPWAN (LoRaWAN, NB-IoT, Sigfox): tầm xa, pin lâu, tốc độ dữ liệu thấp.',
  },
  {
    id: 'demo-ch05-q2',
    sourceId: 'nt532-ch05',
    topicName: 'Chương 5: Công nghệ Kết nối Không dây (Wi-Fi, BLE, LPWAN)',
    difficulty: 'medium',
    sourceRef: 'NT532-L3a IoT Wireless Technologies',
    question: 'Wi-Fi HaLow (IEEE 802.11ah) mở rộng tầm phủ lên tới xấp xỉ $1\\text{ km}$ cho ứng dụng IoT bằng cách nào?',
    options: [
      { key: 'A', text: 'Hoạt động ở băng tần Sub-1 GHz có khả năng xuyên vật cản tốt và suy hao thấp', isCorrect: true, explanation: 'Đúng. Sóng Sub-1 GHz truyền xa hơn, xuyên tường tốt hơn và tiết kiệm năng lượng hơn băng tần 2.4/5 GHz.' },
      { key: 'B', text: 'Chuyển sang băng tần mmWave 60 GHz', isCorrect: false, explanation: 'Sai. Băng tần 60 GHz suy hao rất mạnh và tầm phủ cực ngắn.' },
      { key: 'C', text: 'Loại bỏ hoàn toàn cơ chế MAC CSMA/CA', isCorrect: false, explanation: 'Sai. Wi-Fi HaLow vẫn dùng cơ chế truy cập kênh tối ưu dựa trên CSMA/CA (RAW).' },
      { key: 'D', text: 'Chỉ truyền dữ liệu qua cáp quang', isCorrect: false, explanation: 'Sai. Wi-Fi HaLow là chuẩn vô tuyến không dây.' },
    ],
    conceptSummary: 'Wi-Fi HaLow (802.11ah) dùng băng tần Sub-1 GHz mở rộng tầm phủ ~1 km cho IoT.',
  },
  {
    id: 'demo-ch05-q3',
    sourceId: 'nt532-ch05',
    topicName: 'Chương 5: Công nghệ Kết nối Không dây (Wi-Fi, BLE, LPWAN)',
    difficulty: 'medium',
    sourceRef: 'NT532-L3a IoT Wireless Technologies',
    question: 'Trong Bluetooth Low Energy (BLE), thiết bị cảm biến đeo tay phát gói quảng bá (Advertise) định kỳ để điện thoại quét (Scan) hoạt động ở vai trò nào?',
    options: [
      { key: 'A', text: 'Central', isCorrect: false, explanation: 'Sai. Central (thường là điện thoại/gateway) là bên chủ động quét (Scan) và khởi tạo kết nối.' },
      { key: 'B', text: 'Peripheral', isCorrect: true, explanation: 'Đúng. Mô hình BLE cơ bản gồm Peripheral (cảm biến phát Advertise) và Central (điện thoại quét và kết nối).' },
      { key: 'C', text: 'Border Router', isCorrect: false, explanation: 'Sai. Border Router là thuật ngữ của mạng Thread.' },
      { key: 'D', text: 'Broker', isCorrect: false, explanation: 'Sai. Broker là thuật ngữ của mô hình Pub/Sub như MQTT.' },
    ],
    conceptSummary: 'BLE sử dụng mô hình Peripheral (Advertise) – Central (Scan).',
  },

  // Chương 6: ZigBee (nt532-ch06)
  {
    id: 'demo-ch06-q1',
    sourceId: 'nt532-ch06',
    topicName: 'Chương 6: Giao thức ZigBee, Bảo mật & Cấp phát Địa chỉ',
    difficulty: 'easy',
    sourceRef: 'NT532-L3b Zigbee',
    question: 'Tốc độ truyền dữ liệu tối đa của chuẩn ZigBee (trên nền IEEE 802.15.4) ở băng tần $2.4\\text{ GHz}$ là bao nhiêu?',
    options: [
      { key: 'A', text: '$250\\text{ kbps}$', isCorrect: true, explanation: 'Đúng. IEEE 802.15.4 ở băng tần 2.4 GHz (16 kênh) cung cấp tốc độ PHY tối đa 250 kbps.' },
      { key: 'B', text: '$54\\text{ Mbps}$', isCorrect: false, explanation: 'Sai. 54 Mbps là tốc độ tối đa của Wi-Fi IEEE 802.11a/g.' },
      { key: 'C', text: '$1\\text{ Gbps}$', isCorrect: false, explanation: 'Sai. Quá cao so với đặc tả công suất thấp của 802.15.4.' },
      { key: 'D', text: '$1.2\\text{ kbps}$', isCorrect: false, explanation: 'Sai. Đây là mức tốc độ điển hình của một số cấu hình LPWAN/Sigfox, không phải ZigBee 2.4 GHz.' },
    ],
    conceptSummary: 'ZigBee chạy trên IEEE 802.15.4 (PHY/MAC), đạt tối đa 250 kbps tại 2.4 GHz.',
  },
  {
    id: 'demo-ch06-q2',
    sourceId: 'nt532-ch06',
    topicName: 'Chương 6: Giao thức ZigBee, Bảo mật & Cấp phát Địa chỉ',
    difficulty: 'hard',
    sourceRef: 'NT532-L3b Zigbee',
    question: 'Cơ chế cấp phát địa chỉ 16-bit phân tán (Distributed Address Assignment) trong ZigBee sử dụng hàm $S(d)$ (hay $C_{\\text{skip}}(d)$) nhằm mục đích gì?',
    options: [
      { key: 'A', text: 'Mã hóa payload bằng khóa AES-128', isCorrect: false, explanation: 'Sai. Mã hóa được xử lý bởi tầng bảo mật, không phải hàm S(d).' },
      { key: 'B', text: 'Tính khoảng địa chỉ con dành riêng cho mỗi Router ở độ sâu $d$ mà không cần server trung tâm phân bổ lại', isCorrect: true, explanation: 'Đúng. Hàm S(d) dựa trên tham số (Cm, Rm, Lm) chia trước không gian địa chỉ cây, giúp định tuyến phân cấp mà không tốn bảng định tuyến lớn.' },
      { key: 'C', text: 'Chọn kênh vô tuyến ít nhiễu nhất trên băng tần 2.4 GHz', isCorrect: false, explanation: 'Sai. Đây là nhiệm vụ quét năng lượng/kênh (Energy Detection scan).' },
      { key: 'D', text: 'Đo độ trễ gói tin Jitter giữa hai node liền kề', isCorrect: false, explanation: 'Sai. Hàm S(d) không dùng để đo hiệu năng mạng.' },
    ],
    conceptSummary: 'ZigBee có 2 cơ chế cấp phát địa chỉ 16-bit: Distributed (hàm S(d)) và Stochastic (ngẫu nhiên).',
  },
  {
    id: 'demo-ch06-q3',
    sourceId: 'nt532-ch06',
    topicName: 'Chương 6: Giao thức ZigBee, Bảo mật & Cấp phát Địa chỉ',
    difficulty: 'medium',
    sourceRef: 'NT532-L3b Zigbee',
    question: 'Khẳng định nào đúng về kiến trúc phân tầng giữa IEEE 802.15.4 và ZigBee?',
    options: [
      { key: 'A', text: 'IEEE 802.15.4 định nghĩa tầng PHY/MAC; ZigBee Alliance định nghĩa tầng NWK/APL', isCorrect: true, explanation: 'Đúng. ZigBee kế thừa lớp vật lý và điều khiển truy cập môi trường (PHY/MAC) của 802.15.4, xây dựng thêm lớp mạng (NWK), bảo mật và ứng dụng (APL).' },
      { key: 'B', text: 'ZigBee định nghĩa PHY/MAC; IEEE 802.15.4 định nghĩa ứng dụng Smart Home', isCorrect: false, explanation: 'Sai. Quan hệ phân tầng bị đảo ngược.' },
      { key: 'C', text: 'ZigBee sử dụng trực tiếp TCP/IPv6 như Thread', isCorrect: false, explanation: 'Sai. ZigBee truyền thống không chạy IP gốc trên node, khác với Thread (IPv6/6LoWPAN).' },
      { key: 'D', text: 'ZigBee chỉ hỗ trợ duy nhất cấu trúc mạng Point-to-Point', isCorrect: false, explanation: 'Sai. ZigBee hỗ trợ cấu trúc Star, Tree và Mesh.' },
    ],
    conceptSummary: 'IEEE 802.15.4 (PHY/MAC) + ZigBee (NWK/APL).',
  },

  // Chương 7: Thread & Matter (nt532-ch07)
  {
    id: 'demo-ch07-q1',
    sourceId: 'nt532-ch07',
    topicName: 'Chương 7: Mạng Lưới Thread & Chuẩn Matter',
    difficulty: 'medium',
    sourceRef: 'Week4-Slides-DangHV-v2',
    question: 'Phát biểu nào phân biệt chính xác mối quan hệ giữa **Thread** và **Matter**?',
    options: [
      { key: 'A', text: 'Thread là tầng mạng lưới IPv6/6LoWPAN công suất thấp; Matter là tầng ứng dụng thống nhất chạy trên IPv6 (Wi-Fi, Ethernet hoặc Thread)', isCorrect: true, explanation: 'Đúng. Thread cung cấp kết nối mạng lưới IPv6 tự phục hồi, còn Matter chuẩn hóa mô hình ứng dụng để thiết bị giao tiếp chéo hệ sinh thái.' },
      { key: 'B', text: 'Thread và Matter là hai giao thức xung đột không thể dùng chung trên cùng thiết bị', isCorrect: false, explanation: 'Sai. Matter được thiết kế chạy mượt mà ngay trên nền mạng Thread.' },
      { key: 'C', text: 'Matter thay thế hoàn toàn Wi-Fi và Ethernet bằng sóng vô tuyến mới', isCorrect: false, explanation: 'Sai. Matter không tạo lớp PHY mới; nó chạy trên IPv6 sẵn có.' },
      { key: 'D', text: 'Thread chỉ dùng để truyền âm thanh Bluetooth', isCorrect: false, explanation: 'Sai. Thread chạy trên IEEE 802.15.4 cho bản tin điều khiển/cảm biến IPv6.' },
    ],
    conceptSummary: 'Thread (IPv6/6LoWPAN mesh network) + Matter (unified application layer over IPv6).',
  },
  {
    id: 'demo-ch07-q2',
    sourceId: 'nt532-ch07',
    topicName: 'Chương 7: Mạng Lưới Thread & Chuẩn Matter',
    difficulty: 'easy',
    sourceRef: 'Week4-Slides-DangHV-v2',
    question: 'Tính năng **Multi-Admin** của chuẩn Matter mang lại lợi ích trực tiếp gì cho người dùng nhà thông minh?',
    options: [
      { key: 'A', text: 'Cho phép cùng một thiết bị Matter được điều khiển đồng thời bởi nhiều hệ sinh thái (Google Home, Apple Home, Alexa)', isCorrect: true, explanation: 'Đúng. Multi-Admin giúp xóa bỏ rào cản độc quyền, cho phép nhiều bộ điều khiển (Fabric) cùng quản lý một thiết bị cục bộ.' },
      { key: 'B', text: 'Tự động tăng gấp đôi tốc độ Wi-Fi trong nhà', isCorrect: false, explanation: 'Sai. Multi-Admin là cơ chế quản trị đa hệ sinh thái, không tăng băng thông vô tuyến.' },
      { key: 'C', text: 'Cho phép thiết bị hoạt động không cần bất kỳ nguồn điện hay pin nào', isCorrect: false, explanation: 'Sai. Multi-Admin không liên quan đến cấp nguồn.' },
      { key: 'D', text: 'Bắt buộc mọi lệnh bật/tắt đèn phải gửi vòng qua máy chủ Cloud nước ngoài', isCorrect: false, explanation: 'Sai. Matter theo triết lý Local-First, ưu tiên điều khiển trực tiếp trong mạng LAN.' },
    ],
    conceptSummary: 'Matter hỗ trợ Local-First, IP-Native và Multi-Admin.',
  },
  {
    id: 'demo-ch07-q3',
    sourceId: 'nt532-ch07',
    topicName: 'Chương 7: Mạng Lưới Thread & Chuẩn Matter',
    difficulty: 'medium',
    sourceRef: 'Week4-Slides-DangHV-v2',
    question: 'Trong mạng Thread, thành phần nào đóng vai trò cầu nối định tuyến gói tin IPv6 giữa mạng lưới Thread (802.15.4) và mạng LAN/Internet (Wi-Fi/Ethernet)?',
    options: [
      { key: 'A', text: 'Sleepy End Device (SED)', isCorrect: false, explanation: 'Sai. SED là thiết bị đầu cuối tiết kiệm pin, thường ngủ và chỉ giao tiếp qua Router cha.' },
      { key: 'B', text: 'Border Router', isCorrect: true, explanation: 'Đúng. Thread Border Router kết nối mạng mesh 802.15.4 với hạ tầng mạng IP khác (Wi-Fi, Ethernet).' },
      { key: 'C', text: 'BLE Advertiser', isCorrect: false, explanation: 'Sai. BLE chủ yếu dùng lúc commissioning ban đầu cho thiết bị Matter.' },
      { key: 'D', text: 'Broker MQTT', isCorrect: false, explanation: 'Sai. MQTT Broker hoạt động ở tầng ứng dụng, không phải router mạng Thread.' },
    ],
    conceptSummary: 'Vai trò Thread: Leader, Router, End Device, Border Router.',
  },

  // Chương 8: Messaging Protocols (nt532-ch08)
  {
    id: 'demo-ch08-q1',
    sourceId: 'nt532-ch08',
    topicName: 'Chương 8: Giao thức Truyền Thông điệp (MQTT, CoAP, AMQP, DDS, Kafka)',
    difficulty: 'medium',
    sourceRef: 'Week5_Messaging Protocols in IoT-Oct06',
    question: 'Vì sao khi triển khai MQTT trên **AWS IoT Core** (chỉ hỗ trợ QoS 0 và QoS 1), lập trình viên backend bắt buộc phải thiết kế consumer có tính lũy đẳng (**idempotent**)?',
    options: [
      { key: 'A', text: 'Vì QoS 1 đảm bảo giao ít nhất 1 lần (at least once), nên gói tin có thể bị giao trùng lặp khi mất ACK', isCorrect: true, explanation: 'Đúng. Nếu mất bản tin PUBACK, publisher gửi lại gói QoS 1; do đó consumer lũy đẳng đảm bảo xử lý bản tin trùng không gây sai lệch dữ liệu.' },
      { key: 'B', text: 'Vì QoS 0 luôn nén dữ liệu thành file ZIP', isCorrect: false, explanation: 'Sai. QoS không thực hiện nén payload.' },
      { key: 'C', text: 'Vì MQTT QoS 1 chạy trên UDP không kết nối', isCorrect: false, explanation: 'Sai. MQTT chạy trên TCP (port 1883/8883).' },
      { key: 'D', text: 'Vì AWS IoT Core chỉ cho phép tối đa 1 subscriber', isCorrect: false, explanation: 'Sai. Hệ thống hỗ trợ rất nhiều subscriber.' },
    ],
    conceptSummary: 'MQTT QoS 0 (<=1, 1 gói), QoS 1 (>=1, 2 gói, cần idempotent), QoS 2 (=1, 4 gói).',
  },
  {
    id: 'demo-ch08-q2',
    sourceId: 'nt532-ch08',
    topicName: 'Chương 8: Giao thức Truyền Thông điệp (MQTT, CoAP, AMQP, DDS, Kafka)',
    difficulty: 'easy',
    sourceRef: 'Week5_Messaging Protocols in IoT-Oct06',
    question: 'Tính năng **Last Will & Testament (LWT)** trong MQTT được Broker kích hoạt để báo thiết bị "offline" trong tình huống nào?',
    options: [
      { key: 'A', text: 'Khi thiết bị gửi gói `DISCONNECT` hợp lệ', isCorrect: false, explanation: 'Sai. Ngắt kết nối bình thường bằng DISCONNECT sẽ KHÔNG kích hoạt LWT.' },
      { key: 'B', text: 'Khi thiết bị mất kết nối đột ngột (quá khoảng $1.5 \\times \\text{keep-alive}$ không có tín hiệu)', isCorrect: true, explanation: 'Đúng. LWT do Broker lưu sẵn khi thiết bị kết nối và chỉ phát ra khi kết nối đứt bất thường mà không có DISCONNECT.' },
      { key: 'C', text: 'Khi một subscriber mới đăng ký topic có wildcard `#`', isCorrect: false, explanation: 'Sai. Việc gửi bản tin cuối cho subscriber mới là cơ chế **Retained message**, không phải LWT.' },
      { key: 'D', text: 'Mỗi khi payload vượt quá 1 KB', isCorrect: false, explanation: 'Sai. Kích thước payload không kích hoạt LWT.' },
    ],
    conceptSummary: 'LWT báo ngắt kết nối đột ngột (~1.5×keep-alive); Retained message lưu giá trị cuối.',
  },
  {
    id: 'demo-ch08-q3',
    sourceId: 'nt532-ch08',
    topicName: 'Chương 8: Giao thức Truyền Thông điệp (MQTT, CoAP, AMQP, DDS, Kafka)',
    difficulty: 'hard',
    sourceRef: 'Week5_Messaging Protocols in IoT-Oct06',
    question: 'Phát biểu nào sau đây đúng nhất về giao thức **CoAP (RFC 7252)**?',
    options: [
      { key: 'A', text: 'Chạy trên TCP port 1883, bắt buộc dùng Broker trung gian', isCorrect: false, explanation: 'Sai. Đó là đặc điểm của MQTT, không phải CoAP.' },
      { key: 'B', text: 'Chạy trên UDP (port 5683/5684 DTLS), header cố định 4 byte, tự quản lý độ tin cậy bằng gói CON/NON và exponential backoff', isCorrect: true, explanation: 'Đúng. CoAP mang mô hình REST (GET/POST/PUT/DELETE) cho thiết bị hạn chế trên UDP nhẹ, hỗ trợ Observe, Block-wise transfer và OSCORE.' },
      { key: 'C', text: 'Không hỗ trợ khám phá tài nguyên hoặc bảo mật mã hóa', isCorrect: false, explanation: 'Sai. CoAP hỗ trợ discovery qua `/.well-known/core` và bảo mật qua DTLS/OSCORE.' },
      { key: 'D', text: 'Chỉ được thiết kế riêng cho trình duyệt web thay thế HTTP/3', isCorrect: false, explanation: 'Sai. CoAP thiết kế cho thiết bị IoT hạn chế tài nguyên và là nền tảng của LwM2M.' },
    ],
    conceptSummary: 'CoAP: UDP (5683/5684), 4-byte header, RESTful, CON/NON, Observe, Block-wise, LwM2M.',
  },

  // Chương 9A: Performance Metrics Part 1 (nt532-ch09a)
  {
    id: 'demo-ch09a-q1',
    sourceId: 'nt532-ch09a',
    topicName: 'Chương 9A: Chỉ số Hiệu năng IoT – Phần 1 (Continuum & Tầng Mạng)',
    difficulty: 'medium',
    sourceRef: 'Week6_Performance_Metrics_IoT_part01',
    question: 'Tại sao khi đánh giá độ trễ IoT không nên chỉ báo cáo giá trị trung bình (mean) mà phải đi kèm các phân vị **p50, p95, p99**?',
    options: [
      { key: 'A', text: 'Vì giá trị trung bình che giấu độ trễ đuôi (tail latency) gây ảnh hưởng nghiêm trọng đến hệ thống thời gian thực', isCorrect: true, explanation: 'Đúng. Một vài phần trăm gói tin bị trễ cực lớn (tail latency) có thể làm hỏng cảnh báo an toàn dù giá trị trung bình trông rất đẹp.' },
      { key: 'B', text: 'Vì trung bình cộng không thể tính được khi có hơn 300 gói tin', isCorrect: false, explanation: 'Sai. Mean tính toán rất dễ dù số lượng mẫu lớn.' },
      { key: 'C', text: 'Vì phân vị p99 luôn nhỏ hơn giá trị trung bình', isCorrect: false, explanation: 'Sai. Với phân phối lệch phải điển hình của độ trễ mạng, p99 thường lớn hơn mean rất nhiều.' },
      { key: 'D', text: 'Vì các công cụ đo không hỗ trợ tính độ trễ trung bình', isCorrect: false, explanation: 'Sai. Hầu hết công cụ đều tính mean đầu tiên.' },
    ],
    conceptSummary: 'Luôn báo cáo phân vị p50/p95/p99 và Jitter để phản ánh tail latency.',
  },
  {
    id: 'demo-ch09a-q2',
    sourceId: 'nt532-ch09a',
    topicName: 'Chương 9A: Chỉ số Hiệu năng IoT – Phần 1 (Continuum & Tầng Mạng)',
    difficulty: 'medium',
    sourceRef: 'Week6_Performance_Metrics_IoT_part01',
    question: 'Một tuyến IoT gồm 3 chặng nối tiếp có tỉ lệ giao thành công lần lượt là $PDR_1 = 0.9$, $PDR_2 = 0.9$, $PDR_3 = 0.8$. Tỉ lệ giao thành công toàn tuyến ($PDR_{e2e}$) là bao nhiêu?',
    options: [
      { key: 'A', text: '$0.867$ (trung bình cộng)', isCorrect: false, explanation: 'Sai. PDR nối tiếp không tính bằng trung bình cộng mà phải nhân các xác suất độc lập.' },
      { key: 'B', text: '$0.648$ ($0.9 \\times 0.9 \\times 0.8$)', isCorrect: true, explanation: 'Đúng. Theo công thức $PDR_{e2e} = \\prod PDR_{ij} = 0.9 \\times 0.9 \\times 0.8 = 0.648$ (64.8%).' },
      { key: 'C', text: '$0.800$ (lấy chặng thấp nhất)', isCorrect: false, explanation: 'Sai. Đó chỉ là cận trên, bỏ qua mất gói ở hai chặng còn lại.' },
      { key: 'D', text: '$0.998$', isCorrect: false, explanation: 'Sai. Xác suất nối tiếp không thể cao hơn từng chặng.' },
    ],
    conceptSummary: 'Mắc nối tiếp: $PDR_{e2e} = \\prod PDR_{ij}$; Availability nối tiếp cũng nhân.',
  },
  {
    id: 'demo-ch09a-q3',
    sourceId: 'nt532-ch09a',
    topicName: 'Chương 9A: Chỉ số Hiệu năng IoT – Phần 1 (Continuum & Tầng Mạng)',
    difficulty: 'hard',
    sourceRef: 'Week6_Performance_Metrics_IoT_part01',
    question: 'Theo mô hình hàng đợi M/M/1 với thời gian lưu hệ thống $W = \\frac{1}{\\mu - \\lambda}$, hiện tượng gì xảy ra khi mức sử dụng tài nguyên $\\rho = \\lambda / \\mu$ vượt quá $80\\%$?',
    options: [
      { key: 'A', text: 'Độ trễ hàng đợi giảm dần về 0 do hệ thống tối ưu hóa bộ đệm', isCorrect: false, explanation: 'Sai. Khi $\\rho$ tiến gần 1, mẫu số $(\\mu - \\lambda)$ tiến về 0 khiến $W$ tăng vọt.' },
      { key: 'B', text: 'Độ trễ hàng đợi tăng phi tuyến đột biến và dễ gây tràn bộ đệm / mất gói', isCorrect: true, explanation: 'Đúng. Trong mô hình M/M/1, độ trễ tăng rất nhanh khi $\\rho > 80\\%$, dù băng thông trung bình chưa đạt 100%.' },
      { key: 'C', text: 'Goodput trở nên lớn hơn Throughput danh định', isCorrect: false, explanation: 'Sai. Goodput không bao giờ vượt quá Throughput vì nó loại bỏ header, gói truyền lại và gói trễ hạn.' },
      { key: 'D', text: 'Định luật Little ($Q = \\Lambda W$) không còn áp dụng được', isCorrect: false, explanation: 'Sai. Định luật Little vẫn đúng cho hệ thống ổn định ($\\rho < 1$).' },
    ],
    conceptSummary: 'M/M/1: $W = 1/(\\mu-\\lambda)$; cảnh báo nghẽn khi $\\rho > 80\\%$.',
  },

  // Chương 9B: Performance Metrics Part 2 (nt532-ch09b)
  {
    id: 'demo-ch09b-q1',
    sourceId: 'nt532-ch09b',
    topicName: 'Chương 9B: Chỉ số Hiệu năng IoT – Phần 2 (Tính toán, Ứng dụng & Novel Metrics)',
    difficulty: 'medium',
    sourceRef: 'Week6_Performance_Metrics_IoT_part02',
    question: 'Một cảm biến IoT gửi dữ liệu đều đặn với chu kỳ `period = 10 s` và độ trễ truyền một chiều là `delay = 1 s`. Độ tuổi thông tin trung bình (**Age of Information – AoI**) xấp xỉ bao nhiêu?',
    options: [
      { key: 'A', text: '$1\\text{ s}$', isCorrect: false, explanation: 'Sai. $1\\text{ s}$ chỉ là độ trễ truyền (delay). "Nhanh không có nghĩa là tươi" vì dữ liệu còn già đi giữa hai chu kỳ gửi.' },
      { key: 'B', text: '$6\\text{ s}$ ($\\text{AoI} \\approx \\text{delay} + \\frac{\\text{period}}{2}$)', isCorrect: true, explanation: 'Đúng. Áp dụng công thức $\\text{AoI} \\approx 1 + 10/2 = 6\\text{ s}$.' },
      { key: 'C', text: '$10\\text{ s}$', isCorrect: false, explanation: 'Sai. 10 s là chu kỳ lấy mẫu, chưa tính độ trễ truyền và giá trị trung bình răng cưa.' },
      { key: 'D', text: '$11\\text{ s}$', isCorrect: false, explanation: 'Sai. $11\\text{ s}$ là giá trị đỉnh (worst-case AoI ngay trước khi bản tin mới tới), không phải trung bình.' },
    ],
    conceptSummary: 'AoI trung bình ≈ delay + period/2; phân biệt rõ "nhanh" (latency) và "tươi" (AoI).',
  },
  {
    id: 'demo-ch09b-q2',
    sourceId: 'nt532-ch09b',
    topicName: 'Chương 9B: Chỉ số Hiệu năng IoT – Phần 2 (Tính toán, Ứng dụng & Novel Metrics)',
    difficulty: 'hard',
    sourceRef: 'Week6_Performance_Metrics_IoT_part02',
    question: 'Trong công thức Task Completion Time $TCT = Q_T + \\frac{d}{B} + \\frac{\\omega}{\\mu} + \\frac{r}{B}$, việc chọn giữa xử lý tại Local, Edge hay Cloud dựa vào yếu tố quyết định nào?',
    options: [
      { key: 'A', text: 'Điểm cắt băng thông (cross-over bandwidth) cân bằng giữa thời gian truyền tải ($d/B, r/B$) và năng lực xử lý ($\\omega/\\mu$)', isCorrect: true, explanation: 'Đúng. Offloading chỉ có lợi khi thời gian tiết kiệm được nhờ tính toán nhanh hơn trên Edge/Cloud lớn hơn tổng thời gian truyền dữ liệu đi/về và chờ hàng đợi.' },
      { key: 'B', text: 'Chỉ phụ thuộc vào độ dài tên topic MQTT', isCorrect: false, explanation: 'Sai. Tên topic hầu như không quyết định chi phí TCT.' },
      { key: 'C', text: 'Luôn ưu tiên Cloud vì CPU Cloud nhanh hơn nên TCT luôn nhỏ nhất', isCorrect: false, explanation: 'Sai. Khi băng thông thấp hoặc dữ liệu lớn ($d$ lớn), truyền lên Cloud gây tốn $d/B$ rất lớn.' },
      { key: 'D', text: 'Không bao giờ tính đến thời gian xếp hàng $Q_T$', isCorrect: false, explanation: 'Sai. $Q_T$ là thành phần trực tiếp trong công thức TCT.' },
    ],
    conceptSummary: 'TCT quyết định bài toán offloading Local vs Edge vs Cloud thông qua cross-over bandwidth.',
  },
  {
    id: 'demo-ch09b-q3',
    sourceId: 'nt532-ch09b',
    topicName: 'Chương 9B: Chỉ số Hiệu năng IoT – Phần 2 (Tính toán, Ứng dụng & Novel Metrics)',
    difficulty: 'medium',
    sourceRef: 'Week6_Performance_Metrics_IoT_part02',
    question: 'Trong hệ thống phát hiện sự cố cháy rừng hoặc lỗi thiết bị an toàn tại biên, chỉ số đánh giá mô hình AI nào đặc biệt quan trọng nhất để tránh **bỏ sót lỗi nguy hiểm**?',
    options: [
      { key: 'A', text: 'Recall (Độ nhạy / True Positive Rate)', isCorrect: true, explanation: 'Đúng. Recall đo tỉ lệ sự cố thực tế được phát hiện đúng; khi bỏ sót cảnh báo (False Negative) gây hậu quả lớn thì Recall là ưu tiên hàng đầu.' },
      { key: 'B', text: 'Continuum Fragmentation Index (CFI)', isCorrect: false, explanation: 'Sai. CFI đo mức độ phân mảnh tài nguyên rảnh trong hệ thống phân tán.' },
      { key: 'C', text: 'Water Usage Effectiveness (WUE)', isCorrect: false, explanation: 'Sai. WUE là chỉ số bền vững về sử dụng nước của trung tâm dữ liệu.' },
      { key: 'D', text: 'Data Locality Index (DLI)', isCorrect: false, explanation: 'Sai. DLI đo mức độ gần giữa nơi xử lý và nguồn dữ liệu.' },
    ],
    conceptSummary: 'Recall cực kỳ quan trọng khi chi phí bỏ sót lỗi (False Negative) rất lớn.',
  },

  // Chương 10: Đồ án NT532 (nt532-ch10)
  {
    id: 'demo-ch10-q1',
    sourceId: 'nt532-ch10',
    topicName: 'Chương 10: Yêu cầu & Đề tài Đồ án NT532',
    difficulty: 'easy',
    sourceRef: 'NT532_R12_Project_Topics_Sep22',
    question: 'Một đồ án môn NT532 hợp lệ bắt buộc phải có đầy đủ 5 thành phần nào?',
    options: [
      { key: 'A', text: 'Sensing/Actuation, Connectivity, Data Pipeline, User Interface và Basic Logic', isCorrect: true, explanation: 'Đúng. Đây là 5 thành phần bắt buộc để tạo nên một hệ thống IoT đầu cuối hoàn chỉnh có ít nhất 1 luật tự động hóa.' },
      { key: 'B', text: 'Blockchain, VR Headset, 5G Core, Vệ tinh và LLM riêng', isCorrect: false, explanation: 'Sai. Đây không phải yêu cầu bắt buộc của đồ án môn học.' },
      { key: 'C', text: 'Chỉ cần mô phỏng trên giấy và 1 slide thuyết trình', isCorrect: false, explanation: 'Sai. Đồ án yêu cầu triển khai pipeline thực tế có cảm biến/MCU, kết nối, lưu trữ, dashboard và logic.' },
      { key: 'D', text: 'Website tĩnh, Slide PDF, USB lưu trữ và Bảng tính Excel', isCorrect: false, explanation: 'Sai. Không đáp ứng kiến trúc IoT.' },
    ],
    conceptSummary: '5 thành phần đồ án: Sensing/Actuation, Connectivity, Data Pipeline, UI, Basic Logic.',
  },
  {
    id: 'demo-ch10-q2',
    sourceId: 'nt532-ch10',
    topicName: 'Chương 10: Yêu cầu & Đề tài Đồ án NT532',
    difficulty: 'medium',
    sourceRef: 'NT532_R12_Project_Topics_Sep22',
    question: 'Trong yêu cầu báo cáo thực nghiệm 6 Metric Cards của đồ án, điều kiện nào sau đây là bắt buộc?',
    options: [
      { key: 'A', text: 'Chỉ đo 6 chỉ số ở tầng Mạng bằng lệnh ping duy nhất', isCorrect: false, explanation: 'Sai. Phải chia đều 2 chỉ số cho mỗi tầng: Network, Computing, Application.' },
      { key: 'B', text: '2 chỉ số mỗi tầng (Network, Computing, Application), có ít nhất 1 chỉ số đuôi (p95/p99), 1 năng lượng/chi phí và 1 độ tươi/chất lượng', isCorrect: true, explanation: 'Đúng. Báo cáo cần đánh giá toàn diện cả 3 tầng kèm kiểm thử có kiểm soát (ví dụ `tc netem`, Wireshark trên 300 bản tin).' },
      { key: 'C', text: 'Không cần đo lường lặp lại, chỉ cần chụp màn hình dashboard 1 lần', isCorrect: false, explanation: 'Sai. Một mẫu đơn lẻ vi phạm tính lặp lại (Repeatability) và bỏ qua sai số thống kê.' },
      { key: 'D', text: 'Chỉ dùng dữ liệu ngẫu nhiên sinh bằng hàm `Math.random()`', isCorrect: false, explanation: 'Sai. Dữ liệu đánh giá phải thu từ thực nghiệm hệ thống thực tế có kiểm soát.' },
    ],
    conceptSummary: '6 Metric Cards = 2 Network + 2 Computing + 2 Application, thực nghiệm trên ~300 bản tin.',
  },
  {
    id: 'demo-ch10-q3',
    sourceId: 'nt532-ch10',
    topicName: 'Chương 10: Yêu cầu & Đề tài Đồ án NT532',
    difficulty: 'easy',
    sourceRef: 'NT532_R12_Project_Topics_Sep22',
    question: 'Trong stack triển khai tham khảo bằng Docker trên Raspberry Pi của môn NT532, bộ công cụ nào được khuyên dùng?',
    options: [
      { key: 'A', text: 'Mosquitto + Node-RED + InfluxDB + Grafana', isCorrect: true, explanation: 'Đúng. Mosquitto làm MQTT Broker, Node-RED xử lý luồng & logic, InfluxDB lưu chuỗi thời gian và Grafana hiển thị dashboard/cảnh báo.' },
      { key: 'B', text: 'Photoshop + Premiere + Excel + Notepad', isCorrect: false, explanation: 'Sai. Đây không phải stack xử lý dữ liệu IoT.' },
      { key: 'C', text: 'Oracle DB + SAP ERP + FTP Server', isCorrect: false, explanation: 'Sai. Quá nặng và không phù hợp triển khai biên trên Raspberry Pi.' },
      { key: 'D', text: 'Telnet + SNMPv1 + TelosB', isCorrect: false, explanation: 'Sai. Không đúng stack tham khảo hiện đại.' },
    ],
    conceptSummary: 'Stack khuyên dùng: ESP32 -> MQTT/Wi-Fi -> RPi (Mosquitto + Node-RED + InfluxDB) -> Grafana.',
  },
];

const DEMO_ESSAYS = [
  {
    id: 'demo-ch01-e1',
    sourceId: 'nt532-ch01',
    topicName: 'Chương 1: Tổng quan IoT & Thách thức',
    difficulty: 'medium',
    sourceRef: 'NT532-L1 Introduction to IoT',
    question: 'Phân tích sự tiến hóa qua 3 giai đoạn kiến trúc **IoT 1.0 → IoT 2.0 → IoT 3.0** và nêu ít nhất 3 thách thức cốt lõi khi triển khai IoT ở quy mô lớn.',
    modelAnswer: 'IoT 1.0 (Connectivity Era) tập trung kết nối cảm biến/chấp hành cơ bản và gửi dữ liệu về server trung tâm, ít tự động hóa. IoT 2.0 (Cloud-Centric Era) đưa dữ liệu lên Cloud để phân tích tập trung và hiển thị dashboard lịch sử, nhưng gặp hạn chế về độ trễ và quyền riêng tư. IoT 3.0 (Digital Twin Era) đồng bộ thời gian thực với bản sao số và tích hợp AI để dự đoán, tối ưu và điều khiển vòng kín tự trị. Các thách thức lớn gồm: Quy mô (Scale), tính không đồng nhất (Heterogeneity), quyền riêng tư (Privacy), quyền sở hữu dữ liệu, an ninh mạng (Security) và khả năng tương tác (Interoperability).',
    rubric: [
      { id: 'r1', criterion: 'Nêu đúng đặc điểm IoT 1.0 (kết nối cơ bản, ít tự động hóa).', weightRatio: 0.25, expectedKeywords: ['1.0', 'connectivity', 'kết nối', 'server trung tâm', 'tự động hóa'] },
      { id: 'r2', criterion: 'Nêu đúng IoT 2.0 (Cloud tập trung, dashboard lịch sử, hạn chế độ trễ/riêng tư).', weightRatio: 0.25, expectedKeywords: ['2.0', 'cloud', 'dashboard', 'độ trễ', 'riêng tư', 'privacy'] },
      { id: 'r3', criterion: 'Nêu đúng IoT 3.0 (Digital Twin, AI thời gian thực, điều khiển vòng kín tự trị).', weightRatio: 0.25, expectedKeywords: ['3.0', 'digital twin', 'bản sao số', 'ai', 'vòng kín', 'tự trị', 'thời gian thực'] },
      { id: 'r4', criterion: 'Liệt kê ít nhất 3 thách thức cốt lõi (Scale, Heterogeneity, Privacy, Security, Interoperability).', weightRatio: 0.25, expectedKeywords: ['scale', 'quy mô', 'heterogeneity', 'không đồng nhất', 'security', 'an ninh', 'interoperability', 'tương tác', 'privacy', 'riêng tư'] },
    ],
  },
  {
    id: 'demo-ch02-e1',
    sourceId: 'nt532-ch02',
    topicName: 'Chương 2: Modern IoT Stack & Digital Twin',
    difficulty: 'medium',
    sourceRef: 'Week1_Slides_IoTs_DangHV_Sep8',
    question: 'Phân biệt **Simulation**, **Digital Shadow** và **Digital Twin**. Nêu 3 cấp độ của Cognitive Digital Twin kèm ví dụ thực tế ngắn gọn.',
    modelAnswer: 'Simulation chạy mô phỏng offline, không có luồng đồng bộ trực tiếp từ thực thể vật lý. Digital Shadow có luồng đồng bộ tự động 1 chiều từ vật lý sang bản sao số để giám sát. Digital Twin có đồng bộ 2 chiều theo thời gian thực để điều khiển vòng kín ngược lại vật lý. 3 cấp độ Cognitive Digital Twin gồm: Level 1 (Connected Twin – kết nối và hiển thị trạng thái), Level 2 (Intelligent Edge – AI tại biên, mô hình 3D dự đoán), và Level 3 (Cognitive System – tích hợp LLM phân tích log và đề xuất hành động tự trị). Ví dụ: Digital Twin cho hệ thống HVAC tòa nhà hoặc cánh tay robot công nghiệp.',
    rubric: [
      { id: 'r1', criterion: 'Phân biệt chính xác Simulation (offline, không đồng bộ trực tiếp).', weightRatio: 0.2, expectedKeywords: ['simulation', 'offline', 'không đồng bộ', 'mô phỏng'] },
      { id: 'r2', criterion: 'Phân biệt Digital Shadow (1 chiều) và Digital Twin (2 chiều, vòng kín).', weightRatio: 0.35, expectedKeywords: ['shadow', '1 chiều', 'một chiều', 'twin', '2 chiều', 'hai chiều', 'vòng kín', 'điều khiển'] },
      { id: 'r3', criterion: 'Trình bày 3 cấp độ Cognitive Digital Twin (Connected Twin, Intelligent Edge, Cognitive System/LLM).', weightRatio: 0.3, expectedKeywords: ['connected', 'level 1', 'intelligent edge', 'level 2', 'cognitive', 'level 3', 'llm'] },
      { id: 'r4', criterion: 'Đưa ra ví dụ ứng dụng thực tế hợp lý.', weightRatio: 0.15, expectedKeywords: ['ví dụ', 'nhà máy', 'tòa nhà', 'hvac', 'robot', 'động cơ', 'nông nghiệp', 'smart'] },
    ],
  },
  {
    id: 'demo-ch03-e1',
    sourceId: 'nt532-ch03',
    topicName: 'Chương 3: Phần cứng IoT, Cảm biến & Chấp hành',
    difficulty: 'medium',
    sourceRef: 'NT532-L2 IoT Hardwares',
    question: 'So sánh 3 nhóm nền tảng phần cứng IoT: **WSN Motes / MCU** (như TelosB, Arduino, ESP32), **SBC** (như Raspberry Pi) và **Edge AI Accelerators** (như Jetson Nano, Coral TPU) về tài nguyên, điện năng và bài toán phù hợp.',
    modelAnswer: 'WSN Motes/MCU (Class 0–1) có RAM/Flash rất nhỏ, công suất cực thấp (chạy pin dài hạn), phù hợp đọc cảm biến, điều khiển cơ bản hoặc TinyML nhẹ. SBC (Raspberry Pi, BeagleBone) chạy Linux đầy đủ, RAM hàng trăm MB đến vài GB, có thể làm Gateway cục bộ (Docker, MQTT Broker, Node-RED, InfluxDB). Edge AI Accelerators (NVIDIA Jetson Nano GPU Maxwell 128-core, Google Coral Edge TPU) có bộ tăng tốc chuyên dụng giúp suy luận Computer Vision/Object Detection thời gian thực tại biên nhưng tiêu thụ điện năng và chi phí cao hơn.',
    rubric: [
      { id: 'r1', criterion: 'Nêu đặc điểm và bài toán của WSN Motes/MCU (ít RAM/Flash, tiết kiệm pin, đọc cảm biến).', weightRatio: 0.35, expectedKeywords: ['mcu', 'esp32', 'arduino', 'telosb', 'pin', 'năng lượng thấp', 'cảm biến', 'ram', 'class 0', 'class 1'] },
      { id: 'r2', criterion: 'Nêu đặc điểm và vai trò SBC (Linux, làm Gateway, chạy middleware/Docker).', weightRatio: 0.35, expectedKeywords: ['sbc', 'raspberry', 'linux', 'gateway', 'broker', 'docker', 'node-red'] },
      { id: 'r3', criterion: 'Nêu đặc điểm Edge AI Accelerators (Jetson/Coral, GPU/TPU, tăng tốc thị giác thời gian thực).', weightRatio: 0.3, expectedKeywords: ['jetson', 'coral', 'tpu', 'gpu', 'object detection', 'ai', 'thời gian thực', 'năng lượng cao'] },
    ],
  },
  {
    id: 'demo-ch04-e1',
    sourceId: 'nt532-ch04',
    topicName: 'Chương 4: Nền tảng Mã nguồn mở, TinyML & Edge AI',
    difficulty: 'hard',
    sourceRef: 'Week3_Slides_DangHV',
    question: 'Trình bày **quy trình TinyML End-to-End** từ thu thập dữ liệu đến triển khai OTA an toàn trên vi điều khiển, và giải thích 2 kỹ thuật tối ưu hóa bắt buộc trước khi nạp xuống MCU.',
    modelAnswer: 'Quy trình gồm 3 giai đoạn chính: (1) Data & Training trên PC/Cloud: xác định bài toán & ràng buộc tài nguyên -> thu thập dữ liệu thực -> tiền xử lý (cửa sổ trượt, lọc nhiễu), trích xuất đặc trưng -> huấn luyện mô hình nhẹ. (2) Optimization (bắt buộc): Quantization (giảm từ float32 xuống int8, tiết kiệm ~4x bộ nhớ) và Pruning (cắt tỉa trọng số/nơ-ron dư thừa). (3) Deployment: nhúng vào firmware bằng TFLite Micro (tránh cấp phát bộ nhớ động), chạy vòng lặp Sense -> Preprocess -> Infer -> Act, và cập nhật OTA an toàn bằng phân vùng A/B (A/B partitioning) kèm rollback protection.',
    rubric: [
      { id: 'r1', criterion: 'Trình bày giai đoạn thu thập, tiền xử lý và huấn luyện mô hình trên PC/Cloud.', weightRatio: 0.25, expectedKeywords: ['dữ liệu', 'tiền xử lý', 'cửa sổ trượt', 'lọc nhiễu', 'huấn luyện', 'training'] },
      { id: 'r2', criterion: 'Giải thích đúng kỹ thuật Quantization (float32 sang int8, giảm ~4x bộ nhớ).', weightRatio: 0.25, expectedKeywords: ['quantization', 'lượng tử hóa', 'float32', 'int8', '4x', 'bộ nhớ'] },
      { id: 'r3', criterion: 'Giải thích đúng kỹ thuật Pruning (cắt tỉa trọng số dư thừa).', weightRatio: 0.2, expectedKeywords: ['pruning', 'cắt tỉa', 'trọng số', 'dư thừa'] },
      { id: 'r4', criterion: 'Mô tả triển khai TFLite Micro (vòng lặp Sense-Preprocess-Infer-Act, không cấp phát động) và OTA A/B rollback.', weightRatio: 0.3, expectedKeywords: ['tflite', 'micro', 'cấp phát động', 'ota', 'a/b', 'rollback', 'infer'] },
    ],
  },
  {
    id: 'demo-ch05-e1',
    sourceId: 'nt532-ch05',
    topicName: 'Chương 5: Công nghệ Kết nối Không dây (Wi-Fi, BLE, LPWAN)',
    difficulty: 'medium',
    sourceRef: 'NT532-L3a IoT Wireless Technologies',
    question: 'So sánh **Wi-Fi (802.11)**, **BLE** và **LoRaWAN** dựa trên 3 tiêu chí: băng thông, tầm phủ sóng và tiêu thụ năng lượng. Với mỗi công nghệ, đề xuất 1 ứng dụng IoT thực tế phù hợp.',
    modelAnswer: 'Wi-Fi có băng thông cao (hàng chục–trăm Mbps), tầm phủ ngắn (~30–100 m, riêng HaLow ~1 km), tiêu thụ điện cao -> phù hợp camera IP giám sát hoặc truyền video. BLE có băng thông trung bình/thấp, tầm phủ ngắn (~10–50 m), tiêu thụ điện rất thấp (pin nhiều năm) -> phù hợp vòng đeo sức khỏe, beacon định vị trong nhà. LoRaWAN có băng thông rất thấp (vài trăm bps đến vài chục kbps), tầm phủ rất xa (nhiều km), năng lượng cực thấp (pin ~10 năm) -> phù hợp nông nghiệp thông minh, đồng hồ nước/điện từ xa.',
    rubric: [
      { id: 'r1', criterion: 'Đánh giá đúng Wi-Fi (băng thông cao, tầm ngắn, tốn điện) + ứng dụng phù hợp.', weightRatio: 0.33, expectedKeywords: ['wi-fi', 'wifi', 'băng thông cao', 'năng lượng', 'camera', 'video', 'halow'] },
      { id: 'r2', criterion: 'Đánh giá đúng BLE (tầm ngắn, tiết kiệm pin) + ứng dụng phù hợp.', weightRatio: 0.33, expectedKeywords: ['ble', 'bluetooth', 'wearable', 'đeo tay', 'beacon', 'pin'] },
      { id: 'r3', criterion: 'Đánh giá đúng LoRaWAN (tầm xa nhiều km, băng thông thấp, pin nhiều năm) + ứng dụng phù hợp.', weightRatio: 0.34, expectedKeywords: ['lora', 'lorawan', 'lpwan', 'tầm xa', 'km', 'nông nghiệp', 'đồng hồ', '10 năm'] },
    ],
  },
  {
    id: 'demo-ch06-e1',
    sourceId: 'nt532-ch06',
    topicName: 'Chương 6: Giao thức ZigBee, Bảo mật & Cấp phát Địa chỉ',
    difficulty: 'medium',
    sourceRef: 'NT532-L3b Zigbee',
    question: 'Trình bày 2 cơ chế cấp phát địa chỉ 16-bit trong ZigBee (**Distributed** và **Stochastic**) và giải thích cơ chế bảo mật 3 tầng khóa của ZigBee.',
    modelAnswer: 'ZigBee có 2 cơ chế cấp phát địa chỉ ngắn 16-bit: (1) Distributed Address Assignment sử dụng công thức $S(d)$ (Cskip) dựa trên các tham số cấu hình $(C_m, R_m, L_m)$ để phân chia cố định khối địa chỉ cho từng Router theo độ sâu cây, cho phép định tuyến cây không cần bảng lớn. (2) Stochastic Address Assignment gán ngẫu nhiên địa chỉ 16-bit, có cơ chế phát hiện và xử lý xung đột địa chỉ để mở rộng linh hoạt mạng mesh. Bảo mật ZigBee dùng mã hóa AES-128 với 3 loại khóa: Link Key (bảo vệ giữa 2 node kề/ứng dụng), Network Key (dùng chung toàn mạng ở tầng NWK) và Master Key (làm cơ sở trao đổi khóa ban đầu).',
    rubric: [
      { id: 'r1', criterion: 'Mô tả cơ chế Distributed Address Assignment (công thức S(d)/Cskip theo cây).', weightRatio: 0.35, expectedKeywords: ['distributed', 's(d)', 'cskip', 'phân tán', 'cây', 'cm', 'rm', 'lm'] },
      { id: 'r2', criterion: 'Mô tả cơ chế Stochastic Address Assignment (ngẫu nhiên và xử lý xung đột).', weightRatio: 0.3, expectedKeywords: ['stochastic', 'ngẫu nhiên', 'xung đột', 'collision', 'conflict'] },
      { id: 'r3', criterion: 'Trình bày bảo mật 3 tầng khóa (Link Key, Network Key, Master Key, AES-128).', weightRatio: 0.35, expectedKeywords: ['link key', 'network key', 'master key', 'aes', '128'] },
    ],
  },
  {
    id: 'demo-ch07-e1',
    sourceId: 'nt532-ch07',
    topicName: 'Chương 7: Mạng Lưới Thread & Chuẩn Matter',
    difficulty: 'medium',
    sourceRef: 'Week4-Slides-DangHV-v2',
    question: 'Giải thích vì sao bộ đôi **Thread + Matter** được xem là lời giải cho vấn đề phân mảnh "Tower of Babel" trong Smart Home, đồng thời nêu vai trò của các node trong mạng Thread.',
    modelAnswer: 'Vấn đề "Tower of Babel" xảy ra khi thiết bị mỗi hãng nói một giao thức ứng dụng riêng và phụ thuộc Cloud riêng. Thread giải quyết tầng mạng bằng kiến trúc IP-Native (IPv6/6LoWPAN) trên 802.15.4, tự phục hồi (self-healing) và không có điểm lỗi đơn. Các vai trò trong Thread gồm: Leader (điều phối thông tin định tuyến), Router (chuyển tiếp gói tin mesh), End Device (thiết bị đầu cuối ít tốn pin) và Border Router (cầu nối IPv6 giữa Thread và Wi-Fi/Ethernet). Matter thống nhất tầng ứng dụng trên IPv6 (Wi-Fi/Ethernet/Thread), commissioning qua BLE, ưu tiên điều khiển Local-First và hỗ trợ Multi-Admin dùng chung giữa Google, Apple, Alexa.',
    rubric: [
      { id: 'r1', criterion: 'Giải thích bài toán phân mảnh "Tower of Babel" và triết lý Local-First/IP-Native.', weightRatio: 0.25, expectedKeywords: ['tower of babel', 'phân mảnh', 'local-first', 'ip-native', 'ipv6'] },
      { id: 'r2', criterion: 'Nêu đúng 4 vai trò mạng Thread (Leader, Router, End Device, Border Router).', weightRatio: 0.4, expectedKeywords: ['leader', 'router', 'end device', 'border router', 'self-healing', '6lowpan'] },
      { id: 'r3', criterion: 'Giải thích vai trò tầng ứng dụng Matter (BLE commissioning, Multi-Admin).', weightRatio: 0.35, expectedKeywords: ['matter', 'multi-admin', 'ble', 'commissioning', 'google', 'apple', 'alexa'] },
    ],
  },
  {
    id: 'demo-ch08-e1',
    sourceId: 'nt532-ch08',
    topicName: 'Chương 8: Giao thức Truyền Thông điệp (MQTT, CoAP, AMQP, DDS, Kafka)',
    difficulty: 'hard',
    sourceRef: 'Week5_Messaging Protocols in IoT-Oct06',
    question: 'Thiết kế chuỗi giao thức truyền thông điệp **Device → Gateway → Cloud Backend** cho một nhà máy công nghiệp gồm 500 cảm biến hạn chế tài nguyên. So sánh lý do chọn **MQTT** và **CoAP** ở tầng thiết bị.',
    modelAnswer: 'Chuỗi kiến trúc điển hình: CoAP/MQTT (Thiết bị) → MQTT/AMQP hoặc Sparkplug B (Gateway) → Kafka/HTTP (Cloud Backend). Ở tầng thiết bị, CoAP phù hợp node siêu hạn chế vì chạy UDP (4-byte header), RESTful, hỗ trợ Observe/Block-wise/OSCORE và LwM2M. MQTT phù hợp kết nối liên tục cần Pub/Sub linh hoạt (topic wildcards `+/ #`), header tối thiểu 2 byte trên TCP, có QoS 0/1/2, Retained message và LWT (phát hiện offline sau 1.5×keep-alive). Ở Gateway dùng MQTT 5.0 (Shared Subscriptions `$share/...`) hoặc Sparkplug B (chuẩn hóa Unified Namespace IIoT) hay AMQP (hàng đợi bền vững). Tầng Cloud dùng Kafka để lưu luồng dữ liệu phân tán lớn.',
    rubric: [
      { id: 'r1', criterion: 'Đề xuất đúng chuỗi kiến trúc 3 tầng (CoAP/MQTT -> MQTT/AMQP -> Kafka/HTTP).', weightRatio: 0.3, expectedKeywords: ['gateway', 'cloud', 'kafka', 'amqp', 'sparkplug', 'chuỗi'] },
      { id: 'r2', criterion: 'Phân tích ưu điểm CoAP (UDP, 4 byte, REST, CON/NON, Observe/LwM2M).', weightRatio: 0.35, expectedKeywords: ['coap', 'udp', '4 byte', 'con', 'non', 'observe', 'lwm2m', 'dtls'] },
      { id: 'r3', criterion: 'Phân tích ưu điểm MQTT (TCP, 2 byte, Pub/Sub, QoS, Retained, LWT, MQTT 5).', weightRatio: 0.35, expectedKeywords: ['mqtt', 'tcp', '2 byte', 'qos', 'retained', 'lwt', 'pub/sub', 'wildcard'] },
    ],
  },
  {
    id: 'demo-ch09a-e1',
    sourceId: 'nt532-ch09a',
    topicName: 'Chương 9A: Chỉ số Hiệu năng IoT – Phần 1 (Continuum & Tầng Mạng)',
    difficulty: 'hard',
    sourceRef: 'Week6_Performance_Metrics_IoT_part01',
    question: 'Phân tích sự khác nhau giữa **Throughput** và **Goodput**, đồng thời giải thích 4 thành phần của độ trễ đầu cuối $L_{e2e}$ và cách tránh sai số đồng hồ (clock skew) khi đo độ trễ.',
    modelAnswer: 'Throughput đo tổng số bit/byte truyền qua liên kết trên đơn vị thời gian (gồm cả header, gói truyền lại, gói hỏng/trễ). Goodput chỉ tính các byte dữ liệu ứng dụng hữu ích đến đích đúng hạn và không trùng lặp. Độ trễ đầu cuối $L_{e2e} = \\sum(L_{prop} + L_{trans} + L_{queue} + L_{proc})$ gồm trễ lan truyền, trễ truyền gói, trễ xếp hàng và trễ xử lý. Đo độ trễ 1 chiều giữa hai máy khác nhau dễ dính sai số lệch đồng hồ (clock skew); thực tế cần đồng bộ đồng hồ (NTP/PTP), đo RTT chia đôi khi kênh đối xứng, hoặc đo cùng 1 máy tại điểm phát và điểm nhận.',
    rubric: [
      { id: 'r1', criterion: 'Phân biệt chính xác Throughput và Goodput (loại bỏ header, retransmission, gói trễ).', weightRatio: 0.3, expectedKeywords: ['throughput', 'goodput', 'hữu ích', 'header', 'truyền lại', 'deadline'] },
      { id: 'r2', criterion: 'Liệt kê đầy đủ 4 thành phần của $L_{e2e}$ (prop, trans, queue, proc).', weightRatio: 0.4, expectedKeywords: ['prop', 'trans', 'queue', 'proc', 'lan truyền', 'xếp hàng', 'xử lý'] },
      { id: 'r3', criterion: 'Giải thích cách xử lý lỗi lệch đồng hồ (NTP/PTP, RTT hoặc đo cùng 1 máy).', weightRatio: 0.3, expectedKeywords: ['clock skew', 'lệch đồng hồ', 'rtt', 'ntp', 'ptp', 'cùng 1 máy', 'một máy'] },
    ],
  },
  {
    id: 'demo-ch09b-e1',
    sourceId: 'nt532-ch09b',
    topicName: 'Chương 9B: Chỉ số Hiệu năng IoT – Phần 2 (Tính toán, Ứng dụng & Novel Metrics)',
    difficulty: 'hard',
    sourceRef: 'Week6_Performance_Metrics_IoT_part02',
    question: 'Giải thích ý nghĩa của **Age of Information (AoI)** ("nhanh không có nghĩa là tươi"), **Data Locality Index (DLI)** và nêu ít nhất **4 trong 6 lỗi đo lường cần tránh** khi đánh giá hệ thống IoT Continuum.',
    modelAnswer: 'Age of Information (AoI) đo khoảng thời gian trôi qua kể từ thời điểm tạo mẫu dữ liệu mới nhất hiện có ở phía nhận; với chu kỳ gửi đều, $\\text{AoI} \\approx \\text{delay} + \\text{period}/2$. Gói tin đi rất nhanh (latency thấp) nhưng gửi quá thưa thì thông tin vẫn cũ. Data Locality Index (DLI) đo mức độ gần giữa nơi thực thi xử lý và nguồn sinh dữ liệu (xử lý gần biên giúp giảm truyền xa, tăng riêng tư và giảm trễ). 6 lỗi đo lường cần tránh gồm: (1) Lệch đồng hồ (Clock skew), (2) Chỉ báo cáo giá trị trung bình, (3) Không bỏ giai đoạn khởi động (warm-up), (4) Trộn lẫn định nghĩa chỉ số, (5) Hiệu ứng quan sát (observer effect), và (6) Môi trường thực nghiệm không kiểm soát.',
    rubric: [
      { id: 'r1', criterion: 'Giải thích đúng AoI và công thức xấp xỉ $\\text{delay} + \\text{period}/2$.', weightRatio: 0.35, expectedKeywords: ['aoi', 'age of information', 'độ tươi', 'period', 'delay', 'tươi'] },
      { id: 'r2', criterion: 'Giải thích đúng Data Locality Index (DLI).', weightRatio: 0.25, expectedKeywords: ['dli', 'data locality', 'gần', 'biên', 'nguồn dữ liệu'] },
      { id: 'r3', criterion: 'Nêu ít nhất 4 lỗi đo lường cần tránh (clock skew, mean, warm-up, observer effect...).', weightRatio: 0.4, expectedKeywords: ['clock skew', 'trung bình', 'warm-up', 'khởi động', 'observer effect', 'định nghĩa', 'môi trường'] },
    ],
  },
  {
    id: 'demo-ch10-e1',
    sourceId: 'nt532-ch10',
    topicName: 'Chương 10: Yêu cầu & Đề tài Đồ án NT532',
    difficulty: 'medium',
    sourceRef: 'NT532_R12_Project_Topics_Sep22',
    question: 'Hãy đề xuất thiết kế một đồ án IoT nhỏ (gợi ý theo 1 trong 10 nhóm đề tài NT532) đảm bảo **5 thành phần bắt buộc**, bảng thiết kế MQTT cơ bản (Topic/QoS/Retain/LWT) và kế hoạch kiểm thử thực nghiệm.',
    modelAnswer: 'Ví dụ đề tài Giám sát chất lượng không khí & tự động bật quạt lọc phòng học (Environmental Monitoring / Smart Campus): (1) Sensing/Actuation: ESP32 + cảm biến nhiệt ẩm/CO2/bụi PM2.5 + Relay quạt. (2) Connectivity: Wi-Fi 2.4 GHz. (3) Data Pipeline: Mosquitto MQTT Broker trên Raspberry Pi (Docker) + Node-RED + InfluxDB. (4) User Interface: Grafana Dashboard + cảnh báo Telegram/email. (5) Basic Logic: nếu PM2.5 hoặc CO2 vượt ngưỡng 1000 ppm thì tự động bật Relay quạt. Thiết kế MQTT: topic `campus/roomA101/telemetry` (QoS 0 hoặc 1, Retain false), `campus/roomA101/status` (QoS 1, Retain true, LWT "offline"). Thực nghiệm đo 300 bản tin với `tc netem` giả lập mạng lỗi và Wireshark đo byte/overhead cho 6 Metric Cards (2/tầng).',
    rubric: [
      { id: 'r1', criterion: 'Đáp ứng đủ 5 thành phần bắt buộc (Sensing/Actuation, Connectivity, Pipeline, UI, Basic Logic).', weightRatio: 0.4, expectedKeywords: ['esp32', 'relay', 'cảm biến', 'wi-fi', 'lora', 'mqtt', 'grafana', 'node-red', 'ngưỡng', 'logic'] },
      { id: 'r2', criterion: 'Thiết kế rõ Topic, QoS, Retain và LWT cho MQTT.', weightRatio: 0.3, expectedKeywords: ['topic', 'qos', 'retain', 'lwt', 'offline'] },
      { id: 'r3', criterion: 'Có kế hoạch thực nghiệm kiểm thử (6 Metric Cards, ~300 bản tin, tc netem / Wireshark).', weightRatio: 0.3, expectedKeywords: ['metric card', '300', 'tc netem', 'wireshark', 'p95', 'p99', 'thực nghiệm'] },
    ],
  },
];

function normalizeVietnamese(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9./+\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function generateDemoExam(config, selectedSources) {
  const sourceIds = new Set(selectedSources.map((s) => s.id));
  const mcqCount = Math.max(0, Math.min(30, Number(config.mcqCount ?? 6)));
  const essayCount = Math.max(0, Math.min(10, Number(config.essayCount ?? 2)));
  const difficulty = config.difficulty || 'mixed';

  let mcqPool = DEMO_MCQS.filter((q) => sourceIds.has(q.sourceId));
  let essayPool = DEMO_ESSAYS.filter((q) => sourceIds.has(q.sourceId));

  // If user selected only uploaded custom sources not in demo bank, fallback to all demo questions with a clear note
  let fallbackNotice = null;
  if (mcqPool.length === 0 && essayPool.length === 0) {
    mcqPool = [...DEMO_MCQS];
    essayPool = [...DEMO_ESSAYS];
    fallbackNotice =
      'Tài liệu bạn chọn chưa có trong ngân hàng Demo có sẵn. Hệ thống tạm dùng câu hỏi chuẩn NT532. Nhập Gemini API Key để tạo đề bám sát 100% tài liệu tải lên.';
  }

  // Prefer matching difficulty while ensuring enough questions
  if (difficulty !== 'mixed') {
    const prefMcq = mcqPool.filter((q) => q.difficulty === difficulty);
    const otherMcq = mcqPool.filter((q) => q.difficulty !== difficulty);
    mcqPool = [...shuffleArray(prefMcq), ...shuffleArray(otherMcq)];

    const prefEssay = essayPool.filter((q) => q.difficulty === difficulty);
    const otherEssay = essayPool.filter((q) => q.difficulty !== difficulty);
    essayPool = [...shuffleArray(prefEssay), ...shuffleArray(otherEssay)];
  } else {
    mcqPool = shuffleArray(mcqPool);
    essayPool = shuffleArray(essayPool);
  }

  // Interleave proportionally by sourceId so multi-chapter exams cover diverse chapters
  const pickDiverse = (pool, count) => {
    if (count <= 0 || pool.length === 0) return [];
    const bySource = new Map();
    for (const q of pool) {
      if (!bySource.has(q.sourceId)) bySource.set(q.sourceId, []);
      bySource.get(q.sourceId).push(q);
    }
    const queues = [...bySource.values()];
    const picked = [];
    let round = 0;
    while (picked.length < count && round < pool.length + 5) {
      let addedInRound = false;
      for (const qList of queues) {
        if (qList.length > 0 && picked.length < count) {
          picked.push(qList.shift());
          addedInRound = true;
        }
      }
      if (!addedInRound) break;
      round += 1;
    }
    return picked;
  };

  const selectedMcq = pickDiverse(mcqPool, mcqCount).map((q, idx) => ({
    ...q,
    id: `${q.id}-${idx + 1}`,
    options: q.options.map((opt) => ({ ...opt })),
  }));

  const selectedEssay = pickDiverse(essayPool, essayCount).map((q, idx) => ({
    ...q,
    id: `${q.id}-${idx + 1}`,
    rubric: q.rubric.map((r) => ({ ...r })),
  }));

  const warnings = [];
  if (fallbackNotice) warnings.push(fallbackNotice);
  if (selectedMcq.length < mcqCount) {
    warnings.push(
      `Ngân hàng Demo cho phạm vi đã chọn có tối đa ${selectedMcq.length} câu trắc nghiệm (bạn yêu cầu ${mcqCount}). Hãy chọn thêm chương hoặc kết nối Gemini API.`
    );
  }
  if (selectedEssay.length < essayCount) {
    warnings.push(
      `Ngân hàng Demo cho phạm vi đã chọn có tối đa ${selectedEssay.length} câu tự luận (bạn yêu cầu ${essayCount}). Hãy chọn thêm chương hoặc kết nối Gemini API.`
    );
  }

  return {
    title: config.title || 'Đề Kiểm Tra Môn NT532 – Công nghệ IoT Nâng cao',
    examType: config.examType || 'regular',
    durationMinutes: Number(config.durationMinutes || 30),
    difficulty,
    sourceIds: selectedSources.map((s) => s.id),
    sourceNames: selectedSources.map((s) => s.chapterTitle || s.name),
    engineUsed: 'demo',
    engineLabel: 'Ngân hàng Demo NT532 (Offline)',
    warnings,
    createdAt: new Date().toISOString(),
    mcqQuestions: selectedMcq,
    essayQuestions: selectedEssay,
  };
}

export function gradeEssayOffline(question, studentAnswer) {
  const rawAnswer = String(studentAnswer || '').trim();
  const maxPoints = round2(question.maxPoints || 0);
  const rubric = Array.isArray(question.rubric) ? question.rubric : [];

  if (!rawAnswer) {
    return {
      questionId: question.id,
      order: question.order,
      sourceId: question.sourceId,
      topicName: question.topicName,
      question: question.question,
      studentAnswer: '',
      modelAnswer: question.modelAnswer || '',
      earnedPoints: 0,
      maxPoints,
      overallFeedback: 'Chưa có câu trả lời. Bạn nhận 0 điểm cho câu này.',
      graderType: 'offline',
      rubricEvaluation: rubric.map((r) => ({
        id: r.id,
        criterion: r.criterion,
        maxPoints: round2(r.points),
        earnedPoints: 0,
        status: 'missing',
        feedback: 'Chưa trình bày ý này.',
      })),
    };
  }

  const lower = rawAnswer.toLowerCase();
  const folded = normalizeVietnamese(rawAnswer);
  const wordCount = rawAnswer.split(/\s+/).filter(Boolean).length;

  let totalEarned = 0;
  const rubricEvaluation = rubric.map((item) => {
    const itemMax = round2(item.points);
    const keywords = Array.isArray(item.expectedKeywords) ? item.expectedKeywords : [];

    let status = 'missing';
    let ratio = 0;
    let feedback = '';

    if (keywords.length > 0) {
      const matched = keywords.filter((kw) => {
        const kwLower = String(kw).toLowerCase().trim();
        const kwFolded = normalizeVietnamese(kw);
        return (kwLower && lower.includes(kwLower)) || (kwFolded && folded.includes(kwFolded));
      });

      const matchRatio = matched.length / keywords.length;
      if (matched.length >= 2 && matchRatio >= 0.35) {
        status = 'full';
        ratio = 1;
        feedback = `Đạt đủ ý (khớp từ khóa trọng tâm: ${matched.slice(0, 4).join(', ')}).`;
      } else if (matched.length >= 1) {
        status = 'partial';
        ratio = 0.5;
        feedback = `Đạt một phần (đã đề cập: ${matched.join(', ')}; nên bổ sung chi tiết để đạt trọn điểm).`;
      } else {
        status = 'missing';
        ratio = 0;
        feedback = `Chưa thấy từ khóa/ý chính cho tiêu chí này (gợi ý: ${keywords.slice(0, 3).join(', ')}).`;
      }
    } else if (wordCount >= 40) {
      status = 'partial';
      ratio = 0.5;
      feedback = 'Chế độ chấm Offline chưa có từ khóa cụ thể; tạm ghi nhận 50% điểm do có trình bày nội dung.';
    } else {
      status = 'missing';
      ratio = 0;
      feedback = 'Nội dung còn quá ngắn so với tiêu chí.';
    }

    const earned = round2(itemMax * ratio);
    totalEarned += earned;
    return {
      id: item.id,
      criterion: item.criterion,
      maxPoints: itemMax,
      earnedPoints: earned,
      status,
      feedback,
    };
  });

  const clampedTotal = Math.min(maxPoints, round2(totalEarned));
  const hitCount = rubricEvaluation.filter((r) => r.status === 'full').length;
  const partialCount = rubricEvaluation.filter((r) => r.status === 'partial').length;

  return {
    questionId: question.id,
    order: question.order,
    sourceId: question.sourceId,
    topicName: question.topicName,
    question: question.question,
    studentAnswer: rawAnswer,
    modelAnswer: question.modelAnswer || '',
    earnedPoints: clampedTotal,
    maxPoints,
    graderType: 'offline',
    overallFeedback: `Chấm tự động theo barem từ khóa (Offline): đạt đủ ${hitCount}/${rubric.length} ý, đạt một phần ${partialCount} ý. Kết nối Gemini API để chấm hiểu ngữ nghĩa sâu hơn.`,
    rubricEvaluation,
  };
}
