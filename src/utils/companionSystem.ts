import {
  CompanionAccessoryPlacement,
  CompanionCategory,
  CompanionDanceStyle,
  CompanionLayerTransform,
  CompanionPetId,
  User,
  UserCompanionData,
} from '../types';

export interface CompanionPetSpec {
  id: CompanionPetId;
  name: string;
  colorLabel: string;
  tagline: string;
  assetUrl: string;
  accentColor: string;
  auraGradient: string;
  badgeBgClass: string;
  badgeTextClass: string;
  borderClass: string;
}

export const COMPANION_WARDROBE_VERSION = 4;

export const COMPANION_PETS: CompanionPetSpec[] = [
  {
    id: 'sparkle',
    name: 'Bé Lấp Lánh',
    colorLabel: 'Ngọn lửa Vàng',
    tagline: 'Rực rỡ, lanh lợi và luôn lan tỏa niềm vui học tập.',
    assetUrl: '/assets/aistudio/Linh_h_n_l_a_v_ng_t__i_c__i-1_b3bb1ede.png',
    accentColor: '#EAB308',
    auraGradient: 'radial-gradient(circle, rgba(250,204,21,0.42) 0%, rgba(254,240,138,0.12) 55%, rgba(255,255,255,0) 74%)',
    badgeBgClass: 'bg-[#FEF9C3]',
    badgeTextClass: 'text-[#854D0E]',
    borderClass: 'border-[#FDE047]',
  },
  {
    id: 'blazing',
    name: 'Bé Bập Bùng',
    colorLabel: 'Ngọn lửa Cam',
    tagline: 'Nhiệt huyết, năng động và tràn đầy tinh thần bứt phá.',
    assetUrl: '/assets/aistudio/Linh_h_n_l_a_cam_vui_t__i-2_487e7e0b.png',
    accentColor: '#F97316',
    auraGradient: 'radial-gradient(circle, rgba(249,115,22,0.38) 0%, rgba(253,186,116,0.12) 55%, rgba(255,255,255,0) 74%)',
    badgeBgClass: 'bg-[#FFEDD5]',
    badgeTextClass: 'text-[#9A3412]',
    borderClass: 'border-[#FDBA74]',
  },
  {
    id: 'crackling',
    name: 'Bé Tí Tách',
    colorLabel: 'Ngọn lửa Tím',
    tagline: 'Tinh nghịch, thông minh và cực kỳ thích khám phá.',
    assetUrl: '/assets/aistudio/Linh_h_n_l_a_t_m_c__i_r_ng_r_-3_a3c4e296.png',
    accentColor: '#9333EA',
    auraGradient: 'radial-gradient(circle, rgba(168,85,247,0.38) 0%, rgba(216,180,254,0.14) 55%, rgba(255,255,255,0) 74%)',
    badgeBgClass: 'bg-[#F3E8FF]',
    badgeTextClass: 'text-[#6B21A8]',
    borderClass: 'border-[#D8B4FE]',
  },
  {
    id: 'sizzle',
    name: 'Bé Xì Xèo',
    colorLabel: 'Ngọn lửa Xanh',
    tagline: 'Điềm tĩnh, sáng tạo và luôn đồng hành bền bỉ.',
    assetUrl: '/assets/aistudio/Tinh_linh_l_a_xanh_t__i_c__i-4_882eb653.png',
    accentColor: '#0284C7',
    auraGradient: 'radial-gradient(circle, rgba(14,165,233,0.40) 0%, rgba(125,211,252,0.14) 55%, rgba(255,255,255,0) 74%)',
    badgeBgClass: 'bg-[#E0F2FE]',
    badgeTextClass: 'text-[#075985]',
    borderClass: 'border-[#7DD3FC]',
  },
];

