export type Chapter5VideoKind = 'experiment' | 'lecture' | 'simulation';

export interface Chapter5VideoSource {
  id: string;
  branchCode?: 'A' | 'B';
  branchTitle?: string;
  youtubeUrl: string;
  youtubeId: string;
  videoKind: Chapter5VideoKind;
  mediaLabel: string;
  channelName: string;
  videoTitle: string;
  note?: string;
}

export interface Chapter5ExperimentActivity {
  id: string;
  activityNumber: number; // 1..6 (6 SGK activities)
  lessonId: 19 | 20 | 21;
  lessonTitle: string;
  title: string;
  shortTitle: string;
  pageRef: string;
  objective: string;
  setupLabel: string;
  setup: string;
  predictionQuestion: string;
  stepsHeading: string;
  steps: string[];
  videos: Chapter5VideoSource[];
  observationPoints: string[];
  observationDistinctionNote?: string;
  explanationPoints: string[];
  conclusion: string;
  discoveryQuestion: string;
  discoveryAnswer: string;
  safetyNote: string;
  sgkFigure?: {
    src: string;
    alt: string;
    caption: string;
    source: string;
  };
  hasTwoBranches?: boolean;
  isKnowledgeExploration?: boolean;
}

export interface Chapter5ComparisonRow {
  activityId: string;
  activityNumber: number;
  lessonId: 19 | 20 | 21;
  lessonLabel: string;
  pageRef: string;
  name: string;
  keySign: string;
}

export interface Chapter5ReviewQuizItem {
  id: string;
  question: string;
  type: 'mcq' | 'true_false';
  options: { key: string; label: string }[];
  correctKey: string;
  explanation: string;
}

