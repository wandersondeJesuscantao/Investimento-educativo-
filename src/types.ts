export interface NewsArticle {
  id: number;
  title: string;
  content: string;
  category: string;
  published_at: string;
}

export interface EducationTerm {
  id: number;
  term: string;
  definition: string;
  category: string;
}

export interface MarketData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  type: 'stock' | 'crypto';
}