export const COMPANION_SHEET_SPECS = {
  crescentMascot3: {
    url: '/assets/aistudio/M__i__ai_mascot_h_nh_l__i_li_m-3_e3655e0f.png',
    cols: 5,
    rows: 2,
  },
  crescentMascot2: {
    url: '/assets/aistudio/M__i__ai_mascot_h_nh_l__i_li_m-2_b30c0dcb.png',
    cols: 5,
    rows: 2,
  },
  crescentFantasy1: {
    url: '/assets/aistudio/M__i_th_t_l_ng_mascot_h_nh_l__i_li_m-1_2d16914d.png',
    cols: 5,
    rows: 2,
  },
  grid16: {
    url: '/assets/aistudio/L__i_16_ph__ki_n_n_n_trong_su_t-4_a4355273.png',
    cols: 4,
    rows: 4,
  },
  grid12: {
    url: '/assets/aistudio/M__i_hai_ph__ki_n_tr_n_n_n_trong_su_t-2_c8bf3cf2.png',
    cols: 4,
    rows: 3,
  },
  headbandBear: {
    url: '/assets/aistudio/B__m__i_b_ng____tai_g_u_23d2fe22.png',
    cols: 5,
    rows: 2,
  },
  accMagic: {
    url: '/assets/aistudio/Ph__ki_n_ph_p_thu_t_d__th__ng-2_ff28132f.png',
    cols: 5,
    rows: 2,
  },
  accPlayful: {
    url: '/assets/aistudio/B____o_c__c_m_tay___ng_y_u-3_33917706.png',
    cols: 5,
    rows: 2,
  },
} as const;

export type CompanionSheetKey = keyof typeof COMPANION_SHEET_SPECS;

export const COMPANION_SHEET_URLS: Record<CompanionSheetKey, string> = Object.fromEntries(
  Object.entries(COMPANION_SHEET_SPECS).map(([k, v]) => [k, v.url])
) as Record<CompanionSheetKey, string>;

export interface CompanionWardrobeItem {
  id: string;
  name: string;
  category: CompanionCategory;
  placement?: CompanionAccessoryPlacement;
  sheetKey: CompanionSheetKey;
  sheetUrl: string;
  row: number;
  col: number;
  xpCost: number; // 0 for free starter items, 50..300 for shop items
  isStarterFree: boolean;
}

interface RawSheetItemDef {
  name: string;
  xpCost: number;
  isStarterFree?: boolean;
  category?: CompanionCategory;
  placement?: CompanionAccessoryPlacement;
}