export const CHAPTER5_EXPERIMENTS: Chapter5ExperimentActivity[] = [
  {
    id: 'ch5-exp-1',
    activityNumber: 1,
    lessonId: 19,
    lessonTitle: 'Bài 19: Dẫn xuất halogen',
    title: 'Thủy phân bromoethane',
    shortTitle: '1. Thủy phân bromoethane',
    pageRef: 'Trang 114–115',
    objective:
      'Nhận biết phản ứng thay thế nguyên tử bromine trong bromoethane bằng nhóm –OH; phát hiện ion bromide sinh ra.',
    setupLabel: 'Dụng cụ và hóa chất',
    setup:
      'Ống nghiệm, ống nhỏ giọt, cốc nước nóng; bromoethane (CH₃–CH₂–Br), nước cất, dung dịch NaOH, dung dịch HNO₃ và dung dịch AgNO₃ theo SGK.',
    predictionQuestion:
      'Khi cho bromoethane vào nước, hỗn hợp có tan vào nhau không và bromoethane nằm ở lớp nào? Sau khi đun nóng với dung dịch NaOH và thử bằng AgNO₃ (đã trung hòa base dư), em dự đoán sẽ thấy hiện tượng gì?',
    stepsHeading: 'Các bước tiến hành và quan sát',
    steps: [
      'Quan sát hỗn hợp bromoethane với nước và sự phân lớp của hai chất lỏng.',
      'Rửa mẫu bằng nước cất, kiểm tra nước rửa bằng dung dịch AgNO₃ đến khi không còn phát hiện ion halide tự do.',
      'Cho mẫu bromoethane đã rửa phản ứng với dung dịch NaOH và làm nóng trong cốc nước nóng theo SGK.',
      'Để nguội, lấy phần dung dịch nước; trung hòa base dư bằng dung dịch HNO₃ trước khi thử với dung dịch AgNO₃.',
      'Quan sát màu sắc và trạng thái kết tủa xuất hiện.',
    ],
    videos: [
      {
        id: 'ch5-vid-1',
        youtubeUrl: 'https://www.youtube.com/watch?v=ozZ4E9pvevQ',
        youtubeId: 'ozZ4E9pvevQ',
        videoKind: 'experiment',
        mediaLabel: 'Video minh họa thí nghiệm',
        channelName: 'Ý Nguyễn Như',
        videoTitle: 'Phản Ứng Thuỷ Phân Bromoethane',
        note: 'Lượng hóa chất hoặc thứ tự thao tác trong video có thể hơi khác SGK; em theo dõi theo đúng tên hóa chất và các bước chuẩn của SGK.',
      },
    ],
    observationPoints: [
      'Bromoethane ít tan và nặng hơn nước nên tách lớp, nằm ở lớp dưới.',
      'Sau phản ứng, phần dung dịch nước được trung hòa base dư đúng cách rồi thử bằng dung dịch AgNO₃ xuất hiện kết tủa vàng nhạt AgBr.',
    ],
    explanationPoints: [
      'Phản ứng thủy phân bromoethane trong dung dịch kiềm nóng thay thế nguyên tử –Br bằng nhóm –OH, tạo thành ethanol (CH₃–CH₂–OH) và ion bromide (Br⁻ ở dạng NaBr).',
      'Rửa mẫu bằng nước cất và kiểm tra trước bằng AgNO₃ nhằm loại bỏ ion halide tạp chất có sẵn, tránh kết luận sai.',
      'Trung hòa base NaOH dư bằng dung dịch HNO₃ trước khi thêm AgNO₃ nhằm tránh tạo kết tủa Ag₂O (từ AgOH không bền) gây nhiễu màu kết tủa.',
    ],
    conclusion:
      'Dẫn xuất halogen thích hợp có thể phản ứng với dung dịch kiềm (khi đun nóng) tạo thành alcohol và muối halide.',
    discoveryQuestion: 'Vì sao phải kiểm tra nước rửa trước khi thực hiện phản ứng?',
    discoveryAnswer:
      'Để bảo đảm nước rửa không còn ion halide tự do lẫn sẵn trong mẫu ban đầu; nhờ đó chắc chắn ion bromide được phát hiện sau thí nghiệm là do phản ứng thủy phân bromoethane tạo ra.',
    safetyNote:
      'Hoạt động trong phòng thí nghiệm có giáo viên hướng dẫn; tránh tiếp xúc trực tiếp và tránh hít hơi hóa chất.',
  },
  {
    id: 'ch5-exp-2',
    activityNumber: 2,
    lessonId: 20,
    lessonTitle: 'Bài 20: Alcohol',
    title: 'Phản ứng cháy của alcohol',
    shortTitle: '2. Phản ứng cháy của alcohol',
    pageRef: 'Trang 124–125',
    objective: 'Quan sát sự cháy của ethanol và nhận biết phản ứng tỏa nhiệt.',
    setupLabel: 'Dụng cụ và hóa chất',
    setup: 'Cồn 90° (chứa ethanol), bát sứ, que đóm dài theo SGK.',
    predictionQuestion:
      'Khi châm lửa đốt một lượng nhỏ ethanol trong bát sứ, ngọn lửa có màu gì và lượng chất lỏng trong bát thay đổi như thế nào?',
    stepsHeading: 'Các bước quan sát',
    steps: [
      'Quan sát giáo viên thực hiện phản ứng cháy của lượng nhỏ ethanol (cồn 90°) trong bát sứ.',
      'Ghi nhận màu sắc ngọn lửa, sự tỏa nhiệt và sự tiêu hao dần của ethanol trong bát sứ.',
      'Liên hệ sản phẩm cháy (CO₂ và H₂O) với phương trình hóa học của phản ứng.',
    ],
    videos: [
      {
        id: 'ch5-vid-2',
        youtubeUrl: 'https://www.youtube.com/watch?v=VtgXIOOUxnw',
        youtubeId: 'VtgXIOOUxnw',
        videoKind: 'experiment',
        mediaLabel: 'Video minh họa thí nghiệm',
        channelName: 'H2V HÓA HỌC VUI',
        videoTitle: 'C2H5OH + O2 – Đốt cháy cồn (rượu etylic)',
        note: 'Em tập trung quan sát màu ngọn lửa và sự tiêu hao ethanol; đối chiếu lượng hóa chất và cách trình bày theo SGK.',
      },
    ],
    observationPoints: [
      'Ethanol dễ bắt lửa, cháy với ngọn lửa màu xanh nhạt và tỏa nhiệt; lượng chất lỏng trong bát sứ giảm dần.',
    ],
    observationDistinctionNote:
      'Phân biệt rõ: Ngọn lửa xanh nhạt và sự tỏa nhiệt là hiện tượng trực tiếp quan sát được. CO₂ và H₂O là sản phẩm được xác định theo phương trình phản ứng; không mô tả là đã kiểm chứng bằng thuốc thử nếu video không thực hiện phép thử nhận biết CO₂ hay H₂O.',
    explanationPoints: [
      'Trong không khí (có oxygen) và khi có nhiệt độ khơi mào (t°), ethanol bị oxi hóa hoàn toàn tạo thành carbon dioxide (CO₂), hơi nước (H₂O) và giải phóng năng lượng (phản ứng tỏa nhiệt).',
    ],
    conclusion:
      'Ethanol cháy trong oxygen tạo thành CO₂, H₂O và tỏa nhiệt nên có thể dùng làm nhiên liệu (đèn cồn, bếp cồn, phối trộn xăng sinh học).',
    discoveryQuestion: 'Vì sao ethanol được sử dụng làm nhiên liệu?',
    discoveryAnswer:
      'Vì ethanol dễ cháy (tạo ngọn lửa sạch) và phản ứng cháy tỏa nhiều nhiệt.',
    safetyNote:
      'Không châm thêm cồn khi đang cháy hoặc khi dụng cụ còn nóng. Không hướng dẫn học sinh tự thử tại nhà.',
  },
  {
    id: 'ch5-exp-3',
    activityNumber: 3,
    lessonId: 20,
    lessonTitle: 'Bài 20: Alcohol',
    title: 'Cu(OH)₂ tác dụng với alcohol đa chức',
    shortTitle: '3. Cu(OH)₂ với alcohol đa chức',
    pageRef: 'Trang 125',
    objective: 'So sánh ethanol và glycerol khi tác dụng với copper(II) hydroxide Cu(OH)₂.',
    setupLabel: 'Dụng cụ và hóa chất',
    setup: 'Hai ống nghiệm; dung dịch CuSO₄ 2%, dung dịch NaOH 10%, ethanol và glycerol theo SGK.',
    predictionQuestion:
      'Khi nhỏ ethanol vào ống nghiệm (1) và glycerol vào ống nghiệm (2) đều có sẵn kết tủa xanh Cu(OH)₂ rồi lắc đều, ống nghiệm nào hòa tan được kết tủa?',
    stepsHeading: 'Các bước tiến hành và quan sát',
    steps: [
      'Tạo kết tủa xanh Cu(OH)₂ trong cả hai ống nghiệm bằng cách cho dung dịch CuSO₄ 2% tác dụng với dung dịch NaOH 10%.',
      'Theo thứ tự SGK, thêm ethanol vào ống nghiệm (1) và thêm glycerol vào ống nghiệm (2).',
      'Lắc đều cả hai ống nghiệm và so sánh sự thay đổi của kết tủa cũng như màu dung dịch.',
    ],
    videos: [
      {
        id: 'ch5-vid-3',
        youtubeUrl: 'https://www.youtube.com/watch?v=PLSMpQAUsUQ',
        youtubeId: 'PLSMpQAUsUQ',
        videoKind: 'experiment',
        mediaLabel: 'Video minh họa thí nghiệm',
        channelName: 'Thầy Thịnh Hóa',
        videoTitle: 'Thí nghiệm: Phản ứng của glycerol với copper(II) hydroxide',
        note: 'Lưu ý: Thứ tự đánh số ống nghiệm hoặc lượng giọt hóa chất trong video có thể khác SGK. Em luôn đối chiếu theo tên hóa chất (ethanol và glycerol) để tránh nhầm lẫn.',
      },
    ],
    observationPoints: [
      'Ban đầu cả hai ống nghiệm đều xuất hiện kết tủa màu xanh của Cu(OH)₂.',
      'Ống chứa ethanol: kết tủa Cu(OH)₂ không tan.',
      'Ống chứa glycerol: kết tủa Cu(OH)₂ tan, tạo thành dung dịch màu xanh lam đậm.',
    ],
    explanationPoints: [
      'Dung dịch CuSO₄ phản ứng với dung dịch NaOH tạo kết tủa xanh Cu(OH)₂.',
      'Glycerol là alcohol đa chức có các nhóm –OH liền kề nên tác dụng được với Cu(OH)₂ tạo thành phức chất tan màu xanh lam đậm với Cu(II); còn ethanol là alcohol đơn chức nên không hòa tan Cu(OH)₂ trong điều kiện thí nghiệm.',
    ],
    conclusion:
      'Cu(OH)₂ dùng để nhận biết một số polyalcohol có các nhóm –OH liền kề (không kết luận mọi alcohol đa chức đều có phản ứng này).',
    discoveryQuestion: 'Có thể dùng Cu(OH)₂ để phân biệt ethanol và glycerol không?',
    discoveryAnswer:
      'Có. Glycerol hòa tan kết tủa xanh Cu(OH)₂ và tạo dung dịch màu xanh lam đậm; ethanol không có hiện tượng này trong điều kiện thí nghiệm.',
    safetyNote:
      'Tránh để dung dịch NaOH 10% và muối đồng bắn vào tay, mắt; rửa tay sạch sau khi hoàn thành hoạt động.',
  },
  {
    id: 'ch5-exp-4',
    activityNumber: 4,
    lessonId: 21,
    lessonTitle: 'Bài 21: Phenol',
    title: 'Phenol phản ứng với dung dịch NaOH và Na₂CO₃',
    shortTitle: '4. Phenol với NaOH và Na₂CO₃',
    pageRef: 'Trang 131',
    objective: 'Quan sát sự tạo muối tan và củng cố tính acid yếu của phenol.',
    setupLabel: 'Dụng cụ và hóa chất',
    setup:
      'Hai ống nghiệm; mẫu phenol với nước có màu trắng đục (dung dịch phenol bão hòa theo SGK), dung dịch NaOH 2 M và dung dịch Na₂CO₃ 2 M.',
    predictionQuestion:
      'Hỗn hợp phenol trong nước ở điều kiện thường có màu trắng đục. Khi thêm lần lượt dung dịch NaOH 2 M vào ống (1) và dung dịch Na₂CO₃ 2 M vào ống (2) rồi lắc đều, trạng thái hỗn hợp sẽ thay đổi thế nào? Có khí thoát ra không?',
    stepsHeading: 'Các bước tiến hành và quan sát',
    steps: [
      'Chuẩn bị hai ống nghiệm đều chứa mẫu phenol với nước (có màu trắng đục) như mô tả trong SGK.',
      'Nhánh A — Ống nghiệm (1): Thêm dung dịch NaOH 2 M rồi lắc đều.',
      'Nhánh B — Ống nghiệm (2): Thêm dung dịch Na₂CO₃ 2 M rồi lắc đều.',
      'So sánh trạng thái trước và sau phản ứng ở cả hai ống nghiệm.',
    ],
    hasTwoBranches: true,
    videos: [
      {
        id: 'ch5-vid-4a',
        branchCode: 'A',
        branchTitle: 'Nhánh A — Phenol với dung dịch NaOH',
        youtubeUrl: 'https://www.youtube.com/watch?v=uhoY7LQwIa0',
        youtubeId: 'uhoY7LQwIa0',
        videoKind: 'experiment',
        mediaLabel: 'Video minh họa thí nghiệm',
        channelName: 'Tùng Trần',
        videoTitle: 'Phenol tác dụng với dung dịch NaOH',
        note: 'Quan sát sự chuyển từ hỗn hợp trắng đục sang dung dịch trong suốt khi thêm dung dịch NaOH.',
      },
      {
        id: 'ch5-vid-4b',
        branchCode: 'B',
        branchTitle: 'Nhánh B — Phenol với dung dịch Na₂CO₃',
        youtubeUrl: 'https://www.youtube.com/watch?v=cdf_2JA0-nA',
        youtubeId: 'cdf_2JA0-nA',
        videoKind: 'experiment',
        mediaLabel: 'Video minh họa thí nghiệm',
        channelName: 'Thầy Thịnh Hóa',
        videoTitle: 'Thí nghiệm: Phenol phản ứng với dung dịch Na₂CO₃',
        note: 'Quan sát mẫu trắng đục chuyển thành trong suốt và lưu ý không có hiện tượng sủi bọt khí CO₂.',
      },
    ],
    observationPoints: [
      'Ban đầu cả hai ống nghiệm chứa mẫu phenol trong nước có màu trắng đục (do phenol ít tan trong nước ở điều kiện thường).',
      'Sau khi thêm dung dịch NaOH vào ống (1) và dung dịch Na₂CO₃ vào ống (2) rồi lắc đều, cả hai mẫu đều chuyển từ trắng đục sang trong suốt do tạo muối tan.',
    ],
    explanationPoints: [
      'Do ảnh hưởng của vòng benzene, liên kết O–H trong phenol phân cực mạnh hơn alcohol nên phenol thể hiện tính acid yếu.',
      'Phenol tác dụng với dung dịch NaOH tạo muối sodium phenolate (C₆H₅ONa) tan tốt trong nước và H₂O.',
      'Phenol có tính acid mạnh hơn nấc 2 của carbonic acid nên phản ứng thuận nghịch với dung dịch Na₂CO₃ tạo muối sodium phenolate (C₆H₅ONa) tan trong nước và NaHCO₃ — không tạo CO₂.',
    ],
    conclusion:
      'Phenol phản ứng được với dung dịch NaOH và dung dịch Na₂CO₃ trong điều kiện được nêu ở SGK, chứng tỏ phenol có tính acid yếu.',
    discoveryQuestion: 'Phản ứng của phenol với Na₂CO₃ trong hoạt động này có tạo CO₂ không?',
    discoveryAnswer:
      'Không. Theo phương trình cân bằng trong SGK, phenol phản ứng với Na₂CO₃ tạo ra sodium phenolate (C₆H₅ONa) và NaHCO₃ (không sinh ra khí CO₂).',
    safetyNote:
      'Phenol độc và có thể gây bỏng khi tiếp xúc với da; học sinh học qua video hoặc chỉ thực hành khi có giáo viên trực tiếp giám sát.',
    sgkFigure: {
      src: '/images/chapter5_experiments/hinh_21_2_phenol_naoh_na2co3.png',
      alt: 'Hình 21.2: Hai ống nghiệm chứa dung dịch phenol bão hòa, nhỏ dung dịch NaOH 2 M vào ống (1) và dung dịch Na2CO3 2 M vào ống (2)',
      caption: 'Hình 21.2. Phenol phản ứng với dung dịch NaOH và Na₂CO₃ — SGK Hóa học 11, Kết nối tri thức, trang 131.',
      source: 'Nguồn: SGK Hóa học 11 – Kết nối tri thức với cuộc sống, trang 131.',
    },
  },
  {
    id: 'ch5-exp-5',
    activityNumber: 5,
    lessonId: 21,
    lessonTitle: 'Bài 21: Phenol',
    title: 'Phenol phản ứng với nước bromine',
    shortTitle: '5. Phenol với nước bromine',
    pageRef: 'Trang 131',
    objective: 'Quan sát phản ứng thế nguyên tử hydrogen trên vòng benzene của phenol ở điều kiện thường.',
    setupLabel: 'Dụng cụ và hóa chất',
    setup: 'Ống nghiệm, ống nhỏ giọt, dung dịch phenol (5%) và nước bromine bão hòa theo SGK.',
    predictionQuestion:
      'Khác với benzene (phải có xúc tác FeBr₃ và đun nóng mới thế bromine), khi nhỏ nước bromine vào dung dịch phenol ở điều kiện thường, em dự đoán màu nước bromine và trạng thái dung dịch thay đổi ra sao?',
    stepsHeading: 'Các bước tiến hành và quan sát',
    steps: [
      'Quan sát mẫu dung dịch phenol ban đầu trong ống nghiệm.',
      'Quan sát thao tác nhỏ từng giọt nước bromine vào ống nghiệm chứa dung dịch phenol và lắc đều.',
      'Theo dõi sự thay đổi màu của nước bromine và sự xuất hiện kết tủa trong ống nghiệm.',
    ],
    videos: [
      {
        id: 'ch5-vid-5',
        youtubeUrl: 'https://www.youtube.com/watch?v=_Qh9xsC6Iek',
        youtubeId: '_Qh9xsC6Iek',
        videoKind: 'experiment',
        mediaLabel: 'Video minh họa thí nghiệm',
        channelName: 'Thầy Thịnh Hóa',
        videoTitle: 'Thí nghiệm: Phản ứng của phenol với nước bromine',
        note: 'Quan sát sự mất màu của nước bromine và sự hình thành kết tủa trắng ngay ở nhiệt độ thường.',
      },
    ],
    observationPoints: [
      'Nước bromine mất màu nhanh ngay ở điều kiện thường và xuất hiện kết tủa trắng (2,4,6-tribromophenol).',
    ],
    explanationPoints: [
      'Do ảnh hưởng của nhóm –OH gắn trực tiếp với vòng thơm, mật độ electron trên vòng benzene tăng (đặc biệt tại các vị trí 2, 4, 6 — ortho và para).',
      'Phản ứng thế hydrogen trên vòng benzene của phenol xảy ra dễ hơn nhiều so với benzene: không cần xúc tác FeBr₃ và không cần đun nóng; 3 nguyên tử Br thế đồng thời vào vị trí 2, 4, 6 trong khi nhóm –OH ở vị trí 1 được giữ nguyên.',
    ],
    conclusion:
      'Phenol phản ứng dễ dàng với nước bromine ngay ở điều kiện thường tạo kết tủa trắng 2,4,6-tribromophenol.',
    discoveryQuestion:
      'Dấu hiệu nào giúp phân biệt hiện tượng của phenol với hiện tượng thường gặp khi alkene làm mất màu nước bromine?',
    discoveryAnswer:
      'Trong thí nghiệm phenol, bên cạnh sự mất màu của nước bromine còn xuất hiện kết tủa trắng 2,4,6-tribromophenol (còn alkene thường chỉ làm mất màu nước bromine mà không tạo kết tủa trắng này).',
    safetyNote:
      'Phenol độc, gây bỏng da và nước bromine dễ bay hơi gây kích ứng; quan sát qua video hoặc thực hành dưới sự giám sát của giáo viên trong phòng thí nghiệm thoáng khí.',
    sgkFigure: {
      src: '/images/chapter5_experiments/hinh_21_3_phenol_bromine.png',
      alt: 'Hình 21.3: Ống nghiệm nhỏ nước bromine vào dung dịch phenol xuất hiện kết tủa trắng ở đáy ống',
      caption: 'Hình 21.3. Phenol phản ứng với nước bromine tạo kết tủa trắng — SGK Hóa học 11, Kết nối tri thức, trang 131.',
      source: 'Nguồn: SGK Hóa học 11 – Kết nối tri thức với cuộc sống, trang 131.',
    },
  },
  {
    id: 'ch5-exp-6',
    activityNumber: 6,
    lessonId: 21,
    lessonTitle: 'Bài 21: Phenol',
    title: 'Khám phá phản ứng nitro hóa phenol',
    shortTitle: '6. Khám phá nitro hóa phenol',
    pageRef: 'Trang 132',
    objective:
      'Nhận biết phản ứng thế ở vòng thơm của phenol với dung dịch HNO₃ đặc (xúc tác H₂SO₄ đặc, đun nóng) và nhận diện sản phẩm 2,4,6-trinitrophenol (picric acid).',
    setupLabel: 'Hình thức học tập & Tài liệu minh họa',
    setup:
      'Hoạt động khám phá kiến thức qua bài giảng tham khảo, phương trình cấu tạo và sơ đồ minh họa vị trí thế 2, 4, 6 trên vòng benzene (không thực hành tổng hợp trực tiếp).',
    predictionQuestion:
      'Tương tự phản ứng với nước bromine, khi phenol tham gia phản ứng thế với dung dịch HNO₃ đặc (có H₂SO₄ đặc, t°), em dự đoán ba nhóm –NO₂ sẽ ưu tiên gắn vào những vị trí nào trên vòng benzene so với nhóm –OH?',
    stepsHeading: 'Các bước khám phá kiến thức',
    steps: [
      'Quan sát sơ đồ cấu tạo phân tử phenol với nhóm –OH ở vị trí số 1.',
      'Theo dõi hình minh họa ba vị trí 2, 4, 6 (ortho và para) trên vòng benzene được thế bởi ba nhóm –NO₂.',
      'Nhận diện công thức cấu tạo và tên gọi của sản phẩm: 2,4,6-trinitrophenol, còn gọi là picric acid.',
      'Ghi nhận mô tả trong SGK: sản phẩm tạo thành kết tủa dạng tinh thể màu vàng.',
    ],
    isKnowledgeExploration: true,
    videos: [
      {
        id: 'ch5-vid-6',
        youtubeUrl: 'https://www.youtube.com/watch?v=YKayTzi2kbI',
        youtubeId: 'YKayTzi2kbI',
        videoKind: 'lecture',
        mediaLabel: 'Bài giảng Phenol tham khảo',
        channelName: 'Tech12h - Kênh học tập tốt nhất',
        videoTitle: 'Giảng bài 21: Phenol | Bài giảng Hóa học 11 Kết nối tri thức',
        note: 'Đây là bài giảng tổng hợp Bài 21 dùng để tham khảo kiến thức về phenol; em xem kèm phương trình cấu tạo và sơ đồ minh họa vị trí thế ngay bên dưới.',
      },
    ],
    observationPoints: [
      'Theo mô tả kiến thức trong SGK Hóa học 11 (trang 132), sản phẩm 2,4,6-trinitrophenol (picric acid) tách ra ở dạng kết tủa tinh thể màu vàng.',
    ],
    explanationPoints: [
      'Nhóm –OH làm hoạt hóa vòng benzene và định hướng phản ứng thế vào các vị trí 2, 6 (ortho) và 4 (para).',
      'Khi phenol tác dụng với dung dịch HNO₃ đặc có mặt H₂SO₄ đặc, đun nóng (t°), ba nguyên tử H ở vị trí 2, 4, 6 được thay thế bởi ba nhóm nitro (–NO₂, liên kết trực tiếp với vòng qua nguyên tử N), tạo thành 2,4,6-trinitrophenol (picric acid) và 3H₂O.',
    ],
    conclusion:
      'Phenol có thể tham gia phản ứng thế ở vòng thơm với HNO₃ đặc (H₂SO₄ đặc, t°) tạo thành 2,4,6-trinitrophenol (picric acid).',
    discoveryQuestion: 'Ba nhóm –NO₂ nằm ở những vị trí nào so với nhóm –OH?',
    discoveryAnswer:
      'Ba nhóm –NO₂ nằm ở các vị trí 2, 4 và 6 (hai vị trí ortho và một vị trí para) so với nhóm –OH ở vị trí số 1.',
    safetyNote:
      'Học qua bài giảng hoặc mô phỏng. Picric acid có nguy cơ cháy nổ; không tự thực hiện.',
  },
];

