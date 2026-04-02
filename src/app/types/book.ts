export interface Book {
  id: string;
  title: string;
  author: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  category: string;
  description: string;
  isbn: string;
  publisher: string;
  year: number;
  pages: number;
  language: string;
  inStock: boolean;
}

export interface CartItem {
  book: Book;
  quantity: number;
}
