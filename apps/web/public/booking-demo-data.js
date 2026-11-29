export const demoSessionCapacity = 4;
export const demoBookingDays = 30;

export const demoExperiences = {
  bakery: {
    place: ['망원역 2번 출구 앞', '望遠駅 2番出口前'],
    included: ['정해진 빵 1개', '指定のパン1個'],
    price: 22000, salesTarget: 6, duration: 60, starts: ['11:30', '15:00'],
  },
  noodle: {
    place: ['종로3가역 4번 출구 앞', '鍾路3街駅 4番出口前'],
    included: ['칼국수 1그릇', 'カルグクス1杯'],
    price: 24000, salesTarget: 7, duration: 60, starts: ['11:30', '13:00', '17:30'],
  },
  meal: {
    place: ['합정역 8번 출구 앞', '合井駅 8番出口前'],
    included: ['백반 1인 식사', '韓国定食1人分'],
    price: 25000, salesTarget: 8, duration: 60, starts: ['12:00', '13:30', '18:00'],
  },
  pc: {
    place: ['홍대입구역 3번 출구 앞', '弘大入口駅 3番出口前'],
    included: ['PC 90분, 라면 1개', 'PC利用90分、ラーメン1個'],
    price: 29000, salesTarget: 11, duration: 90, starts: ['11:30', '13:30', '15:30', '18:30'],
  },
  market: {
    place: ['망원시장 정문 입구', '望遠市場 正門入口'],
    included: ['정해진 간식 2종', '指定のおやつ2種類'],
    price: 32000, salesTarget: 8, duration: 90, starts: ['11:30', '14:30', '17:30'],
  },
  key: {
    place: ['동대문역 9번 출구 앞', '東大門駅 9番出口前'],
    included: ['키링 1개 기본 재료', 'キーホルダー1個分の基本材料'],
    price: 29000, salesTarget: 6, duration: 90, starts: ['13:00', '16:00'],
  },
  beads: {
    place: ['동대문역 9번 출구 앞', '東大門駅 9番出口前'],
    included: ['팔찌 1개 기본 재료', 'ブレスレット1本分の基本材料'],
    price: 32000, salesTarget: 7, duration: 90, starts: ['13:30', '16:30'],
  },
  pottery: {
    place: ['성수역 3번 출구 앞', '聖水駅 3番出口前'],
    included: ['컵 1개 재료와 소성', 'カップ1個分の材料と焼成'],
    price: 49000, salesTarget: 4, duration: 120, starts: ['14:00', '17:30'],
    shipping: true,
  },
};
