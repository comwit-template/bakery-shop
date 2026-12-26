import type { ContentBlock } from "@/lib/content";
import { freshCoupon } from "@/lib/commerce";
import type { ImageAsset } from "@/lib/image";
import { kstMidnight } from "@/lib/kst";
import type { SampleContent } from "./content";
import { items, pictureSize } from "./items";

/**
 * 견본 이벤트, 쿠폰, 매거진, 공지, 자주 묻는 것. 가게를 열 때 `pnpm seed:catalog` 가 DB 로 옮긴다.
 * 배송과 교환 규칙은 예시이니 실제 규칙으로 바꾼다. 상품은 items.ts 의 id, 사진은 `public/sample/` 의 이름으로 적는다.
 */
const photo = (file: string): ImageAsset => {
  const [width, height] = pictureSize(file);
  return { url: `/sample/${file}`, width, height };
};
const text = (markdown: string): ContentBlock => ({ type: "text", markdown });
const image = (file: string, alt: string, caption?: string): ContentBlock => ({
  type: "image",
  image: photo(file),
  alt,
  caption,
});
const products = (title: string, ...productIds: string[]): ContentBlock => ({
  type: "products",
  title,
  productIds,
});
const idsOf = (...categories: string[]) =>
  items
    .filter((item) => categories.includes(item.category))
    .map((item) => item.id);

