
export interface NewsSource {
  title: string;
  uri: string;
}

export interface NewsArticle {
  id: string;
  headline: string;
  summary: string;
  category: string;
  sources: NewsSource[];
  imageUrl?: string;
}

export enum NewsCategory {
  GENERAL = 'عام',
  TECHNOLOGY = 'ٹیکنالوجی',
  BUSINESS = 'کاروبار',
  SCIENCE = 'سائنس',
  HEALTH = 'صحت',
  SPORTS = 'کھیل',
  ENTERTAINMENT = 'تفریح',
  SAVED = 'محفوظ شدہ'
}

export interface NewsState {
  articles: NewsArticle[];
  loading: boolean;
  error: string | null;
}
