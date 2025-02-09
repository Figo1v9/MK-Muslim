// Types for Quran section
export interface QuranProgress {
  juz: number;
  page: number;
  percentage: number;
  lastRead: {
    juz: number;
    page: number;
    timestamp: number;
  }[];
}

export interface JuzInfo {
  id: number;
  name: string;
  startPage: number;
  endPage: number;
  surahs: SurahInfo[];
}

export interface SurahInfo {
  name: string;
  startPage: number;
  endPage: number;
}

export const defaultProgress: QuranProgress = {
  juz: 1,
  page: 1,
  percentage: 0,
  lastRead: []
};