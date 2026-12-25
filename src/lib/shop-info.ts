/** 가게 이름과 정보. 화면 제목, 앱 이름, 공유 문구, 하단 정보가 모두 여기서 나온다. 판매를 시작하기 전에 실제 정보로 바꾼다. */
export const shopInfo = {
  name: "버터아워",
  /** 검색 결과와 공유 미리보기에 나오는 한 문장. */
  description:
    "휘낭시에, 마들렌, 까눌레를 한 칸씩 골라 담는 구움과자 선물 가게",
  company: "버터아워",
  owner: "홍길동",
  businessNumber: "000-00-00000",
  mailOrderNumber: "0000-지역-0000",
  address: "가게 주소",
  /** 하단에 나온다. 비우면 나오지 않는다. */
  hours: "월–토 10:00–19:00",
  phone: "010-0000-0000",
  email: "hello@example.com",
} as const;

/** 리뷰에 함께 적는 항목. 업종에 맞게 바꾼다. 비우면 별점과 글만 받는다. */
export const reviewFields = [
  {
    name: "누구에게",
    options: ["내가 먹으려고", "가족", "친구", "회사", "답례품"],
  },
  { name: "단맛", options: ["덜 달아요", "알맞아요", "달아요"] },
  { name: "보관", options: ["받은 날 먹음", "실온", "냉동했다가 데움"] },
] as const;