const SHEET_DEFINITIONS: Array<{
  sheetKey: CompanionSheetKey;
  defaultCategory: CompanionCategory;
  prefix: string;
  items: RawSheetItemDef[];
}> = [
  // 1. Ảnh 1: Mười đai mascot hình lưỡi liềm-3 (5x2 = 10 món)
  {
    sheetKey: 'crescentMascot3',
    defaultCategory: 'outfit',
    prefix: 'crescent_m3',
    items: [
      { name: 'Đai lưỡi liềm khóa kéo bạc hà', xpCost: 0, isStarterFree: true }, // Starter Free #1
      { name: 'Đai lưỡi liềm jean xanh khuy vàng', xpCost: 0, isStarterFree: true }, // Starter Free #2
      { name: 'Đai lưỡi liềm nơ hồng dịu dàng', xpCost: 110 },
      { name: 'Đai lưỡi liềm len tím hai nút', xpCost: 85 },
      { name: 'Đai lưỡi liềm thủy thủ thắt khăn đỏ', xpCost: 140 },
      { name: 'Đai lưỡi liềm túi hộp cam nút vàng', xpCost: 95 },
      { name: 'Đai lưỡi liềm len sọc cầu vồng', xpCost: 150 },
      { name: 'Đai lưỡi liềm thể thao xanh vàng', xpCost: 115 },
      { name: 'Đai lưỡi liềm trắng bình tam giác hóa học', xpCost: 250 }, // Đặc biệt: 250 XP
      { name: 'Đai lưỡi liềm vàng trái tim hồng', xpCost: 120 },
    ],
  },
  // 2. Ảnh 2: Mười đai mascot hình lưỡi liềm-2 (5x2 = 10 món)
  {
    sheetKey: 'crescentMascot2',
    defaultCategory: 'outfit',
    prefix: 'crescent_m2',
    items: [
      { name: 'Đai lưỡi liềm thể thao trắng xanh lá', xpCost: 0, isStarterFree: true }, // Starter Free #3
      { name: 'Đai lưỡi liềm xanh dương khuy tròn', xpCost: 65 },
      { name: 'Đai lưỡi liềm hồng cánh sen thắt nơ', xpCost: 115 },
      { name: 'Đai lưỡi liềm cam trắng nút ngọc', xpCost: 0, isStarterFree: true }, // Starter Free #4
      { name: 'Đai lưỡi liềm xanh ngọc khóa vàng', xpCost: 90 },
      { name: 'Đai lưỡi liềm phao tím viền xanh', xpCost: 130 },
      { name: 'Đai lưỡi liềm ong vàng cánh nhỏ', xpCost: 160 },
      { name: 'Đai lưỡi liềm đỏ viền lông khuy vàng', xpCost: 145 },
      { name: 'Đai lưỡi liềm xanh ngọc hoa hồng', xpCost: 110 },
      { name: 'Đai lưỡi liềm dưa hấu mùa hè', xpCost: 135 },
    ],
  },
  // 3. Ảnh 3: Mười thắt lưng mascot hình lưỡi liềm-1 (5x2 = 10 món kỳ ảo)
  {
    sheetKey: 'crescentFantasy1',
    defaultCategory: 'outfit',
    prefix: 'crescent_f1',
    items: [
      { name: 'Đai lưỡi liềm hiệp sĩ ngôi sao vàng', xpCost: 210 },
      { name: 'Đai lưỡi liềm pháp sư tím đính đá hồng', xpCost: 250 },
      { name: 'Đai lưỡi liềm công chúa nơ hồng đính đá', xpCost: 250 },
      { name: 'Đai lưỡi liềm chiến binh bạc đính đá ngọc', xpCost: 250 },
      { name: 'Đai lưỡi liềm tiên rừng hoa trắng', xpCost: 200 },
      { name: 'Đai lưỡi liềm trăng khuyết tinh vân tím', xpCost: 225 },
      { name: 'Đai lưỡi liềm hoàng gia đỏ khuy vàng', xpCost: 220 },
      { name: 'Đai lưỡi liềm vảy rồng ngọc đính đá', xpCost: 250 },
      { name: 'Đai lưỡi liềm tinh tú nơ xanh ngọc trai', xpCost: 250 },
      { name: 'Đai lưỡi liềm giả kim lọ thuốc xanh', xpCost: 250 },
    ],
  },
  // 4. Ảnh 4: Lưới 16 phụ kiện (4x4 = 16 món: 12 Trang phục + 4 Phụ kiện hàng 3)
  {
    sheetKey: 'grid16',
    defaultCategory: 'outfit',
    prefix: 'crescent_g16',
    items: [
      // Row 0
      { name: 'Đai thổ cẩm tua rua sắc màu', xpCost: 140 },
      { name: 'Đai lá nhiệt đới hồng cánh sen', xpCost: 160 },
      { name: 'Đai lông báo sành điệu', xpCost: 140 },
      { name: 'Đai choàng vương giả đỏ kem', xpCost: 180 },
      // Row 1
      { name: 'Đai ren ngọc trai đính đá', xpCost: 150 },
      { name: 'Đai thêu hoa xanh viền ngọc', xpCost: 130 },
      { name: 'Đai phi hành gia xanh ngôi sao', xpCost: 170 },
      { name: 'Đai phao bóng hồng neon', xpCost: 110 },
      // Row 2 -> 4 Phụ kiện (mắt / má / cổ)
      {
        name: 'Kính râm xanh ngọc thời trang',
        xpCost: 130,
        category: 'accessory',
        placement: 'eyes',
      },
      {
        name: 'Kính trái tim tím hồng',
        xpCost: 160,
        category: 'accessory',
        placement: 'eyes',
      },
      {
        name: 'Băng cá nhân má dễ thương',
        xpCost: 60,
        category: 'accessory',
        placement: 'cheek',
      },
      {
        name: 'Nơ cổ xanh ngọc sáng bóng',
        xpCost: 120,
        category: 'accessory',
        placement: 'neck',
      },
      // Row 3
      { name: 'Đai yếm caro cam vàng', xpCost: 90 },
      { name: 'Đai thủy thủ sọc xanh trắng', xpCost: 100 },
      { name: 'Đai lông bò sữa mềm mại', xpCost: 130 },
      { name: 'Thắt lưng bạc khóa chú heo', xpCost: 180 },
    ],
  },
  // 5. Ảnh 5: Mười hai phụ kiện (4x3 = 12 món: 10 Trang phục + Kính (1,3) + Huy hiệu (2,0))
  {
    sheetKey: 'grid12',
    defaultCategory: 'outfit',
    prefix: 'crescent_g12',
    items: [
      // Row 0
      { name: 'Đai gánh xiếc đính đá vàng', xpCost: 180 },
      { name: 'Đai hoàng kim cánh nhọn', xpCost: 200 },
      { name: 'Đai quý tộc tím nơ vàng', xpCost: 190 },
      { name: 'Đai lông báo mặt nạ vàng', xpCost: 170 },
      // Row 1
      { name: 'Đai ngọc trai trắng đính lam', xpCost: 180 },
      { name: 'Đai giáp ngực ánh kim vàng', xpCost: 160 },
      { name: 'Thắt lưng da cam viền ren hồng', xpCost: 150 },
      {
        name: 'Kính mắt cánh ngựa vằn',
        xpCost: 190,
        category: 'accessory',
        placement: 'eyes',
      },
      // Row 2
      {
        name: 'Huy hiệu ca-rô cam đen',
        xpCost: 90,
        category: 'accessory',
        placement: 'badge',
      },
      { name: 'Đai chiến binh đỏ ánh kim', xpCost: 190 },
      { name: 'Đai hoàng gia tím ngọc lục bảo', xpCost: 180 },
      { name: 'Đai ngôi sao đỏ cánh bạc', xpCost: 200 },
    ],
  },
  // 6. Bộ sưu tập 10 Băng đô len tai gấu mới (5x2 = 10 món)
  {
    sheetKey: 'headbandBear',
    defaultCategory: 'hat',
    prefix: 'headband_bear',
    items: [
      { name: 'Băng đô xanh lá tai nâu', xpCost: 0, isStarterFree: true }, // Starter Free #1
      { name: 'Băng đô hồng dâu tây', xpCost: 0, isStarterFree: true }, // Starter Free #2
      { name: 'Băng đô xanh dương đám mây', xpCost: 70 },
      { name: 'Băng đô tím ngôi sao vàng', xpCost: 120 },
      { name: 'Băng đô kem vặn thừng tai nâu', xpCost: 100 },
      { name: 'Băng đô cam đào hoa cúc', xpCost: 90 },
      { name: 'Băng đô xanh mint cầu vồng', xpCost: 140 },
      { name: 'Băng đô đỏ bông tuyết', xpCost: 150 },
      { name: 'Băng đô xanh đậm vũ trụ đính sao vàng', xpCost: 200 }, // Đặc biệt: 200 XP
      { name: 'Băng đô gấu trúc', xpCost: 200 }, // Đặc biệt: 200 XP
    ],
  },
  // 7. Giữ nguyên Phụ kiện cầm tay Sheet E (10 món)
  {
    sheetKey: 'accMagic',
    defaultCategory: 'accessory',
    prefix: 'acc_magic',
    items: [
      { name: 'Quả cầu pha lê tím', xpCost: 190, placement: 'hand' },
      { name: 'Đũa phép ngôi sao vàng', xpCost: 160, placement: 'hand' },
      { name: 'Chìa khóa ngọc lam', xpCost: 140, placement: 'hand' },
      { name: 'Quạt hoa anh đào', xpCost: 120, placement: 'hand' },
      { name: 'La bàn vàng thám hiểm', xpCost: 110, placement: 'hand' },
      { name: 'Sổ phép thuật mặt trăng', xpCost: 180, placement: 'hand' },
      { name: 'Đàn Ukulele gỗ', xpCost: 170, placement: 'hand' },
      { name: 'Đèn lồng hoa sen', xpCost: 210, placement: 'hand' },
      { name: 'Túi vỏ sò ngọc trai', xpCost: 230, placement: 'hand' },
      { name: 'Dây chuyền bình tam giác', xpCost: 260, placement: 'hand' },
    ],
  },
  // 8. Giữ nguyên Phụ kiện cầm tay Sheet F (10 món)
  {
    sheetKey: 'accPlayful',
    defaultCategory: 'accessory',
    prefix: 'acc_playful',
    items: [
      { name: 'Vịt cao su vàng', xpCost: 0, isStarterFree: true, placement: 'hand' },
      { name: 'Đàn guitar điện đỏ', xpCost: 210, placement: 'hand' },
      { name: 'Bóng rổ cam', xpCost: 70, placement: 'hand' },
      { name: 'Bóng đá trắng đen', xpCost: 0, isStarterFree: true, placement: 'hand' },
      { name: 'Túi xách bò sữa', xpCost: 120, placement: 'hand' },
      { name: 'Ly cà phê sữa đá', xpCost: 60, placement: 'hand' },
      { name: 'Hoa hồng đỏ tươi', xpCost: 80, placement: 'hand' },
      { name: 'Miếng pizza phô mai', xpCost: 50, placement: 'hand' },
      { name: 'Kẹo mút trái tim', xpCost: 75, placement: 'hand' },
      { name: 'Cúp vàng chiến thắng', xpCost: 300, placement: 'hand' },
    ],
  },
];

