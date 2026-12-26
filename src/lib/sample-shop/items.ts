/**
 * 견본 상점의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 사진은 `public/sample/` 에 두고 확장자까지 적는다. 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 */
type Variant = { value: string; price: number; slots?: number; stock?: number };
export type SampleItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  /** 남은 수량. 적지 않으면 40개다. */
  stock?: number;
  description: string;
  images: string[];
  /** 크기나 묶음처럼 하나만 고르는 옵션. 싼 것부터 적는다. `slots` 가 있으면 그만큼 칸이 있는 선물 상자다. */
  variants?: { name: string; items: Variant[] };
  /** 선물 상자 한 칸에 담긴 사진. 있으면 상자에 담을 수 있다. */
  boxImage?: string;
  scenes: { image: string; title: string; text: string }[];
  /** 함께 담기 좋은 상품의 id. */
  pairs?: string[];
  facts: [name: string, value: string][];
};

/** 견본 사진의 크기. 여기 없는 파일은 정사각형 상품 사진(1000×1000)으로 본다. */
export function pictureSize(file: string): [width: number, height: number] {
  if (file.startsWith("banner-")) return [1800, 600];
  // 계절 진열과 이벤트의 휴대폰 사진(`event-*-m`)은 세로다.
  if (/^season-|-m\.webp$/.test(file)) return [1000, 1250];
  if (file.endsWith("-cell.webp")) return [480, 480];
  if (/-(section|touch)\.webp$|^(pack|event|story)-/.test(file))
    return [1200, 900];
  return [1000, 1000];
}

export const categories = [
  { id: "financier", name: "휘낭시에", image: "financier-butter-cell.webp" },
  { id: "madeleine", name: "마들렌", image: "madeleine-honey-cell.webp" },
  { id: "canele", name: "까눌레", image: "canele-vanilla-cell.webp" },
  { id: "cookie", name: "쿠키", image: "cookie-walnut-cell.webp" },
  { id: "pound", name: "파운드", image: "pound-lemon-touch.webp" },
  { id: "set", name: "선물 세트", image: "set-afternoon.webp" },
  { id: "favor", name: "답례품", image: "favor-duo.webp" },
];

const packed = {
  piece: {
    image: "pack-wrap.webp",
    title: "하나씩 따로 포장해요",
    text: "낱개로 밀봉해서 보내요. 상자에 담아도 서로 섞이지 않아요.",
  },
  ribbon: {
    image: "pack-ribbon.webp",
    title: "리본은 손으로 묶어요",
    text: "버터색 상자에 하늘빛 리본을 묶어 그대로 건넬 수 있게 보내요.",
  },
  bag: {
    image: "pack-bag.webp",
    title: "종이 가방도 함께 넣어요",
    text: "들고 가서 드릴 때 쓰기 좋은 크기예요.",
  },
};

