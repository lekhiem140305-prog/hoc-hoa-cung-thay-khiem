export interface HydrocarbonExperimentCard {
  id: string;
  cardNumber: number;
  lessonId: number;
  groupId?: string;
  groupTitle?: string;
  title: string;
  pageRef: string;
  isVideoObservationOnly?: boolean;
  safetyNote?: string;
  predictionQuestion: string;
  setup: string;
  observationSteps: string[];
  youtubeId: string;
  youtubeUrl: string;
  videoSourceNote?: string;
  observationPrompt: string;
  hasTwoRowTable?: boolean;
  comparison: {
    sgkObservation: string;
    clipNote?: string;
    explanation: string;
    equations: string[];
    equationNote?: string;
    takeaway: string;
    exploreMore?: {
      label: string;
      pageRef: string;
      content: string;
      disclaimer: string;
    };
  };
}

export interface HydrocarbonComparisonRow {
  cardId: string;
  cardNumber: number;
  lessonId: number;
  lessonLabel: string;
  experimentName: string;
  pageRef: string;
  reagentAndCondition: string;
  hydrocarbonClass: string;
  observedPhenomenon: string;
  keyEquationOrResult: string;
}

export const HYDROCARBON_EXPERIMENTS: HydrocarbonExperimentCard[] = [
  // ================= BÀI 15: ALKANE (3 THẺ) =================
  {
    id: 'exp-15-1',
    cardNumber: 1,
    lessonId: 15,
    title: 'Bromine hóa hexane',
    pageRef: 'Trang 86',
    predictionQuestion:
      'Nếu lớp nước nhạt màu ngay sau khi lắc, đã đủ căn cứ nói có phản ứng thế chưa?',
    setup: 'Ống nghiệm, cốc nước ấm, hexane, nước bromine.',
    observationSteps: [
      'Quan sát qua video màu sắc và vị trí phân lớp của hexane và nước bromine trong ống nghiệm trước khi lắc.',
      'Theo dõi sự thay đổi màu sắc ở lớp trên và lớp dưới ngay sau khi lắc nhẹ rồi để yên ống nghiệm.',
      'Tiếp tục quan sát màu sắc của lớp chất lỏng có màu khi làm ấm ống nghiệm (hoặc chiếu sáng) để phân biệt sự chuyển lớp của Br₂ với sự tiêu hao Br₂.',
    ],
    youtubeId: 'xNd_hHpmUB4',
    youtubeUrl: 'https://www.youtube.com/watch?v=xNd_hHpmUB4',
    observationPrompt:
      'Ghi lại màu sắc từng lớp ở 3 thời điểm: (1) trước khi lắc, (2) ngay sau khi lắc và (3) sau khi làm ấm.',
    comparison: {
      sgkObservation:
        'Theo SGK: Ban đầu hexane không màu nổi ở lớp trên, nước bromine màu vàng cam ở lớp dưới. Khi lắc, Br₂ phân bố ưu tiên vào hexane khiến lớp trên có màu, lớp nước dưới nhạt màu. Khi làm ấm (hoặc chiếu sáng), màu bromine nhạt dần do phản ứng thế xảy ra.',
      clipNote:
        'Tách bạch giữa hiện tượng nhìn thấy ngay sau khi lắc (chuyển lớp vật lí) và hiện tượng khi làm ấm/chiếu sáng (tiêu hao Br₂). Nếu clip chỉ quay rõ một phần thao tác, đối chiếu thêm diễn biến đầy đủ theo mô tả SGK.',
      explanation:
        'Chưa đủ căn cứ khẳng định phản ứng thế nếu chỉ thấy lớp nước nhạt màu ngay sau khi lắc: lúc này Br₂ chuyển từ lớp nước sang lớp hexane do tan tốt hơn trong dung môi hữu cơ. Chỉ khi làm ấm hoặc chiếu sáng, màu Br₂ giảm dần do Br₂ bị tiêu hao trong phản ứng thế một nguyên tử H (C₆H₁₃Br biểu diễn chung các sản phẩm monobromine).',
      equations: ['C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr  (đun ấm hoặc chiếu sáng)'],
      takeaway:
        'Phân biệt sự chuyển lớp vật lí của Br₂ khi lắc với sự tiêu hao Br₂ trong phản ứng thế đặc trưng của alkane.',
    },
  },
  {
    id: 'exp-15-2',
    cardNumber: 2,
    lessonId: 15,
    groupId: 'hexane-oxidation',
    groupTitle: 'Phản ứng oxi hoá hexane',
    title: 'Hexane với dung dịch KMnO₄',
    pageRef: 'Trang 88',
    predictionQuestion: 'Sau khi lắc rồi để yên, màu tím nằm ở lớp nào?',
    setup: 'Ống nghiệm, hexane, dung dịch KMnO₄ 1%.',
    observationSteps: [
      'Quan sát qua video màu sắc ban đầu của hexane và dung dịch KMnO₄ 1% khi cho vào cùng ống nghiệm.',
      'Theo dõi quá trình lắc ống nghiệm rồi đặt yên để các chất lỏng tách lớp.',
      'Xác định số lớp chất lỏng, vị trí (lớp trên / lớp dưới) và màu sắc của từng lớp sau khi để yên.',
    ],
    youtubeId: 'xRdqLRVT1No',
    youtubeUrl: 'https://www.youtube.com/watch?v=xRdqLRVT1No',
    observationPrompt:
      'Ghi rõ: Có mấy lớp chất lỏng? Lớp trên là chất gì, màu gì? Lớp dưới là chất gì, màu gì? Màu tím có mất không?',
    comparison: {
      sgkObservation:
        'Theo SGK: Sau khi lắc rồi để yên, hỗn hợp tách thành 2 lớp rõ rệt: lớp hexane không màu ở phía trên, lớp nước chứa KMnO₄ màu tím nằm ở phía dưới. Màu tím của dung dịch KMnO₄ không bị mất.',
      explanation:
        'Hexane là alkane chỉ có các liên kết đơn bền vững, không tan trong nước và nhẹ hơn nước nên nổi lên trên. Trong điều kiện thường của phép thử, hexane trơ về mặt hóa học và không làm mất màu dung dịch thuốc tím KMnO₄.',
      equations: [],
      equationNote: 'Không xảy ra phản ứng hóa học trong điều kiện phép thử — không viết phương trình phản ứng.',
      takeaway:
        'Trong điều kiện thường, alkane (hexane) không làm mất màu dung dịch KMnO₄ và tách thành lớp không màu ở phía trên.',
    },
  },
  {
    id: 'exp-15-3',
    cardNumber: 3,
    lessonId: 15,
    groupId: 'hexane-oxidation',
    groupTitle: 'Phản ứng oxi hoá hexane',
    title: 'Đốt cháy hexane',
    pageRef: 'Trang 88',
    predictionQuestion:
      'Dấu hiệu nào quan sát trực tiếp được, sản phẩm nào suy ra từ phương trình?',
    setup: 'Bát sứ nhỏ, que đóm, hexane.',
    observationSteps: [
      'Quan sát trạng thái chất lỏng hexane trong bát sứ trước khi châm lửa bằng que đóm.',
      'Theo dõi màu sắc của ngọn lửa khi hexane cháy trong không khí.',
      'Phân biệt dấu hiệu nhìn thấy trực tiếp trong video với các sản phẩm phản ứng được suy ra từ phương trình hoá học.',
    ],
    youtubeId: 'okEj3Z2I5lg',
    youtubeUrl: 'https://www.youtube.com/watch?v=okEj3Z2I5lg',
    observationPrompt:
      'Nêu màu ngọn lửa em quan sát trực tiếp được và phân biệt với các sản phẩm không nhìn thấy trực tiếp trong thí nghiệm này.',
    comparison: {
      sgkObservation:
        'Theo SGK: Hexane dễ bắt cháy, cháy với ngọn lửa màu vàng và toả nhiệt.',
      clipNote:
        'Ngọn lửa màu vàng (và khói/nhiệt nếu thấy) là dấu hiệu quan sát trực tiếp. Không dùng màu ngọn lửa làm bằng chứng duy nhất để khẳng định có CO₂ và H₂O nếu không có phép thử thu sản phẩm kèm theo.',
      explanation:
        'Khi đốt cháy hoàn toàn trong đủ oxygen, alkane bị oxi hóa tạo CO₂ và H₂O. Mở rộng theo câu hỏi SGK: nếu thiếu oxygen và sản phẩm chứa carbon được giả thiết là CO thì tạo CO và H₂O (CO₂, CO, H₂O được biểu diễn qua phương trình hóa học).',
      equations: [
        'Cháy hoàn toàn: 2C₆H₁₄ + 19O₂ → 12CO₂ + 14H₂O',
        'Thiếu oxygen (giả thiết tạo CO): 2C₆H₁₄ + 13O₂ → 12CO + 14H₂O',
      ],
      takeaway:
        'Hexane cháy với ngọn lửa màu vàng (quan sát trực tiếp); sản phẩm CO₂, H₂O (hoặc CO khi thiếu O₂) được xác định theo phương trình phản ứng oxi hóa.',
    },
  },

  // ================= BÀI 16: HYDROCARBON KHÔNG NO (2 THẺ) =================
  {
    id: 'exp-16-4',
    cardNumber: 4,
    lessonId: 16,
    title: 'Điều chế và thử tính chất của ethylene',
    pageRef: 'Trang 99',
    predictionQuestion: 'Làm thế nào phân biệt hai phép thử đều có hiện tượng mất màu?',
    setup:
      'Theo Hình 16.5 SGK: bình điều chế chứa ethanol, H₂SO₄ đặc và đá bọt; bình rửa khí NaOH; ống dẫn khí; các ống nghiệm chứa thuốc thử (nước bromine, dung dịch KMnO₄ loãng) hoặc đầu đốt.',
    observationSteps: [
      'Lần theo đường đi của khí trên video/sơ đồ Hình 16.5: từ bình điều chế qua bình rửa khí NaOH tới các ống thuốc thử và đầu đốt.',
      'Ở từng phép thử (nước bromine và dung dịch KMnO₄ loãng), ghi riêng màu ban đầu, sự đổi màu và chất rắn xuất hiện (nếu có).',
      'Quan sát phần đốt khí ở đầu ống dẫn để ghi hiện tượng cháy. (Nếu clip thiếu cảnh nào, đối chiếu phần mô tả theo SGK ở mục đối chiếu bên dưới).',
    ],
    youtubeId: 'lUbu8zZ7RSs',
    youtubeUrl: 'https://www.youtube.com/watch?v=lUbu8zZ7RSs',
    observationPrompt:
      'Ghi riêng từng phép thử: (1) Nước bromine đổi màu thế nào? (2) KMnO₄ đổi màu thế nào, có xuất hiện chất rắn không? (3) Hiện tượng khi đốt khí?',
    comparison: {
      sgkObservation:
        'Theo SGK (Hình 16.5): Đun nóng ethanol với H₂SO₄ đặc sinh khí ethylene, đi qua bình rửa khí NaOH để loại tạp chất acid. Khi dẫn khí qua nước bromine: dung dịch nhạt rồi mất màu. Khi dẫn qua KMnO₄ loãng: màu tím mất màu và xuất hiện kết tủa (chất rắn) MnO₂ màu nâu đen. Khi đốt ở đầu ống dẫn: khí cháy tạo ngọn lửa sáng.',
      clipNote:
        'Nếu đoạn video không quay đủ cả hai thuốc thử và phần đốt cháy, hãy tách rõ phần em nhìn thấy trong clip với phần mô tả bổ sung theo SGK ở ô này.',
      explanation:
        'Dù cả hai phép thử đều mất màu, ta phân biệt được nhờ dấu hiệu kèm theo: nước bromine chỉ mất màu tạo dung dịch đồng nhất (phản ứng cộng), còn dung dịch KMnO₄ loãng mất màu tím đồng thời xuất hiện kết tủa MnO₂ màu nâu (phản ứng oxi hoá).',
      equations: [
        'Điều chế: C₂H₅OH → C₂H₄ + H₂O  (H₂SO₄ đặc, đun nóng)',
        'Cộng bromine: CH₂=CH₂ + Br₂ → BrCH₂–CH₂Br',
        'Oxi hóa bởi KMnO₄: 3C₂H₄ + 2KMnO₄ + 4H₂O → 3HOCH₂CH₂OH + 2MnO₂↓ + 2KOH',
        'Cháy hoàn toàn: C₂H₄ + 3O₂ → 2CO₂ + 2H₂O',
      ],
      takeaway:
        'Cả nước bromine và KMnO₄ loãng đều mất màu với ethylene, nhưng phép thử KMnO₄ có thêm kết tủa MnO₂ màu nâu.',
    },
  },
  {
    id: 'exp-16-5',
    cardNumber: 5,
    lessonId: 16,
    title: 'Điều chế và thử tính chất của acetylene',
    pageRef: 'Trang 99–100',
    predictionQuestion:
      'Có thể dùng riêng nước bromine để phân biệt ethylene và acetylene không?',
    setup:
      'Dựa vào Hình 16.6 SGK: bình có nhánh, phễu nhỏ giọt, ống dẫn, bình rửa khí, đất đèn chứa CaC₂, nước, nước bromine và dung dịch KMnO₄ loãng.',
    observationSteps: [
      'Theo dõi sự thoát khí ngay khi nhỏ nước từ phễu nhỏ giọt tiếp xúc với đất đèn (CaC₂).',
      'Đối chiếu màu sắc của từng ống thuốc thử (nước bromine và dung dịch KMnO₄ loãng) trước và sau khi dẫn khí acetylene đi qua.',
      'Quan sát ngọn lửa khi đốt khí acetylene ở đầu ống dẫn.',
    ],
    youtubeId: 'HW4T0iMVvXE',
    youtubeUrl: 'https://www.youtube.com/watch?v=HW4T0iMVvXE',
    observationPrompt:
      'Ghi lại hiện tượng thoát khí từ CaC₂, sự thay đổi màu ở ống nước bromine, ống KMnO₄ và hiện tượng cháy ở đầu ống.',
    comparison: {
      sgkObservation:
        'Theo SGK (Hình 16.6): Khi nước tiếp xúc đất đèn CaC₂, phản ứng sinh khí ngay lập tức. Khí acetylene làm mất màu nước bromine và làm mất màu dung dịch thuốc tím KMnO₄ loãng. Khi đốt ở đầu ống dẫn, khí cháy sáng.',
      explanation:
        'Kết luận cho câu hỏi dự đoán: KHÔNG thể dùng riêng nước bromine để phân biệt ethylene và acetylene vì cả hai khí đều chứa liên kết bội và đều làm mất màu nước bromine (acetylene cộng tối đa 2 phân tử Br₂ khi Br₂ dư). Ngoài ra acetylene cũng bị oxi hoá làm mất màu dung dịch KMnO₄ loãng.',
      equations: [
        'Điều chế: CaC₂ + 2H₂O → C₂H₂ + Ca(OH)₂',
        'Cộng Br₂ dư: HC≡CH + 2Br₂ → CHBr₂–CHBr₂',
        'Cháy hoàn toàn: 2C₂H₂ + 5O₂ → 4CO₂ + 2H₂O',
      ],
      takeaway:
        'Cả ethylene và acetylene đều làm mất màu nước bromine và KMnO₄ nên riêng nước bromine chưa phân biệt được hai khí này.',
      exploreMore: {
        label: 'Khám phá thêm',
        pageRef: 'Trang 98',
        content:
          'Để phân biệt acetylene (alk-1-yne có liên kết ba đầu mạch) với ethylene, có thể liên kết tới kiến thức trang 98: dẫn khí qua dung dịch AgNO₃/NH₃, acetylene tạo kết tủa vàng nhạt (HC≡CH + 2AgNO₃ + 2NH₃ → AgC≡CAg↓ + 2NH₄NO₃), còn ethylene không phản ứng.',
        disclaimer:
          'Lưu ý: Đây là ví dụ nhận biết alkyne đầu mạch ở trang 98, KHÔNG phải một bước của thí nghiệm Hình 16.6.',
      },
    },
  },

  // ================= BÀI 17: ARENE (3 THẺ — QUAN SÁT QUA VIDEO) =================
  {
    id: 'exp-17-6',
    cardNumber: 6,
    lessonId: 17,
    title: 'Nghiên cứu phản ứng nitro hóa benzene',
    pageRef: 'Trang 105',
    isVideoObservationOnly: true,
    safetyNote:
      'Quan sát qua video — học sinh không tự thao tác trực tiếp với benzene, HNO₃ đặc và H₂SO₄ đặc.',
    predictionQuestion: 'Sau khi rửa với nước, sản phẩm hữu cơ nằm ở đâu?',
    setup:
      'Hóa chất: benzene, HNO₃ đặc, H₂SO₄ đặc. (SGK minh họa bình cầu có sinh hàn và phễu chiết; video thực hiện bằng ống nghiệm).',
    observationSteps: [
      'Quan sát qua video trạng thái hỗn hợp acid (HNO₃ đặc, H₂SO₄ đặc) và benzene khi được gia nhiệt.',
      'Theo dõi thao tác đổ hỗn hợp sau phản ứng vào nước để rửa sản phẩm; phân biệt giai đoạn rửa nước này với hỗn hợp acid ban đầu.',
      'Quan sát màu sắc, trạng thái (chất lỏng dạng dầu) và vị trí (lớp trên hay lớp dưới) của sản phẩm hữu cơ khi tách với nước.',
    ],
    youtubeId: '0We4hrD-FiM',
    youtubeUrl: 'https://www.youtube.com/watch?v=0We4hrD-FiM',
    observationPrompt:
      'Mô tả màu sắc, trạng thái và vị trí (lớp trên hay lớp dưới) của sản phẩm hữu cơ sau khi rửa với nước.',
    comparison: {
      sgkObservation:
        'Theo SGK & video: Sau khi phản ứng và rửa với nước, sản phẩm hữu cơ là chất lỏng dạng dầu, màu vàng nhạt lắng ở lớp dưới (khác với lớp hỗn hợp acid ban đầu trước khi đổ vào nước).',
      clipNote:
        'Lưu ý dụng cụ: SGK minh họa hệ bình cầu có ống sinh hàn và phễu chiết, trong khi video minh họa trực quan trong ống nghiệm.',
      explanation:
        'Nitrobenzene (C₆H₅NO₂) sinh ra ít tan trong nước và có khối lượng riêng lớn hơn nước nên chìm xuống lớp dưới khi rửa/tách với nước.',
      equations: ['C₆H₆ + HNO₃ → C₆H₅NO₂ + H₂O  (H₂SO₄ đặc, gia nhiệt)'],
      takeaway:
        'Một nguyên tử H trên vòng benzene được thay thế bằng nhóm –NO₂ tạo thành nitrobenzene nặng hơn nước (nằm ở lớp dưới khi rửa với nước).',
    },
  },
  {
    id: 'exp-17-7',
    cardNumber: 7,
    lessonId: 17,
    title: 'Nghiên cứu phản ứng cộng chlorine vào benzene',
    pageRef: 'Trang 106',
    isVideoObservationOnly: true,
    safetyNote:
      'Quan sát qua video — benzene và khí chlorine đều độc, học sinh chỉ quan sát mô tả và video minh họa.',
    predictionQuestion:
      'Nếu mỗi phân tử benzene cộng ba phân tử Cl₂, sản phẩm còn bao nhiêu H?',
    setup:
      'Quan sát mô tả bình chứa benzene và khí chlorine (Cl₂) được chiếu sáng qua video (không giao học sinh thao tác hóa chất).',
    observationSteps: [
      'Quan sát qua video màu sắc ban đầu bên trong bình chứa hỗn hợp benzene và khí chlorine trước khi chiếu sáng.',
      'Theo dõi hiện tượng khói trắng và lớp chất rắn bám trên thành bình xuất hiện khi chiếu sáng.',
      'Đối chiếu công thức hóa học của sản phẩm cộng để đếm số nguyên tử H còn lại trong phân tử.',
    ],
    youtubeId: 'RiI6gGoCTyc',
    youtubeUrl: 'https://www.youtube.com/watch?v=RiI6gGoCTyc',
    videoSourceNote:
      'Nút video dùng liên kết từ tài liệu dạy học THPT Hoàng Văn Thụ; cần giáo viên kiểm tra khả năng phát trước khi giao lớp.',
    observationPrompt:
      'Ghi lại dấu hiệu xuất hiện trong bình khi được chiếu sáng và trả lời số nguyên tử H còn lại trong phân tử sản phẩm.',
    comparison: {
      sgkObservation:
        'Theo SGK: Khi chiếu sáng bình chứa benzene và chlorine, xuất hiện khói trắng và lớp bột trắng bám trên thành bình. Sản phẩm là C₆H₆Cl₆ (1,2,3,4,5,6-hexachlorocyclohexane).',
      explanation:
        'Đây là phản ứng cộng vào vòng thơm dưới điều kiện ánh sáng UV và nhiệt, phá vỡ hệ liên hợp nhưng không tách nguyên tử H nào ra khỏi phân tử. Do đó số nguyên tử H giữ nguyên là 6 (từ C₆H₆ thành C₆H₆Cl₆).',
      equations: ['C₆H₆ + 3Cl₂ → C₆H₆Cl₆  (ánh sáng UV, nhiệt)'],
      takeaway:
        'Benzene tham gia phản ứng cộng 3 phân tử Cl₂ khi có ánh sáng UV, tạo C₆H₆Cl₆ (1,2,3,4,5,6-hexachlorocyclohexane) và giữ nguyên 6 nguyên tử H.',
    },
  },
  {
    id: 'exp-17-8',
    cardNumber: 8,
    lessonId: 17,
    title: 'So sánh benzene và toluene với KMnO₄',
    pageRef: 'Trang 107',
    isVideoObservationOnly: true,
    safetyNote:
      'Quan sát qua video — học sinh quan sát thí nghiệm so sánh trên video và hoàn thành bảng ghi kết quả.',
    predictionQuestion: 'Khi cùng được làm nóng, ống nào còn màu tím?',
    setup:
      'Hai ống nghiệm, nước nóng, benzene, toluene, dung dịch KMnO₄, dung dịch H₂SO₄ loãng (Quan sát qua video).',
    observationSteps: [
      'Quan sát qua video trạng thái và màu sắc của cả hai ống nghiệm (benzene và toluene cùng dung dịch KMnO₄ + H₂SO₄ loãng) trước khi đun nóng.',
      'Theo dõi sự biến đổi màu sắc khi đặt đồng thời cả hai ống nghiệm vào cốc nước nóng.',
      'Điền đầy đủ kết quả quan sát của cả hai ống vào bảng hai hàng (Trước khi đun nóng và Sau khi đun nóng) bên dưới.',
    ],
    youtubeId: 'y0xjWDeE3c4',
    youtubeUrl: 'https://www.youtube.com/watch?v=y0xjWDeE3c4',
    observationPrompt:
      'Điền kết quả vào bảng hai hàng dưới đây (trước và sau khi đun) cho ống chứa benzene và ống chứa toluene.',
    hasTwoRowTable: true,
    comparison: {
      sgkObservation:
        'Theo SGK (môi trường acid): Trước khi đun nóng, cả hai ống đều giữ màu tím của KMnO₄. Sau khi đun nóng trong nước nóng, ống chứa benzene vẫn giữ màu tím, còn ống chứa toluene nhạt dần rồi mất màu tím.',
      explanation:
        'Vòng benzene rất bền nên không bị KMnO₄ oxi hóa khi đun nóng. Với toluene, nhóm –CH₃ gắn trên vòng bị oxi hóa thành nhóm –COOH. Trong môi trường acid của thí nghiệm (có H₂SO₄ loãng), MnO₄⁻ bị khử thành Mn²⁺ không màu (khác với môi trường trung tính ở phần lí thuyết trang 106 tạo muối benzoate và kết tủa nâu đen MnO₂).',
      equations: [
        'Môi trường acid (thí nghiệm): 5C₆H₅CH₃ + 6MnO₄⁻ + 18H⁺ → 5C₆H₅COOH + 6Mn²⁺ + 14H₂O',
        'Phân biệt với lí thuyết trang 106 (không thêm acid): C₆H₅CH₃ + 2KMnO₄ → C₆H₅COOK + 2MnO₂↓ + KOH + H₂O',
      ],
      takeaway:
        'Khi đun nóng với KMnO₄ trong môi trường acid, benzene giữ nguyên màu tím, còn toluene làm mất màu tím do nhóm –CH₃ bị oxi hóa thành –COOH.',
    },
  },
];