export const COMPANION_WARDROBE_ITEMS: CompanionWardrobeItem[] = SHEET_DEFINITIONS.flatMap((def) => {
  const spec = COMPANION_SHEET_SPECS[def.sheetKey];
  return def.items.map((item, idx) => {
    const category = item.category || def.defaultCategory;
    return {
      id: `${def.prefix}_${idx}`,
      name: item.name,
      category,
      placement: item.placement || (category === 'accessory' ? 'hand' : undefined),
      sheetKey: def.sheetKey,
      sheetUrl: spec.url,
      row: Math.floor(idx / spec.cols),
      col: idx % spec.cols,
      xpCost: item.isStarterFree ? 0 : Math.max(50, Math.min(300, item.xpCost)),
      isStarterFree: Boolean(item.isStarterFree),
    };
  });
});

export const STARTER_FREE_ITEM_IDS: string[] = COMPANION_WARDROBE_ITEMS.filter(
  (it) => it.isStarterFree
).map((it) => it.id);

export const ALL_WARDROBE_ITEM_IDS: string[] = COMPANION_WARDROBE_ITEMS.map((it) => it.id);

export const COMPANION_ITEM_MAP: Record<string, CompanionWardrobeItem> = Object.fromEntries(
  COMPANION_WARDROBE_ITEMS.map((it) => [it.id, it])
);

