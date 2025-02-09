
export interface Dua {
  id: string;
  title: string;
  arabic: string;
  translation: string;
  source: string;
  repeat: number;
  benefits?: string[];
  time?: string;
}

export interface Category {
  id: string;
  title: string;
  icon: string;
  color: string;
  duas: Dua[];
}

export interface DuaProgress {
  id: string;
  count: number;
}
