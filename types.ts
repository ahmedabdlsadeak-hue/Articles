
export interface Article {
  id: string;
  title: string;
  summary: string;
  content: string;
  author: string;
  date: string;
  category: string;
  imageUrl: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
