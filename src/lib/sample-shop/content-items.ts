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
        text: "받을 날을 고르면 그 날짜에 맞춰 구워요",
        href: "/gift",
        startsAt: null,
        endsAt: null,
        enabled: true,
      },
      {
        text: "새해 상자 예약을 받고 있어요",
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
        summary: "받을 날을 먼저 고르세요. 그 날짜에 맞춰 굽고 리본을 묶어요.",
        image: photo("event-newyear.webp"),
        mobileImage: photo("season-newyear.webp"),
        couponId: "PRESENT5000",
        startsAt: day(-2),
        endsAt: day(25),
        status: "published",
        body: [
          text(
            "## 받을 날부터 고르세요\n\n장바구니나 상자 담기 화면의 달력에서 날짜를 고르면 돼요. 준비에 이틀이 걸려서 빨라야 사흘 뒤에 받으세요. 쉬는 날은 달력에서 고를 수 없어요.\n\n댁마다 받는 날이 다르면 주문을 나눠 주세요. 주문 한 건은 한 곳으로, 한 날짜에 보내요.",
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
            "카드에는 60자까지 적어 드려요",
          ),
          text(
            "## 카드에 이렇게 적어 보세요\n\n- 새해 복 많이 받으세요. 올해도 고마웠어요.\n- 바쁘실 때 하나씩 꺼내 드세요.\n- 멀리서 마음만 먼저 보내요.",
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
            "## 색부터 진해요\n\n흑임자를 갈아 넣은 까눌레는 속이 회색이고, 호지차를 우려 넣은 까눌레는 옅은 갈색이에요. 단맛보다 고소한 맛이 먼저 와요.",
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
            "## 한 상자에 모아 담기\n\n6구나 9구 상자를 진한 맛으로만 채워도 좋아요. 쿠폰은 상자 값과 담은 과자 값을 더해 20,000원부터 쓸 수 있어요. [상자 담으러 가기](/gift)",
          ),
        ],
      },
      {
        slug: "plan-your-favors",
        title: "답례품은 두 주 먼저",
        summary: "10개, 20개, 50개 묶음. 받을 날까지 한 번에 정해요.",
        image: photo("favor-duo-touch.webp"),
        mobileImage: photo("season-thanks.webp"),
        couponId: null,
        startsAt: day(-12),
        endsAt: null,
        status: "published",
        body: [
          text(
            "## 개수를 먼저 정해 주세요\n\n모이는 분보다 두세 개 넉넉하게 준비하면 마음이 편해요. 묶음마다 값이 적혀 있으니 옵션에서 개수를 골라 보세요.",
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
            "마실 것을 먼저 정하면 과자 고르기가 쉬워요. 저희가 자주 같이 먹는 짝을 적어 볼게요.\n\n## 홍차\n\n떫은맛이 있어서 버터가 많은 과자와 잘 맞아요. 우유를 넣어 마신다면 얼그레이 휘낭시에를, 그냥 마신다면 레몬 마들렌을 곁들여 보세요.",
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
        summary: "좋아하는 맛 하나, 받는 분이 아는 맛 하나.",
        image: photo("gift-box-section.webp"),
        status: "published",
        publishedAt: day(-26),
        body: [
          text(
            "아홉 칸 앞에서 망설여진다면 이 순서대로 담아 보세요.\n\n1. **아는 맛부터** 플레인 휘낭시에나 꿀 마들렌을 두세 칸에 담아요\n2. **진한 맛은 한두 칸** 흑임자나 초콜릿은 가운데에 두면 색도 살아요\n3. **과일은 떨어뜨려서** 레몬과 유자를 나란히 두면 향이 비슷해져요\n4. **쿠키를 마지막에** 오래 두고 먹기 좋아서 끝까지 남아도 괜찮아요",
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
          "일요일과 새해 첫날, 설 연휴에는 굽지 않아요. 쉬는 날은 받을 날 달력에서 고를 수 없게 표시해 두었어요.\n\n- 준비하는 데 이틀이 걸려요\n- 연휴 앞뒤에는 배송이 하루 이틀 늦어질 수 있어요\n- 명절 선물은 연휴가 시작되기 사흘 전까지 받도록 고르시면 안전해요",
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
        title: "쿠폰은 이렇게 쓰세요",
        pinned: false,
        status: "published",
        publishedAt: day(-28),
        content:
          "이벤트나 마이의 **쿠폰**에서 받은 뒤, 주문서에서 고르면 돼요.\n\n- 주문 한 건에 한 장을 써요\n- 골라 담는 상자는 상자 값과 담은 과자 값을 더해서 계산해요\n- 배송비는 깎이지 않아요\n- 결제하지 않고 취소한 주문의 쿠폰은 바로 돌아와요\n- 결제한 뒤 환불하면 쿠폰은 돌아오지 않고, 실제로 낸 금액을 돌려드려요",
      },
    ],
    faqs: (
      [
        [
          "받을 날을 정할 수 있나요?",
          "네. 장바구니나 상자 담기 화면의 달력에서 고르면 그 날짜에 맞춰 구워 보내요. 날짜를 고르지 않은 낱개 주문은 준비되는 대로 보내요.",
        ],
        [
          "며칠 전에 주문해야 하나요?",
          "준비에 이틀이 걸려요. 달력에서 가장 빠른 날을 볼 수 있어요. 답례품은 두 주 전에 주문해 주시면 좋아요.",
        ],
        [
          "여러 곳으로 나눠 보낼 수 있나요?",
          "주문 한 건은 한 곳으로만 보내요. 받는 곳이 다르면 주문을 나눠 주세요.",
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
          "지금은 택배로만 보내 드려요. 배송비는 3,000원이고 상품 금액이 50,000원 이상이면 무료예요.",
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