export const CHAPTER5_COMPARISON_ROWS: Chapter5ComparisonRow[] = [
  {
    activityId: 'ch5-exp-1',
    activityNumber: 1,
    lessonId: 19,
    lessonLabel: 'Bài 19 · Dẫn xuất halogen',
    pageRef: 'Trang 114–115',
    name: 'Thủy phân bromoethane',
    keySign:
      'Dấu hiệu kiểm chứng là kết tủa AgBr màu vàng nhạt sau bước rửa mẫu, đun với NaOH, trung hòa base dư bằng HNO₃ và thử ion bromide bằng AgNO₃.',
  },
  {
    activityId: 'ch5-exp-2',
    activityNumber: 2,
    lessonId: 20,
    lessonLabel: 'Bài 20 · Alcohol',
    pageRef: 'Trang 124–125',
    name: 'Cháy ethanol',
    keySign: 'Ethanol cháy với ngọn lửa màu xanh nhạt và tỏa nhiệt.',
  },
  {
    activityId: 'ch5-exp-3',
    activityNumber: 3,
    lessonId: 20,
    lessonLabel: 'Bài 20 · Alcohol',
    pageRef: 'Trang 125',
    name: 'Glycerol với Cu(OH)₂',
    keySign: 'Kết tủa xanh Cu(OH)₂ tan, tạo dung dịch màu xanh lam đậm (còn ethanol không làm tan kết tủa).',
  },
  {
    activityId: 'ch5-exp-4',
    activityNumber: 4,
    lessonId: 21,
    lessonLabel: 'Bài 21 · Phenol',
    pageRef: 'Trang 131',
    name: 'Phenol với NaOH hoặc Na₂CO₃ (2 nhánh)',
    keySign: 'Mẫu phenol trắng đục trong nước chuyển thành dung dịch trong suốt do tạo muối sodium phenolate tan (không có khí CO₂).',
  },
  {
    activityId: 'ch5-exp-5',
    activityNumber: 5,
    lessonId: 21,
    lessonLabel: 'Bài 21 · Phenol',
    pageRef: 'Trang 131',
    name: 'Phenol với nước bromine',
    keySign: 'Nước bromine mất màu và xuất hiện kết tủa trắng 2,4,6-tribromophenol ngay ở điều kiện thường.',
  },
  {
    activityId: 'ch5-exp-6',
    activityNumber: 6,
    lessonId: 21,
    lessonLabel: 'Bài 21 · Phenol',
    pageRef: 'Trang 132',
    name: 'Nitro hóa phenol (khám phá kiến thức)',
    keySign: 'Kiến thức về sản phẩm thế ở vị trí 2, 4, 6 là 2,4,6-trinitrophenol (picric acid) dạng tinh thể màu vàng.',
  },
];