type PieceNotes = {
  taste: string;
  weight: string;
  /** 많이 들어간 것부터. 원산지는 실제 재료를 정한 뒤 함께 적는다. */
  made: string;
  allergy: string;
  section: string;
  touch: [title: string, text: string];
};
/** 온라인에서 식품을 팔 때 상세에 있어야 하는 표시. 판매 전에 실제 재료와 원산지로 바꾼다. */
const labels = (
  type: string,
  made: string,
  allergy: string,
): [name: string, value: string][] => [
  ["식품 유형", type],
  ["원재료와 원산지", `${made}. 원산지는 포장에 적어 보내요.`],
  [
    "알레르기 유발 재료",
    `${allergy}. 아몬드와 호두를 쓰는 곳에서 함께 구워요.`,
  ],
];
/** 낱개로 파는 구움과자. 사진 네 장(상품, 단면, 가까이, 상자 칸)의 이름이 id 를 따른다. */
const piece = (
  id: string,
  name: string,
  category: string,
  price: number,
  description: string,
  pairs: string[],
  { taste, weight, made, allergy, section, touch }: PieceNotes,
  stock?: number,
): SampleItem => ({
  id,
  name,
  category,
  price,
  stock,
  description,
  images: [`${id}.webp`, `${id}-section.webp`],
  boxImage: `${id}-cell.webp`,
  pairs,
  scenes: [
    { image: `${id}-section.webp`, title: "한 입 잘라 보면", text: section },
    { image: `${id}-touch.webp`, title: touch[0], text: touch[1] },
    packed.piece,
  ],
  facts: [
    ["맛", taste],
    ["중량", weight],
    ...(category === "canele"
      ? ([
          ["보관 방법", "실온 1일, 더 두실 때는 낱개로 냉동"],
          ["소비기한", "받은 날부터 2일, 냉동하면 14일"],
        ] as [string, string][])
      : category === "cookie"
        ? ([
            ["보관 방법", "직사광선을 피해 서늘한 실온"],
            ["소비기한", "받은 날부터 14일"],
          ] as [string, string][])
        : ([
            ["보관 방법", "실온 보관, 더 두실 때는 낱개로 냉동"],
            ["소비기한", "받은 날부터 5일, 냉동하면 21일"],
          ] as [string, string][])),
    ...labels(category === "cookie" ? "과자" : "빵류", made, allergy),
  ],
});