export interface CompanionBackgroundSpec {
  id: string;
  order: number;
  name: string;
  imageUrl: string;
  xpCost: number;
  isStarterFree: boolean;
  isDarkScene?: boolean;
}

export const COMPANION_BACKGROUNDS: CompanionBackgroundSpec[] = [
  {
    id: 'bg_treehouse',
    order: 1,
    name: 'Nhà cây giữa rừng xanh',
    imageUrl: '/backgrounds/bg-01-nha-cay-rung-xanh.png',
    xpCost: 0,
    isStarterFree: true,
  },
  {
    id: 'bg_space_candy',
    order: 2,
    name: 'Trạm vũ trụ kẹo ngọt',
    imageUrl: '/backgrounds/bg-02-tram-vu-tru-keo-ngot.png',
    xpCost: 50,
    isStarterFree: false,
    isDarkScene: true,
  },
  {
    id: 'bg_sakura_garden',
    order: 3,
    name: 'Vườn anh đào mùa xuân',
    imageUrl: '/backgrounds/bg-03-vuon-anh-dao-mua-xuan.png',
    xpCost: 50,
    isStarterFree: false,
  },
  {
    id: 'bg_purple_sunset',
    order: 4,
    name: 'Hoàng hôn tím trên mây',
    imageUrl: '/backgrounds/bg-04-hoang-hon-tim-tren-may.png',
    xpCost: 50,
    isStarterFree: false,
  },
  {
    id: 'bg_magic_library',
    order: 5,
    name: 'Thư viện phép thuật',
    imageUrl: '/backgrounds/bg-05-thu-vien-phep-thuat.png',
    xpCost: 50,
    isStarterFree: false,
  },
  {
    id: 'bg_candy_kingdom',
    order: 6,
    name: 'Vương quốc kẹo ngọt',
    imageUrl: '/backgrounds/bg-06-vuong-quoc-keo-ngot.png',
    xpCost: 50,
    isStarterFree: false,
  },
  {
    id: 'bg_glowing_mushroom',
    order: 7,
    name: 'Rừng nấm phát sáng',
    imageUrl: '/backgrounds/bg-07-rung-nam-phat-sang.png',
    xpCost: 50,
    isStarterFree: false,
    isDarkScene: true,
  },
  {
    id: 'bg_tropical_beach',
    order: 8,
    name: 'Bãi biển nhiệt đới',
    imageUrl: '/backgrounds/bg-08-bai-bien-nhiet-doi.png',
    xpCost: 50,
    isStarterFree: false,
  },
  {
    id: 'bg_chem_lab',
    order: 9,
    name: 'Phòng thí nghiệm Hóa học',
    imageUrl: '/backgrounds/bg-09-phong-thi-nghiem-hoa-hoc.png',
    xpCost: 0,
    isStarterFree: true,
  },
  {
    id: 'bg_daisy_meadow',
    order: 10,
    name: 'Đồng cúc ban mai',
    imageUrl: '/backgrounds/bg-10-dong-cuc-ban-mai.png',
    xpCost: 50,
    isStarterFree: false,
  },
];

export const DEFAULT_COMPANION_BACKGROUND_ID = 'bg_chem_lab';