export const HYDROCARBON_COMPARISON_TABLE: HydrocarbonComparisonRow[] = [
  {
    cardId: 'exp-15-1',
    cardNumber: 1,
    lessonId: 15,
    lessonLabel: 'Bài 15 · Thẻ 1',
    experimentName: 'Bromine hóa hexane',
    pageRef: 'Trang 86',
    reagentAndCondition: 'Nước bromine (lắc, sau đó làm ấm/chiếu sáng)',
    hydrocarbonClass: 'Alkane (Hexane)',
    observedPhenomenon:
      'Khi lắc: Br₂ chuyển từ lớp nước dưới lên lớp hexane trên. Khi làm ấm: màu Br₂ nhạt dần.',
    keyEquationOrResult: 'C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr (thế H, cần đun ấm hoặc chiếu sáng)',
  },
  {
    cardId: 'exp-15-2',
    cardNumber: 2,
    lessonId: 15,
    lessonLabel: 'Bài 15 · Thẻ 2',
    experimentName: 'Hexane với dung dịch KMnO₄',
    pageRef: 'Trang 88',
    reagentAndCondition: 'Dung dịch KMnO₄ 1% (điều kiện thường)',
    hydrocarbonClass: 'Alkane (Hexane)',
    observedPhenomenon:
      'Tách 2 lớp: hexane không màu ở trên, KMnO₄ màu tím ở dưới; không mất màu tím.',
    keyEquationOrResult: 'Không phản ứng (không viết phương trình)',
  },
  {
    cardId: 'exp-15-3',
    cardNumber: 3,
    lessonId: 15,
    lessonLabel: 'Bài 15 · Thẻ 3',
    experimentName: 'Đốt cháy hexane',
    pageRef: 'Trang 88',
    reagentAndCondition: 'O₂ không khí, que đóm (châm lửa)',
    hydrocarbonClass: 'Alkane (Hexane)',
    observedPhenomenon: 'Cháy với ngọn lửa màu vàng, toả nhiệt.',
    keyEquationOrResult: '2C₆H₁₄ + 19O₂ → 12CO₂ + 14H₂O (thiếu O₂: 2C₆H₁₄ + 13O₂ → 12CO + 14H₂O)',
  },
  {
    cardId: 'exp-16-4',
    cardNumber: 4,
    lessonId: 16,
    lessonLabel: 'Bài 16 · Thẻ 4',
    experimentName: 'Điều chế và thử tính chất ethylene',
    pageRef: 'Trang 99',
    reagentAndCondition: 'Nước Br₂; KMnO₄ loãng; đốt cháy (Hình 16.5)',
    hydrocarbonClass: 'Alkene (Ethylene)',
    observedPhenomenon:
      'Làm mất màu nước Br₂; làm mất màu KMnO₄ và tạo kết tủa nâu MnO₂; cháy sáng.',
    keyEquationOrResult:
      'CH₂=CH₂ + Br₂ → BrCH₂–CH₂Br; 3C₂H₄ + 2KMnO₄ + 4H₂O → 3HOCH₂CH₂OH + 2MnO₂↓ + 2KOH',
  },
  {
    cardId: 'exp-16-5',
    cardNumber: 5,
    lessonId: 16,
    lessonLabel: 'Bài 16 · Thẻ 5',
    experimentName: 'Điều chế và thử tính chất acetylene',
    pageRef: 'Trang 99–100',
    reagentAndCondition: 'Nước Br₂; KMnO₄ loãng; đốt cháy (Hình 16.6)',
    hydrocarbonClass: 'Alkyne (Acetylene)',
    observedPhenomenon:
      'Thoát khí từ CaC₂ + H₂O; làm mất màu cả nước Br₂ và KMnO₄; cháy sáng.',
    keyEquationOrResult:
      'CaC₂ + 2H₂O → C₂H₂ + Ca(OH)₂; HC≡CH + 2Br₂ → CHBr₂–CHBr₂ (mở rộng trang 98: AgNO₃/NH₃ tạo kết tủa vàng nhạt)',
  },
  {
    cardId: 'exp-17-6',
    cardNumber: 6,
    lessonId: 17,
    lessonLabel: 'Bài 17 · Thẻ 6',
    experimentName: 'Nitro hóa benzene',
    pageRef: 'Trang 105',
    reagentAndCondition: 'HNO₃ đặc + H₂SO₄ đặc (gia nhiệt, rửa với nước)',
    hydrocarbonClass: 'Arene (Benzene)',
    observedPhenomenon:
      'Sau khi rửa với nước, tạo chất lỏng dạng dầu màu vàng nhạt lắng ở lớp dưới.',
    keyEquationOrResult: 'C₆H₆ + HNO₃ → C₆H₅NO₂ + H₂O (thế 1 H bằng nhóm –NO₂)',
  },
  {
    cardId: 'exp-17-7',
    cardNumber: 7,
    lessonId: 17,
    lessonLabel: 'Bài 17 · Thẻ 7',
    experimentName: 'Cộng chlorine vào benzene',
    pageRef: 'Trang 106',
    reagentAndCondition: 'Khí Cl₂, ánh sáng UV, nhiệt',
    hydrocarbonClass: 'Arene (Benzene)',
    observedPhenomenon: 'Xuất hiện khói trắng và lớp bột trắng bám trên thành bình.',
    keyEquationOrResult: 'C₆H₆ + 3Cl₂ → C₆H₆Cl₆ (số nguyên tử H giữ nguyên là 6)',
  },
  {
    cardId: 'exp-17-8',
    cardNumber: 8,
    lessonId: 17,
    lessonLabel: 'Bài 17 · Thẻ 8',
    experimentName: 'So sánh benzene và toluene với KMnO₄',
    pageRef: 'Trang 107',
    reagentAndCondition: 'Dung dịch KMnO₄ + H₂SO₄ loãng (đun nóng)',
    hydrocarbonClass: 'Arene (Benzene & Toluene)',
    observedPhenomenon:
      'Trước đun: cả 2 còn màu tím. Sau đun: ống benzene giữ màu tím, ống toluene mất màu tím.',
    keyEquationOrResult: '5C₆H₅CH₃ + 6MnO₄⁻ + 18H⁺ → 5C₆H₅COOH + 6Mn²⁺ + 14H₂O',
  },
];

export function getExperimentCardsForLesson(lessonId: number): HydrocarbonExperimentCard[] {
  return HYDROCARBON_EXPERIMENTS.filter((c) => c.lessonId === lessonId);
}