export function sampleContent(now = Date.now()): SampleContent {
  /** 오늘 자정에서 며칠 떨어진 자정. 언제 열어도 진행 중으로 보인다. */
  const day = (offset: number) => kstMidnight(now, offset);
  return {
    announcements: [
      {
        text: "도착일에 맞춰 굽고 포장합니다",
        href: "/gift",
        startsAt: null,
        endsAt: null,
        enabled: true,
      },
      {
        text: "새해 선물 세트와 쿠폰 보기",
        href: "/events/new-year-box",
        startsAt: day(-2),
        endsAt: day(25),
        enabled: true,
      },
    ],
    coupons: [
      {
        ...freshCoupon(),
        id: "HELLO3000",
        code: "HELLO3000",
        name: "반가워요 쿠폰",
        value: 3000,
        minAmount: 20000,
      },
      {
        ...freshCoupon(),
        id: "GIFTBOX2000",
        code: "GIFTBOX2000",
        name: "골라 담는 상자 쿠폰",
        value: 2000,
        minAmount: 20000,
        productIds: ["gift-box"],
        startsAt: day(-4),
        endsAt: day(18),
      },
      {
        ...freshCoupon(),
        id: "PRESENT5000",
        code: "PRESENT5000",
        name: "선물 쿠폰",
        value: 5000,
        minAmount: 50000,
        productIds: idsOf("set", "favor"),
        startsAt: day(-2),
        endsAt: day(25),
      },
    ],
    events: [
      {
        slug: "new-year-box",
        title: "새해 인사를 담은 상자",
        summary:
          "원하는 도착일에 맞춰 구워요. 직접 구성한 상자에는 카드 문구도 적어 드려요.",
        image: photo("event-newyear.webp"),
        mobileImage: photo("season-newyear.webp"),
        couponId: "PRESENT5000",
        startsAt: day(-2),
        endsAt: day(25),
        status: "published",
        body: [
          text(
            "## 선물 도착일\n\n굽고 포장하는 데 휴무일을 제외하고 이틀이 걸립니다. 그다음 영업일부터 도착일을 선택할 수 있습니다.\n\n배송지나 도착일이 다르면 각각 주문해 주세요.",
          ),
          products(
            "그대로 건네는 상자",
            "set-afternoon",
            "set-canele",
            "set-tea",
            "pound-chestnut",
          ),
          image(
            "pack-card.webp",
            "버터색 상자의 리본 아래로 빈 카드를 끼우는 손",
            "골라 담는 선물 상자에 카드 문구 60자까지",
          ),
          text(
            "## 카드에 이렇게 적어 보세요\n\n- 지난 한 해 고마웠어요. 새해 복 많이 받으세요.\n- 바쁘실 때 하나씩 꺼내 드세요.\n- 멀리서 마음만 먼저 보내요.",
          ),
          products("맛을 직접 고르고 싶다면", "gift-box"),
        ],
      },
      {
        slug: "deep-winter-flavors",
        title: "겨울에 더 진한 맛",
        summary: "흑임자, 호지차, 다크 초콜릿, 보늬밤. 따뜻한 차와 어울려요.",
        image: photo("event-winter.webp"),
        mobileImage: photo("event-winter-m.webp"),
        couponId: "GIFTBOX2000",
        startsAt: day(-4),
        endsAt: day(18),
        status: "published",
        body: [
          text(
            "## 고소한 까눌레 두 가지\n\n흑임자 까눌레는 반죽과 글레이즈에 모두 흑임자를 넣어요. 호지차 까눌레는 우유에 찻잎을 진하게 우려 구수한 향이 남아요.",
          ),
          image(
            "set-canele-section.webp",
            "바닐라, 흑임자, 호지차 까눌레를 반으로 잘라 나란히 놓은 모습",
            "왼쪽부터 바닐라, 흑임자, 호지차",
          ),
          products(
            "하나씩 담기",
            "canele-sesame",
            "madeleine-choco",
            "cookie-choco",
            "pound-chestnut",
          ),
          text(
            "## 한 상자에 모아 담기\n\n골라 담는 선물 상자는 상자와 과자 합계가 20,000원 이상이면 2,000원 쿠폰을 쓸 수 있습니다. [선물 상자 구성하기](/gift)",
          ),
        ],
      },
      {
        slug: "plan-your-favors",
        title: "답례품은 두 주 먼저",
        summary:
          "한 분께 휘낭시에 2개 또는 사브레 3개씩, 10명분부터 준비합니다.",
        image: photo("favor-duo-touch.webp"),
        mobileImage: photo("season-thanks.webp"),
        couponId: null,
        startsAt: day(-12),
        endsAt: null,
        status: "published",
        body: [
          text(
            "## 한 분께 드릴 구성\n\n10명에게 하나씩 나누려면 휘낭시에 답례품은 10개 묶음, 사브레는 10봉 묶음을 고르면 됩니다.",
          ),
          products("나눠 드리기 좋은 묶음", "favor-duo", "favor-cookie"),
          image(
            "favor-cookie-touch.webp",
            "작은 리본을 묶은 사브레 봉투가 바구니에 가득 담긴 모습",
          ),
          text(
            "## 언제 주문하면 되나요\n\n행사 두 주 전에는 주문해 주세요. 사브레는 받은 날부터 14일, 휘낭시에는 5일 안에 드시는 게 좋으니 날짜가 넉넉하지 않으면 사브레가 편해요.\n\n50개가 넘거나 여러 번 나눠 받아야 하면 이메일로 먼저 알려 주세요.",
          ),
        ],
      },
      {
        slug: "autumn-fig",
        title: "무화과가 있던 가을",
        summary: "말린 무화과를 얹어 구운 과자 모음.",
        image: photo("financier-fig-touch.webp"),
        mobileImage: null,
        couponId: null,
        startsAt: day(-80),
        endsAt: day(-40),
        status: "published",
        body: [
          text(
            "## 씨가 톡톡 씹히는 휘낭시에\n\n말린 무화과를 반죽에도 섞고 위에도 한 조각 얹었어요. 기획전은 끝났지만 무화과 휘낭시에는 계속 구워요.",
          ),
          products(
            "",
            "financier-fig",
            "financier-butter",
            "madeleine-honey",
            "canele-vanilla",
          ),
        ],
      },
    ],
    articles: [
      {
        slug: "why-financiers-are-brown",
        title: "휘낭시에는 왜 갈색인가요",
        summary: "버터를 갈색이 될 때까지 끓이는 데서 시작해요.",
        image: photo("story-butter.webp"),
        status: "published",
        publishedAt: day(-3),
        body: [
          text(
            "휘낭시에에서 나는 구운 견과 같은 향은 버터에서 와요. 버터를 약한 불에 오래 두면 물기가 날아가고, 바닥에 가라앉은 우유 성분이 갈색으로 익어요.\n\n## 버터가 갈색이 되는 순서\n\n1. 버터가 녹으면서 큰 거품이 올라와요\n2. 거품이 잦아들고 지글거리는 소리가 작아져요\n3. 바닥에 갈색 알갱이가 보이면 바로 불에서 내려요\n4. 체에 거르지 않고 알갱이까지 반죽에 넣어요",
          ),
          image(
            "financier-butter-section.webp",
            "반으로 자른 플레인 휘낭시에의 촘촘한 속",
            "가장자리는 진하게, 속은 촉촉하게",
          ),
          text(
            "## 가장자리가 바삭한 이유\n\n얕은 틀에 버터를 바르고 높은 온도에서 짧게 구워요. 틀에 닿은 면이 먼저 익어서 가장자리만 바삭해져요. 하루가 지나면 부드러워지니 바삭한 쪽을 좋아하면 오븐에 2분만 데워 보세요.",
          ),
          products(
            "태운 버터로 굽는 과자",
            "financier-butter",
            "financier-caramel",
            "financier-fig",
            "financier-corn",
          ),
        ],
      },
      {
        slug: "crisp-canele-again",
        title: "까눌레를 다시 바삭하게",
        summary: "하루 지난 까눌레는 오븐이나 에어프라이어에 잠깐.",
        image: photo("canele-vanilla-touch.webp"),
        status: "published",
        publishedAt: day(-9),
        body: [
          text(
            "까눌레 껍질은 시간이 지나면 속의 물기를 머금어 말랑해져요. 다시 데우면 껍질은 바삭해지고 속은 쫀득하게 돌아와요.\n\n## 오븐\n\n180도로 데운 오븐에 5분. 꺼낸 다음 10분쯤 식혀야 껍질이 단단해져요.\n\n## 에어프라이어\n\n170도에 4분. 작은 기계는 빨리 타니 3분에 한 번 들여다보세요.\n\n## 얼려 둔 것\n\n실온에 한 시간 꺼내 두었다가 같은 방법으로 데워요. 전자레인지는 껍질이 질겨져서 권하지 않아요.",
          ),
          image(
            "canele-vanilla-section.webp",
            "반으로 자른 바닐라 까눌레의 벌집 같은 속",
          ),
          products(
            "",
            "canele-vanilla",
            "canele-sesame",
            "set-canele",
            "canele-hojicha",
          ),
        ],
      },
      {
        slug: "pastries-for-tea-and-coffee",
        title: "홍차에 맞는 과자, 커피에 맞는 과자",
        summary: "향이 비슷한 것끼리, 맛은 반대인 것끼리.",
        image: photo("set-tea-touch.webp"),
        status: "published",
        publishedAt: day(-17),
        body: [
          text(
            "## 홍차\n\n떫은맛이 있어서 버터가 많은 과자와 잘 맞아요. 우유를 넣어 마신다면 얼그레이 휘낭시에를, 그냥 마신다면 레몬 마들렌을 곁들여 보세요.",
          ),
          products("홍차 옆에", "financier-earlgrey", "madeleine-lemon"),
          text(
            "## 커피\n\n쓴맛이 진한 커피에는 캐러멜이나 초콜릿처럼 단맛이 또렷한 과자가 어울려요. 산미가 있는 커피라면 호두가 든 쿠키가 편하고요.",
          ),
          products("커피 옆에", "financier-caramel", "cookie-walnut"),
        ],
      },
      {
        slug: "how-to-fill-a-box",
        title: "상자를 채우는 순서",
        summary: "9구 상자에 담기 좋은 맛 조합과 보관 팁.",
        image: photo("gift-box-section.webp"),
        status: "published",
        publishedAt: day(-26),
        body: [
          text(
            "아홉 칸에 부드러운 맛부터 진한 맛까지 나눠 담는 조합이에요.\n\n1. **기본 3칸** 플레인 휘낭시에 2개와 꿀 마들렌 1개\n2. **진한 맛 2칸** 흑임자 까눌레와 초코 딥 마들렌 1개씩\n3. **상큼한 맛 2칸** 레몬 글레이즈 마들렌과 유자 마들렌 1개씩\n4. **바삭한 맛 2칸** 소금버터 쿠키와 메이플 호두 쿠키 1개씩",
          ),
          products("상자 고르기", "gift-box"),
          text(
            "까눌레를 담았다면 받은 날이나 다음 날 드시라고 카드에 적어 주세요. 다른 과자보다 빨리 드시는 게 좋아요.",
          ),
          image(
            "pack-wrap.webp",
            "낱개로 포장한 과자 여섯 개와 빈 버터색 상자",
            "하나씩 따로 포장해서 담아요",
          ),
          products(
            "처음 담기 좋은 네 가지",
            "financier-butter",
            "madeleine-honey",
            "canele-vanilla",
            "cookie-sable",
          ),
        ],
      },
    ],
    notices: [
      {
        id: "holidays",
        title: "연휴에 쉬는 날",
        pinned: true,
        status: "published",
        publishedAt: day(-6),
        content:
          "일요일과 새해 첫날, 설 연휴에는 굽지 않아요. 휴무일에는 도착일을 지정할 수 없습니다.\n\n- 준비하는 데 이틀이 걸려요\n- 연휴 앞뒤에는 배송이 하루 이틀 늦어질 수 있어요\n- 명절 선물은 연휴가 시작되기 사흘 전까지 받도록 고르시면 안전해요",
      },
      {
        id: "canele-day",
        title: "까눌레는 받은 날 드시는 게 좋아요",
        pinned: false,
        status: "published",
        publishedAt: day(-10),
        content:
          "까눌레는 실온에서 하루가 지나면 껍질이 말랑해져요. 바로 드시지 않을 것은 받은 날 하나씩 얼려 주세요. 다시 데우는 방법은 [매거진](/magazine/crisp-canele-again)에 적어 두었어요.",
      },
      {
        id: "season-packing",
        title: "여름과 겨울의 포장",
        pinned: false,
        status: "published",
        publishedAt: day(-21),
        content:
          "더운 달에는 초콜릿을 입힌 과자가 녹지 않게 얼음팩을 함께 넣어요. 겨울에는 얼음팩 없이 보내고, 추운 날 도착한 과자는 실온에 30분쯤 두었다가 드시면 버터 향이 살아나요.",
      },
      {
        id: "coupon-guide",
        title: "쿠폰 사용과 환불",
        pinned: false,
        status: "published",
        publishedAt: day(-28),
        content:
          "이벤트 또는 마이의 **쿠폰**에서 받은 쿠폰을 주문서에서 선택합니다.\n\n- 주문당 한 장만 사용할 수 있습니다.\n- 골라 담는 선물 상자는 상자와 과자 가격을 합산합니다.\n- 배송비는 할인 대상에서 제외합니다.\n- 결제 전 주문을 취소하면 쿠폰을 바로 돌려드립니다.\n- 결제 후에는 실제 결제 금액만 환불하며 쿠폰은 돌려드리지 않습니다.",
      },
    ],
    faqs: (
      [
        [
          "도착일을 지정할 수 있나요?",
          "선물 상자를 직접 구성할 때는 도착일을 선택합니다. 장바구니에서 주문 전체의 도착일을 바꿀 수 있습니다. 낱개 상품은 도착일을 지정하지 않으면 준비하는 대로 발송합니다.",
        ],
        [
          "며칠 전에 주문해야 하나요?",
          "휴무일을 제외하고 준비에 이틀이 걸립니다. 가장 빠른 도착일은 달력에서 확인할 수 있습니다. 답례품은 행사 2주 전 주문을 권합니다.",
        ],
        [
          "여러 곳으로 나눠 보낼 수 있나요?",
          "한 주문은 한 주소로 배송합니다. 배송지가 여러 곳이면 주소별로 나눠 주문해 주세요.",
        ],
        [
          "카드에 글을 적을 수 있나요?",
          "골라 담는 선물 상자에는 60자까지 적어 드려요. 비워 두면 빈 카드를 넣어 보내요.",
        ],
        [
          "얼리면 언제까지 먹을 수 있나요?",
          "휘낭시에와 마들렌은 21일, 까눌레는 14일 안에 드세요. 하나씩 포장한 채로 얼리고, 녹인 것은 다시 얼리지 말아 주세요.",
        ],
        [
          "견과를 못 먹는 사람에게 보내도 되나요?",
          "권해 드리지 않아요. 견과를 넣지 않은 과자도 아몬드와 호두를 쓰는 곳에서 함께 구워요. 상품마다 적힌 알레르기 재료도 꼭 확인해 주세요.",
        ],
        [
          "답례품은 몇 개부터인가요?",
          "10개 묶음부터 있어요. 50개가 넘으면 이메일로 날짜와 개수를 먼저 알려 주세요.",
        ],
        [
          "직접 찾으러 가도 되나요?",
          "택배로만 배송합니다. 배송비는 3,000원이며 쿠폰 할인 전 상품 금액이 50,000원 이상이면 무료입니다.",
        ],
      ] as const
    ).map(([question, answer], index) => ({
      id: `faq-${index + 1}`,
      question,
      answer,
      position: index + 1,
      status: "published" as const,
    })),
  };
}