export const STARTER_FREE_BACKGROUND_IDS: string[] = COMPANION_BACKGROUNDS.filter(
  (bg) => bg.isStarterFree
).map((bg) => bg.id);

export const ALL_COMPANION_BACKGROUND_IDS: string[] = COMPANION_BACKGROUNDS.map((bg) => bg.id);

export const COMPANION_BACKGROUND_MAP: Record<string, CompanionBackgroundSpec> = Object.fromEntries(
  COMPANION_BACKGROUNDS.map((bg) => [bg.id, bg])
);

export function getCompanionBackgroundSpec(backgroundId?: string | null): CompanionBackgroundSpec {
  if (backgroundId && COMPANION_BACKGROUND_MAP[backgroundId]) {
    return COMPANION_BACKGROUND_MAP[backgroundId];
  }
  return COMPANION_BACKGROUND_MAP[DEFAULT_COMPANION_BACKGROUND_ID] || COMPANION_BACKGROUNDS[8];
}

export const DEFAULT_LAYER_TRANSFORMS: {
  outfit: CompanionLayerTransform;
  hat: CompanionLayerTransform;
  accessory: CompanionLayerTransform;
} = {
  outfit: { scale: 1, offsetX: 0, offsetY: 0 },
  hat: { scale: 1, offsetX: 0, offsetY: 0 },
  accessory: { scale: 1, offsetX: 0, offsetY: 0 },
};

export const COMPANION_DANCE_OPTIONS: Array<{
  id: CompanionDanceStyle;
  label: string;
  animationClass: string;
}> = [
  { id: 'bounce', label: 'Nhún nhảy', animationClass: 'companion-anim-bounce' },
  { id: 'sway', label: 'Múa vui', animationClass: 'companion-anim-sway' },
  { id: 'wave', label: 'Vẫy nghiêng', animationClass: 'companion-anim-wave' },
  { id: 'spin', label: 'Xoay nhẹ', animationClass: 'companion-anim-spin' },
  { id: 'hiphop', label: 'Hiphop', animationClass: 'companion-anim-hiphop' },
];

export interface CompanionVoiceLine {
  id: string;
  text: string;
  audioUrl: string;
}

export const TIRED_VOICE_LINES: CompanionVoiceLine[] = [
  {
    id: 'tired_wait',
    text: 'Tớ đứng đợi cậu nãy giờ mà chưa thấy đâu.',
    audioUrl: '/assets/aistudio/Generated_Audio_December_11__2026_-_9_40PM_2db23fdb.wav',
  },
  {
    id: 'tired_study',
    text: 'Vào học cùng tớ đi mà, tớ buồn thiu luôn nè!',
    audioUrl: '/assets/aistudio/Generated_Audio_December_11__2026_-_9_38PM_5f071c0a.wav',
  },
];

export const HAPPY_VOICE_LINES: CompanionVoiceLine[] = [
  {
    id: 'happy_dance',
    text: 'Nhảy múa cùng tớ nào, cậu siêu đỉnh.',
    audioUrl: '/assets/aistudio/Generated_Audio_December_11__2026_-_9_34PM_5bb546e6.wav',
  },
  {
    id: 'happy_best',
    text: 'Cậu giỏi xỉu luôn, tớ thương cậu nhất!',
    audioUrl: '/assets/aistudio/Generated_Audio_December_11__2026_-_9_33PM_0fdfe658.wav',
  },
];

export const HAPPY_SPEECH_LINES: string[] = HAPPY_VOICE_LINES.map((v) => v.text);

export const TIRED_SPEECH_LINES: string[] = TIRED_VOICE_LINES.map((v) => v.text);

export function evaluateCompanionMood(
  user?: Pick<User, 'role' | 'streak' | 'averageScore'> | null
): {
  isTired: boolean;
  reasonText: string;
} {
  if (!user || user.role === 'admin') {
    return { isTired: false, reasonText: 'Tràn đầy năng lượng' };
  }
  const streakZero = (user.streak || 0) === 0;
  const lowScore = typeof user.averageScore === 'number' && user.averageScore < 5;
  if (streakZero || lowScore) {
    return {
      isTired: true,
      reasonText: streakZero
        ? 'Chuỗi ngày học đang là 0 — cần làm bài để nạp năng lượng'
        : 'Điểm trung bình dưới 5 — linh thú đang chờ cậu tiếp sức',
    };
  }
  return { isTired: false, reasonText: 'Rực rỡ & tràn đầy năng lượng' };
}

