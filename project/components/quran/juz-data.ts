import { JuzInfo } from './types';

export const juzData: JuzInfo[] = [
  {
    id: 1,
    name: "الجزء الأول",
    startPage: 1,
    endPage: 21,
    surahs: [
      { name: "الفاتحة", startPage: 1, endPage: 1 },
      { name: "البقرة", startPage: 2, endPage: 21 }
    ]
  },
  {
    id: 2,
    name: "الجزء الثاني",
    startPage: 22,
    endPage: 41,
    surahs: [
      { name: "البقرة", startPage: 22, endPage: 41 }
    ]
  },
  // ... أضف باقي الأجزاء هنا
];