export const CHAPTER5_REVIEW_QUIZ: Chapter5ReviewQuizItem[] = [
  {
    id: 'ch5-rev-q1',
    question: 'Chất nào sau đây làm tan kết tủa Cu(OH)₂ tạo thành dung dịch màu xanh lam đậm?',
    type: 'mcq',
    options: [
      { key: 'A', label: 'A. Ethanol' },
      { key: 'B', label: 'B. Glycerol' },
      { key: 'C', label: 'C. Bromoethane' },
      { key: 'D', label: 'D. Benzene' },
    ],
    correctKey: 'B',
    explanation:
      'Glycerol là polyalcohol có các nhóm –OH liền kề nên hòa tan kết tủa Cu(OH)₂ tạo dung dịch phức màu xanh lam đậm. Ethanol, bromoethane và benzene không có phản ứng này.',
  },
  {
    id: 'ch5-rev-q2',
    question: 'Kết tủa màu trắng xuất hiện khi cho phenol phản ứng với nước bromine là chất nào?',
    type: 'mcq',
    options: [
      { key: 'A', label: 'A. Sodium phenolate' },
      { key: 'B', label: 'B. AgBr' },
      { key: 'C', label: 'C. 2,4,6-tribromophenol' },
      { key: 'D', label: 'D. Cu(OH)₂' },
    ],
    correctKey: 'C',
    explanation:
      'Phenol tác dụng với nước bromine ngay ở điều kiện thường tạo kết tủa trắng 2,4,6-tribromophenol. Lưu ý không nhầm với AgBr (kết tủa vàng nhạt) hay Cu(OH)₂ (kết tủa xanh).',
  },
  {
    id: 'ch5-rev-q3',
    question: 'Nhận định sau đây Đúng hay Sai: “Phenol phản ứng với dung dịch Na₂CO₃ tạo ra khí CO₂.”',
    type: 'true_false',
    options: [
      { key: 'true', label: 'Đúng' },
      { key: 'false', label: 'Sai' },
    ],
    correctKey: 'false',
    explanation:
      'Sai. Theo phương trình cân bằng trong SGK (trang 130–131): C₆H₅OH + Na₂CO₃ ⇌ C₆H₅ONa + NaHCO₃. Sản phẩm là sodium phenolate và NaHCO₃, không tạo khí CO₂.',
  },
];