export const items: SampleItem[] = [
  piece(
    "financier-butter",
    "플레인 휘낭시에",
    "financier",
    2800,
    "태운 버터 향이 진한 기본 휘낭시에예요. 가장자리는 바삭하고 속은 촉촉해요.",
    ["madeleine-lemon", "financier-fig", "cookie-sable"],
    {
      taste: "태운 버터, 구운 아몬드",
      weight: "38g",
      made: "버터, 달걀흰자, 설탕, 아몬드가루, 밀가루",
      allergy: "우유, 달걀, 밀, 아몬드",
      section: "아몬드가루를 넉넉히 넣어 속이 촘촘하고 촉촉해요.",
      touch: ["겉은 바삭, 속은 촉촉", "구운 날에는 가장자리가 특히 바삭해요."],
    },
  ),
  piece(
    "madeleine-lemon",
    "레몬 글레이즈 마들렌",
    "madeleine",
    2900,
    "얇은 레몬 글레이즈가 살짝 깨지는 상큼한 마들렌이에요.",
    ["financier-butter", "madeleine-honey", "canele-vanilla"],
    {
      taste: "레몬, 우유 버터",
      weight: "34g",
      made: "버터, 달걀, 밀가루, 설탕, 레몬즙",
      allergy: "우유, 달걀, 밀",
      section: "볼록한 배꼽 안쪽까지 폭신하게 부풀었어요.",
      touch: [
        "글레이즈는 얇게 한 번",
        "과자가 식은 다음 레몬즙 글레이즈를 입혀요.",
      ],
    },
  ),
  piece(
    "canele-vanilla",
    "바닐라 까눌레",
    "canele",
    3800,
    "진하게 구운 껍질 속에 커스터드처럼 말랑한 속이 들어 있어요.",
    ["financier-caramel", "canele-sesame", "madeleine-yuja"],
    {
      taste: "바닐라, 진한 캐러멜",
      weight: "62g",
      made: "우유, 달걀, 설탕, 밀가루, 버터, 바닐라빈",
      allergy: "우유, 달걀, 밀",
      section: "벌집처럼 구멍이 송송 난 속이 말랑하고 쫀득해요.",
      touch: ["진한 색이 날 때까지", "골마다 윤이 돌 때까지 오래 구워요."],
    },
    12,
  ),
  piece(
    "cookie-saltbutter",
    "소금버터 쿠키",
    "cookie",
    3000,
    "두툼한 버터 쿠키에 소금을 톡톡 올렸어요.",
    ["cookie-choco", "financier-corn", "cookie-walnut"],
    {
      taste: "버터, 소금",
      weight: "52g",
      made: "버터, 밀가루, 설탕, 달걀, 소금",
      allergy: "우유, 달걀, 밀",
      section: "결이 보이게 두껍게 구워 부드럽게 부서져요.",
      touch: [
        "톡 부러지는 두께",
        "2cm 가까이 두툼해서 하나만 먹어도 든든해요.",
      ],
    },
  ),
  piece(
    "financier-fig",
    "무화과 휘낭시에",
    "financier",
    3400,
    "말린 무화과를 얹어 톡톡 씹히는 휘낭시에예요.",
    ["financier-butter", "canele-hojicha", "madeleine-honey"],
    {
      taste: "무화과, 태운 버터",
      weight: "42g",
      made: "버터, 달걀흰자, 설탕, 아몬드가루, 밀가루, 말린 무화과",
      allergy: "우유, 달걀, 밀, 아몬드",
      section: "속에도 무화과를 섞어 씨가 톡톡 씹혀요.",
      touch: ["위에 얹은 무화과 한 조각", "구우면서 가장자리가 쫀득해져요."],
    },
  ),
  piece(
    "madeleine-honey",
    "꿀 마들렌",
    "madeleine",
    2700,
    "꿀을 넣어 결이 부드러운 기본 마들렌이에요.",
    ["madeleine-choco", "financier-earlgrey", "madeleine-lemon"],
    {
      taste: "꿀, 우유 버터",
      weight: "32g",
      made: "버터, 달걀, 밀가루, 설탕, 꿀",
      allergy: "우유, 달걀, 밀",
      section: "꿀이 들어가 다음 날에도 촉촉해요.",
      touch: ["살짝 데우면 갓 구운 맛", "전자레인지에 10초만 데워 보세요."],
    },
  ),
  piece(
    "cookie-choco",
    "더블 초코 쿠키",
    "cookie",
    3500,
    "카카오 반죽에 초콜릿 조각을 가득 넣었어요.",
    ["cookie-saltbutter", "madeleine-choco", "cookie-sable"],
    {
      taste: "카카오, 다크 초콜릿",
      weight: "64g",
      made: "초콜릿, 버터, 밀가루, 설탕, 달걀, 카카오가루",
      allergy: "우유, 달걀, 밀, 대두",
      section: "속은 브라우니처럼 꾸덕해요.",
      touch: ["데우면 초콜릿이 주르륵", "전자레인지에 15초면 충분해요."],
    },
  ),
  piece(
    "financier-corn",
    "옥수수 휘낭시에",
    "financier",
    3300,
    "구운 옥수수 알갱이가 그대로 씹히는 고소한 맛이에요.",
    ["cookie-saltbutter", "financier-caramel", "madeleine-yuja"],
    {
      taste: "구운 옥수수, 버터",
      weight: "42g",
      made: "버터, 달걀흰자, 설탕, 아몬드가루, 밀가루, 옥수수",
      allergy: "우유, 달걀, 밀, 아몬드",
      section: "속까지 옥수수 알갱이가 콕콕 박혀 있어요.",
      touch: ["옥수수는 먼저 구워요", "물기를 날려 단맛이 진해요."],
    },
  ),
  piece(
    "canele-sesame",
    "흑임자 까눌레",
    "canele",
    4200,
    "흑임자를 갈아 넣고 고소한 글레이즈를 올렸어요.",
    ["canele-vanilla", "canele-hojicha", "financier-butter"],
    {
      taste: "흑임자, 캐러멜",
      weight: "66g",
      made: "우유, 달걀, 설탕, 밀가루, 버터, 흑임자",
      allergy: "우유, 달걀, 밀, 참깨(흑임자)",
      section: "흑임자가 고르게 퍼져 속이 회색빛이에요.",
      touch: ["글레이즈도 흑임자로", "껍질이 식은 다음 한 숟가락 올려요."],
    },
    9,
  ),
  piece(
    "madeleine-yuja",
    "유자 마들렌",
    "madeleine",
    3100,
    "유자청을 발라 윤이 나고 향이 오래 남아요.",
    ["financier-corn", "canele-vanilla", "madeleine-honey"],
    {
      taste: "유자, 우유 버터",
      weight: "36g",
      made: "버터, 달걀, 밀가루, 설탕, 유자청",
      allergy: "우유, 달걀, 밀",
      section: "잘게 썬 유자 껍질이 속에도 들어 있어요.",
      touch: [
        "따뜻할 때 유자청을",
        "갓 구운 과자에 발라 속까지 스며들게 해요.",
      ],
    },
  ),
  piece(
    "financier-caramel",
    "소금 캐러멜 휘낭시에",
    "financier",
    3200,
    "말랑한 소금 캐러멜을 가운데에 길게 채웠어요.",
    ["canele-vanilla", "financier-corn", "cookie-choco"],
    {
      taste: "소금 캐러멜, 태운 버터",
      weight: "44g",
      made: "버터, 달걀흰자, 설탕, 아몬드가루, 밀가루, 생크림, 소금",
      allergy: "우유, 달걀, 밀, 아몬드",
      section: "가운데에 말랑한 캐러멜이 숨어 있어요.",
      touch: ["캐러멜은 직접 끓여요", "굳지 않고 흐르는 농도로 맞춰요."],
    },
  ),
  piece(
    "cookie-walnut",
    "메이플 호두 쿠키",
    "cookie",
    3600,
    "메이플 시럽 반죽에 구운 호두를 듬뿍 넣었어요.",
    ["cookie-saltbutter", "financier-earlgrey", "canele-hojicha"],
    {
      taste: "메이플, 구운 호두",
      weight: "66g",
      made: "버터, 밀가루, 호두, 메이플 시럽, 설탕, 달걀",
      allergy: "우유, 달걀, 밀, 호두",
      section: "어디를 베어 물어도 호두가 씹혀요.",
      touch: [
        "겉은 바삭, 가운데는 쫀득",
        "메이플 시럽이 들어가 끝 맛이 깊어요.",
      ],
    },
  ),
  piece(
    "financier-earlgrey",
    "얼그레이 휘낭시에",
    "financier",
    3200,
    "얼그레이 찻잎을 곱게 갈아 넣고 우유 글레이즈를 입혔어요.",
    ["madeleine-honey", "cookie-walnut", "madeleine-lemon"],
    {
      taste: "얼그레이, 우유",
      weight: "40g",
      made: "버터, 달걀흰자, 설탕, 아몬드가루, 밀가루, 얼그레이 찻잎, 우유",
      allergy: "우유, 달걀, 밀, 아몬드",
      section: "곱게 간 찻잎이 속까지 고르게 들어 있어요.",
      touch: ["차 한 잔과 같이", "따뜻한 홍차나 우유와 잘 어울려요."],
    },
  ),
  piece(
    "madeleine-choco",
    "초코 딥 마들렌",
    "madeleine",
    3200,
    "마들렌 끝을 다크 초콜릿에 퐁당 담갔어요.",
    ["cookie-choco", "madeleine-honey", "financier-fig"],
    {
      taste: "다크 초콜릿, 버터",
      weight: "40g",
      made: "버터, 달걀, 밀가루, 설탕, 다크 초콜릿",
      allergy: "우유, 달걀, 밀, 대두",
      section: "바삭한 초콜릿과 폭신한 속이 같이 씹혀요.",
      touch: ["초콜릿은 절반만", "너무 달지 않게 끝부분만 입혀요."],
    },
  ),
  piece(
    "canele-hojicha",
    "호지차 까눌레",
    "canele",
    4200,
    "볶은 찻잎 향이 은은한 까눌레예요.",
    ["canele-sesame", "financier-fig", "cookie-walnut"],
    {
      taste: "호지차, 캐러멜",
      weight: "65g",
      made: "우유, 달걀, 설탕, 밀가루, 버터, 호지차",
      allergy: "우유, 달걀, 밀",
      section: "우유에 호지차를 진하게 우려 반죽해요.",
      touch: ["구수한 끝 맛", "단맛이 적어 어른들께도 좋아요."],
    },
    0,
  ),
  piece(
    "cookie-sable",
    "바닐라 사브레",
    "cookie",
    2400,
    "설탕을 굴려 구운 얇은 쿠키예요. 한 칸에 두 개씩 담아요.",
    ["financier-butter", "cookie-choco", "madeleine-lemon"],
    {
      taste: "바닐라, 버터",
      weight: "30g (2개)",
      made: "버터, 밀가루, 설탕, 달걀, 바닐라빈",
      allergy: "우유, 달걀, 밀",
      section: "입에서 모래알처럼 사르르 부서져요.",
      touch: ["가장자리 설탕이 반짝", "굵은 설탕을 굴려 바삭함을 더했어요."],
    },
  ),
  {
    id: "pound-lemon",
    name: "레몬 파운드",
    category: "pound",
    price: 19000,
    stock: 8,
    description: "레몬 아이싱을 두껍게 올린 한 통이에요. 여덟 조각쯤 나와요.",
    images: ["pound-lemon.webp", "pound-lemon-section.webp"],
    scenes: [
      {
        image: "pound-lemon-section.webp",
        title: "촘촘하고 촉촉한 속",
        text: "레몬 시럽을 한 번 더 발라 끝까지 촉촉해요.",
      },
      {
        image: "pound-lemon-touch.webp",
        title: "아이싱은 두껍게",
        text: "새콤한 아이싱이 굳으면 얇은 사탕처럼 바삭해요.",
      },
      packed.ribbon,
    ],
    pairs: ["madeleine-lemon", "financier-earlgrey", "cookie-sable"],
    facts: [
      ["맛", "레몬, 우유 버터"],
      ["중량", "420g"],
      ["크기", "16 × 7 × 7cm"],
      ["보관 방법", "실온 보관, 자른 뒤에는 밀봉해서 냉장"],
      ["소비기한", "받은 날부터 7일"],
      ...labels("빵류", "버터, 달걀, 밀가루, 설탕, 레몬즙", "우유, 달걀, 밀"),
    ],
  },
  {
    id: "pound-chestnut",
    name: "보늬밤 파운드",
    category: "pound",
    price: 26000,
    stock: 6,
    description: "속껍질째 졸인 밤을 통째로 넣고 위에도 올렸어요.",
    images: ["pound-chestnut.webp", "pound-chestnut-section.webp"],
    scenes: [
      {
        image: "pound-chestnut-section.webp",
        title: "자르면 밤이 통째로",
        text: "어느 쪽을 잘라도 밤이 보이게 넣었어요.",
      },
      {
        image: "pound-chestnut-touch.webp",
        title: "천천히 졸인 보늬밤",
        text: "속껍질을 남겨 향이 진하고 모양이 살아 있어요.",
      },
      packed.ribbon,
    ],
    pairs: ["canele-hojicha", "financier-fig", "cookie-walnut"],
    facts: [
      ["맛", "졸인 밤, 흑설탕"],
      ["중량", "480g"],
      ["크기", "16 × 7 × 8cm"],
      ["보관 방법", "실온 보관, 자른 뒤에는 밀봉해서 냉장"],
      ["소비기한", "받은 날부터 7일"],
      ...labels(
        "빵류",
        "버터, 달걀, 밀가루, 설탕, 밤, 흑설탕",
        "우유, 달걀, 밀",
      ),
    ],
  },
  {
    id: "pound-marble",
    name: "초코 마블 파운드",
    category: "pound",
    price: 21000,
    stock: 10,
    description: "바닐라와 초콜릿 반죽을 섞어 자를 때마다 무늬가 달라요.",
    images: ["pound-marble.webp", "pound-marble-section.webp"],
    scenes: [
      {
        image: "pound-marble-section.webp",
        title: "조각마다 다른 무늬",
        text: "두 가지 반죽을 한 번만 저어 결을 살렸어요.",
      },
      {
        image: "pound-marble-touch.webp",
        title: "반은 초콜릿을 입혀",
        text: "자를 때 얇은 초콜릿이 톡 깨져요.",
      },
      packed.ribbon,
    ],
    pairs: ["cookie-choco", "madeleine-choco", "financier-caramel"],
    facts: [
      ["맛", "바닐라, 다크 초콜릿"],
      ["중량", "440g"],
      ["크기", "16 × 7 × 7cm"],
      ["보관 방법", "실온 보관, 자른 뒤에는 밀봉해서 냉장"],
      ["소비기한", "받은 날부터 7일"],
      ...labels(
        "빵류",
        "버터, 달걀, 밀가루, 설탕, 초콜릿, 바닐라빈",
        "우유, 달걀, 밀, 대두",
      ),
    ],
  },
  {
    id: "gift-box",
    name: "골라 담는 선물 상자",
    category: "set",
    price: 2500,
    description: "상자를 고르고 좋아하는 과자를 한 칸씩 채워요.",
    images: ["gift-box.webp", "gift-box-section.webp"],
    variants: {
      name: "크기",
      items: [
        { value: "4구", price: 2500, slots: 4 },
        { value: "6구", price: 3000, slots: 6 },
        { value: "9구", price: 4000, slots: 9 },
      ],
    },
    scenes: [
      {
        image: "gift-box-section.webp",
        title: "칸마다 다른 맛으로",
        text: "열여섯 가지 구움과자 가운데 골라 채워요.",
      },
      {
        image: "pack-card.webp",
        title: "카드 한 장을 끼워요",
        text: "전하고 싶은 말을 60자까지 적어 드려요.",
      },
      packed.ribbon,
      packed.bag,
    ],
    facts: [
      ["구성", "상자, 리본, 카드, 종이 가방"],
      ["4구", "14 × 14 × 6cm"],
      ["6구", "20 × 14 × 6cm"],
      ["9구", "20 × 20 × 6cm"],
    ],
  },
  {
    id: "set-afternoon",
    name: "오후 네 시 세트",
    category: "set",
    price: 21000,
    stock: 15,
    description: "플레인 휘낭시에 셋, 꿀 마들렌 셋을 담은 기본 선물이에요.",
    images: ["set-afternoon.webp", "set-afternoon-section.webp"],
    scenes: [
      {
        image: "set-afternoon-section.webp",
        title: "휘낭시에 셋, 마들렌 셋",
        text: "처음 드시는 분도 좋아할 기본 맛 두 가지를 골랐어요.",
      },
      {
        image: "set-afternoon-touch.webp",
        title: "리본은 손으로 묶어요",
        text: "버터색 상자에 하늘빛 리본을 묶어 보내요.",
      },
      packed.bag,
    ],
    facts: [
      ["구성", "플레인 휘낭시에 3개, 꿀 마들렌 3개"],
      ["맛", "태운 버터, 꿀"],
      ["중량", "210g"],
      ["보관 방법", "실온 보관, 더 두실 때는 낱개로 냉동"],
      ["소비기한", "받은 날부터 5일, 냉동하면 21일"],
      ...labels(
        "빵류",
        "버터, 달걀흰자, 설탕, 아몬드가루, 밀가루, 꿀",
        "우유, 달걀, 밀, 아몬드",
      ),
    ],
  },
  {
    id: "set-canele",
    name: "까눌레 6구 세트",
    category: "set",
    price: 26000,
    stock: 7,
    description: "바닐라, 흑임자, 호지차 까눌레를 두 개씩 담았어요.",
    images: ["set-canele.webp", "set-canele-section.webp"],
    scenes: [
      {
        image: "set-canele-section.webp",
        title: "세 가지 속을 한 번에",
        text: "바닐라, 흑임자, 호지차의 색이 모두 달라요.",
      },
      {
        image: "set-canele-touch.webp",
        title: "칸마다 하나씩",
        text: "껍질이 눌리지 않게 따로 앉혀 보내요.",
      },
      packed.ribbon,
    ],
    facts: [
      ["구성", "까눌레 6개"],
      ["맛", "바닐라, 흑임자, 호지차"],
      ["중량", "386g"],
      ["보관 방법", "실온 1일, 더 두실 때는 낱개로 냉동"],
      ["소비기한", "받은 날부터 2일, 냉동하면 14일"],
      ...labels(
        "빵류",
        "우유, 달걀, 설탕, 밀가루, 버터, 바닐라빈, 흑임자, 호지차",
        "우유, 달걀, 밀, 참깨(흑임자)",
      ),
    ],
  },
  {
    id: "set-tea",
    name: "홍차와 휘낭시에 세트",
    category: "set",
    price: 34000,
    stock: 10,
    description: "잎차 한 통과 플레인 휘낭시에 네 개를 같이 담았어요.",
    images: ["set-tea.webp", "set-tea-section.webp"],
    scenes: [
      {
        image: "set-tea-section.webp",
        title: "잎차 한 통, 열다섯 잔",
        text: "우유와도 잘 어울리는 진한 홍차예요.",
      },
      {
        image: "set-tea-touch.webp",
        title: "차를 우리는 3분",
        text: "과자는 그사이 오븐에 2분만 데워 보세요.",
      },
      packed.bag,
    ],
    facts: [
      ["구성", "홍차 잎차 40g, 플레인 휘낭시에 4개"],
      ["맛", "홍차, 태운 버터"],
      ["중량", "192g"],
      ["보관 방법", "실온 보관, 과자는 낱개로 냉동해도 좋아요"],
      ["소비기한", "과자는 받은 날부터 5일"],
      ...labels(
        "빵류, 침출차",
        "홍차 잎. 휘낭시에는 버터, 달걀흰자, 설탕, 아몬드가루, 밀가루",
        "우유, 달걀, 밀, 아몬드",
      ),
    ],
  },
  {
    id: "favor-duo",
    name: "휘낭시에 두 개 답례품",
    category: "favor",
    price: 62000,
    description: "플레인 휘낭시에를 두 개씩 담아 리본을 묶었어요.",
    images: ["favor-duo.webp", "favor-duo-section.webp"],
    variants: {
      name: "묶음",
      items: [
        { value: "10개 묶음", price: 62000, stock: 12 },
        { value: "20개 묶음", price: 118000, stock: 6 },
        { value: "50개 묶음", price: 285000, stock: 2 },
      ],
    },
    scenes: [
      {
        image: "favor-duo-section.webp",
        title: "한 분께 두 개씩",
        text: "종이 슬리브에 담아 가방에 넣기 좋은 크기예요.",
      },
      {
        image: "favor-duo-touch.webp",
        title: "바로 나눠 드릴 수 있게",
        text: "리본까지 묶어 상자에 가지런히 담아 보내요.",
      },
    ],
    facts: [
      ["구성", "한 개에 플레인 휘낭시에 2개"],
      ["맛", "태운 버터, 구운 아몬드"],
      ["중량", "한 개 76g"],
      ["크기", "11 × 8 × 3cm"],
      ["보관 방법", "실온 보관"],
      ["소비기한", "받은 날부터 5일"],
      ...labels(
        "빵류",
        "버터, 달걀흰자, 설탕, 아몬드가루, 밀가루",
        "우유, 달걀, 밀, 아몬드",
      ),
    ],
  },
  {
    id: "favor-cookie",
    name: "사브레 한 봉 답례품",
    category: "favor",
    price: 42000,
    description: "바닐라 사브레 세 개를 투명한 봉투에 담았어요.",
    images: ["favor-cookie.webp", "favor-cookie-section.webp"],
    variants: {
      name: "묶음",
      items: [
        { value: "10봉 묶음", price: 42000, stock: 14 },
        { value: "20봉 묶음", price: 80000, stock: 7 },
        { value: "50봉 묶음", price: 192000, stock: 3 },
      ],
    },
    scenes: [
      {
        image: "favor-cookie-section.webp",
        title: "한 봉에 세 개",
        text: "두고 드셔도 바삭해서 미리 준비하기 좋아요.",
      },
      {
        image: "favor-cookie-touch.webp",
        title: "작은 리본으로 마무리",
        text: "아이들 모임이나 회사 답례에도 부담이 없어요.",
      },
    ],
    facts: [
      ["구성", "한 봉에 바닐라 사브레 3개"],
      ["맛", "바닐라, 버터"],
      ["중량", "한 봉 45g"],
      ["크기", "8 × 14cm"],
      ["보관 방법", "직사광선을 피해 서늘한 실온"],
      ["소비기한", "받은 날부터 14일"],
      ...labels("과자", "버터, 밀가루, 설탕, 달걀, 바닐라빈", "우유, 달걀, 밀"),
    ],
  },
];