export function pickRandomVoiceLine(
  isTired: boolean,
  previousText?: string
): CompanionVoiceLine {
  const pool = isTired ? TIRED_VOICE_LINES : HAPPY_VOICE_LINES;
  if (pool.length <= 1) return pool[0];
  const filtered = previousText ? pool.filter((item) => item.text !== previousText) : pool;
  const source = filtered.length > 0 ? filtered : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export function pickRandomSpeechLine(isTired: boolean, previousLine?: string): string {
  return pickRandomVoiceLine(isTired, previousLine).text;
}

export function getCompanionPetSpec(petId?: CompanionPetId | null): CompanionPetSpec | null {
  if (!petId) return null;
  return COMPANION_PETS.find((p) => p.id === petId) || null;
}

function sanitizeTransform(raw?: Partial<CompanionLayerTransform>): CompanionLayerTransform {
  const scale = Number(raw?.scale);
  const ox = Number(raw?.offsetX);
  const oy = Number(raw?.offsetY);
  return {
    scale: Number.isFinite(scale) ? Math.max(0.5, Math.min(1.45, Number(scale.toFixed(2)))) : 1,
    offsetX: Number.isFinite(ox) ? Math.max(-40, Math.min(40, Math.round(ox))) : 0,
    offsetY: Number.isFinite(oy) ? Math.max(-40, Math.min(40, Math.round(oy))) : 0,
  };
}

export function normalizeUserCompanionData(
  user?: Pick<User, 'role' | 'companion' | 'xp'> | null
): UserCompanionData {
  const isTeacher = user?.role === 'admin';
  const raw = user?.companion;
  const validPetIds = new Set<CompanionPetId>(['sparkle', 'blazing', 'crackling', 'sizzle']);
  const petId: CompanionPetId | null =
    raw?.petId && validPetIds.has(raw.petId) ? raw.petId : null;
  const petLocked = Boolean(petId && raw?.petLocked);
  const prevVersion = Number(raw?.wardrobeVersion || 1);
  const needsOutfitReset = Boolean(raw) && prevVersion < 3;
  const needsHatReset = Boolean(raw) && prevVersion < 4;

  const unlockedSet = new Set<string>(isTeacher ? ALL_WARDROBE_ITEM_IDS : STARTER_FREE_ITEM_IDS);
  if (!isTeacher && Array.isArray(raw?.unlockedItemIds)) {
    for (const id of raw.unlockedItemIds) {
      if (COMPANION_ITEM_MAP[id]) unlockedSet.add(id);
    }
  }

  const unlockedBgSet = new Set<string>(
    isTeacher ? ALL_COMPANION_BACKGROUND_IDS : STARTER_FREE_BACKGROUND_IDS
  );
  if (!isTeacher && Array.isArray(raw?.unlockedBackgroundIds)) {
    for (const bgId of raw.unlockedBackgroundIds) {
      if (COMPANION_BACKGROUND_MAP[bgId]) unlockedBgSet.add(bgId);
    }
  }

  const eq = raw?.equipped || {};
  const canWear = (id?: string | null, expectedCat?: CompanionCategory) => {
    if (!id) return null;
    const item = COMPANION_ITEM_MAP[id];
    if (!item) return null;
    if (expectedCat && item.category !== expectedCat) return null;
    if (!isTeacher && !unlockedSet.has(id)) return null;
    return id;
  };

  const requestedBgId = raw?.backgroundId;
  const activeBackgroundId =
    requestedBgId &&
    COMPANION_BACKGROUND_MAP[requestedBgId] &&
    (isTeacher || unlockedBgSet.has(requestedBgId))
      ? requestedBgId
      : DEFAULT_COMPANION_BACKGROUND_ID;

  const danceRaw = raw?.danceStyle;
  const validDance: CompanionDanceStyle =
    danceRaw === 'bounce' ||
    danceRaw === 'sway' ||
    danceRaw === 'wave' ||
    danceRaw === 'spin' ||
    danceRaw === 'hiphop'
      ? danceRaw
      : 'bounce';

  return {
    petId,
    petLocked,
    selectedAt: raw?.selectedAt,
    wardrobeVersion: COMPANION_WARDROBE_VERSION,
    unlockedItemIds: Array.from(unlockedSet),
    unlockedBackgroundIds: Array.from(unlockedBgSet),
    backgroundId: activeBackgroundId,
    spentXp: isTeacher ? 0 : Math.max(0, Number(raw?.spentXp || 0)),
    equipped: {
      outfitId: canWear(eq.outfitId, 'outfit'),
      hatId: canWear(eq.hatId, 'hat'),
      accessoryId: canWear(eq.accessoryId, 'accessory'),
    },
    transforms: {
      outfit: needsOutfitReset
        ? { ...DEFAULT_LAYER_TRANSFORMS.outfit }
        : sanitizeTransform(raw?.transforms?.outfit),
      hat: needsHatReset
        ? { ...DEFAULT_LAYER_TRANSFORMS.hat }
        : sanitizeTransform(raw?.transforms?.hat),
      accessory: sanitizeTransform(raw?.transforms?.accessory),
    },
    danceStyle: validDance,
    updatedAt: raw?.updatedAt,
  };
}

export function getSpendableCompanionXp(user?: Pick<User, 'role' | 'xp' | 'companion'> | null): number {
  if (!user || user.role === 'admin') return 999999;
  const totalXp = Math.max(0, Number(user.xp || 0));
  const spent = Math.max(0, Number(user.companion?.spentXp || 0));
  return Math.max(0, totalXp - spent);
}

// ================= LocalStorage Persistence =================

const LOCAL_COMPANION_PREFIX = 'chem_user_companion_v1_';

export function saveUserCompanionLocal(userId: string, companion: UserCompanionData): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    localStorage.setItem(`${LOCAL_COMPANION_PREFIX}${userId}`, JSON.stringify(companion));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadUserCompanionLocal(userId: string): UserCompanionData | null {
  if (typeof window === 'undefined' || !userId) return null;
  try {
    const raw = localStorage.getItem(`${LOCAL_COMPANION_PREFIX}${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserCompanionData;
    if (parsed && Number(parsed.wardrobeVersion || 1) < COMPANION_WARDROBE_VERSION) {
      const prevVersion = Number(parsed.wardrobeVersion || 1);
      // Wipe stale old items from localStorage cleanly upon version upgrade
      const cleaned: UserCompanionData = {
        ...parsed,
        wardrobeVersion: COMPANION_WARDROBE_VERSION,
        unlockedItemIds: Array.isArray(parsed.unlockedItemIds)
          ? parsed.unlockedItemIds.filter((id) => Boolean(COMPANION_ITEM_MAP[id]))
          : [],
        unlockedBackgroundIds: Array.isArray(parsed.unlockedBackgroundIds)
          ? parsed.unlockedBackgroundIds.filter((bgId) => Boolean(COMPANION_BACKGROUND_MAP[bgId]))
          : [...STARTER_FREE_BACKGROUND_IDS],
        backgroundId:
          parsed.backgroundId && COMPANION_BACKGROUND_MAP[parsed.backgroundId]
            ? parsed.backgroundId
            : DEFAULT_COMPANION_BACKGROUND_ID,
        equipped: {
          outfitId:
            parsed.equipped?.outfitId && COMPANION_ITEM_MAP[parsed.equipped.outfitId]?.category === 'outfit'
              ? parsed.equipped.outfitId
              : null,
          hatId:
            parsed.equipped?.hatId && COMPANION_ITEM_MAP[parsed.equipped.hatId]?.category === 'hat'
              ? parsed.equipped.hatId
              : null,
          accessoryId:
            parsed.equipped?.accessoryId &&
            COMPANION_ITEM_MAP[parsed.equipped.accessoryId]?.category === 'accessory'
              ? parsed.equipped.accessoryId
              : null,
        },
        transforms: {
          outfit:
            prevVersion < 3
              ? { ...DEFAULT_LAYER_TRANSFORMS.outfit }
              : sanitizeTransform(parsed.transforms?.outfit),
          hat:
            prevVersion < 4
              ? { ...DEFAULT_LAYER_TRANSFORMS.hat }
              : sanitizeTransform(parsed.transforms?.hat),
          accessory: sanitizeTransform(parsed.transforms?.accessory),
        },
      };
      saveUserCompanionLocal(userId, cleaned);
      return cleaned;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function mergeUserWithLocalCompanion(user: User): User {
  const local = loadUserCompanionLocal(user.id);
  const merged: User = { ...user };
  if (local) {
    const serverUpdated = Date.parse(user.companion?.updatedAt || '') || 0;
    const localUpdated = Date.parse(local.updatedAt || '') || 0;
    if (!user.companion && local) {
      merged.companion = local;
    } else if (localUpdated > serverUpdated) {
      merged.companion = local;
    }
  }
  merged.companion = normalizeUserCompanionData(merged);
  return merged;
}