/** `category`, `product`, `path` 가운데 하나를 고르면 그 화면으로 이어진다. */
export const banners: {
  image: string;
  color: string;
  title: string;
  text: string;
  category?: string;
  product?: string;
  path?: string;
}[] = [
  {
    image: "banner-1.webp",
    color: "#efcd89",
    title: "한 칸씩 골라 담는 선물 상자",
    text: "4구, 6구, 9구에 좋아하는 맛만 채워요.",
    path: "/gift",
  },
  {
    image: "banner-2.webp",
    color: "#ccdbed",
    title: "버터 향이 번지는 오후 네 시",
    text: "태운 버터로 굽는 휘낭시에",
    category: "financier",
  },
  {
    image: "banner-3.webp",
    color: "#f6ecd7",
    title: "리본까지 묶어서 보내 드려요",
    text: "그대로 건네는 선물 세트",
    category: "set",
  },
  {
    image: "banner-4.webp",
    color: "#f3cfa6",
    title: "밤을 통째로 올린 보늬밤 파운드",
    text: "자르면 속에도 밤이 가득",
    product: "pound-chestnut",
  },
];

/** 사진이 있는 진열은 PC 에서 사진 옆에 세 개씩 두 줄로 놓이므로 여섯 개가 딱 맞는다. */
export const sections: { title: string; image?: string; items: string[] }[] = [
  {
    title: "하나씩 담는 구움과자",
    items: [
      "financier-butter",
      "madeleine-lemon",
      "canele-vanilla",
      "cookie-saltbutter",
      "financier-fig",
      "madeleine-honey",
      "cookie-choco",
      "financier-corn",
      "canele-sesame",
      "madeleine-yuja",
    ],
  },
  {
    title: "새해 인사는 달콤하게",
    image: "season-newyear.webp",
    items: [
      "set-afternoon",
      "set-tea",
      "gift-box",
      "set-canele",
      "pound-chestnut",
      "pound-lemon",
    ],
  },
  {
    title: "차 한 잔 곁에 두는 과자",
    items: [
      "financier-earlgrey",
      "canele-hojicha",
      "cookie-walnut",
      "cookie-sable",
      "madeleine-choco",
      "financier-caramel",
      "canele-vanilla",
      "madeleine-honey",
      "pound-marble",
      "financier-butter",
    ],
  },
  {
    title: "고마운 분이 많을 때",
    image: "season-thanks.webp",
    items: [
      "favor-duo",
      "favor-cookie",
      "gift-box",
      "cookie-sable",
      "financier-butter",
      "madeleine-lemon",
    ],
  },
];

/** 관리자 설정의 "선물 상자" 칸. 일요일과 새해 첫날, 설 연휴에 쉬고 이틀 동안 준비한다. */
export const gift = {
  closedWeekdays: [0],
  closedDates: ["2027-01-01", "2027-02-06", "2027-02-08", "2027-02-09"],
  prepDays: 2,
  maxDays: 45,
  phrases: [
    "늘 고마운 마음을 담았어요.",
    "생일 축하해요. 달콤한 하루 보내세요.",
    "새해 복 많이 받으세요.",
    "그동안 고생 많았어요.",
  ],
};

export const detailNotice = "사진, 가격, 재료 표시는 예시예요.";
