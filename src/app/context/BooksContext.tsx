import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { api } from '../../lib/api';
import { useAuth } from './AuthContext';

export interface Book {
  id: string;
  title: string;
  author: string;       // author_name từ BE (JOIN)
  author_id?: number;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  image_url?: string;
  category: string;     // category_name từ BE (JOIN)
  category_name?: string;
  description: string;
  inStock: boolean;
  stock?: number;
  category_id?: number;
}

export interface CartItem {
  id: string;        // cart_item id (BE) hoặc book.id (local)
  book: Book;
  quantity: number;
}

interface BooksContextType {
  books: Book[];
  loading: boolean;
  fetchBooks: () => Promise<void>;
  addBook: (book: Omit<Book, 'id'>, file?: File) => Promise<void>;
  updateBook: (id: string, book: Partial<Book>, file?: File) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;
  getBookById: (id: string) => Book | undefined;
  cartItems: CartItem[];
  cartLoading: boolean;
  addToCart: (book: Book, quantity?: number) => Promise<void>;
  updateCartQuantity: (bookId: string, quantity: number) => Promise<void>;
  removeFromCart: (bookId: string) => Promise<void>;
  clearCart: () => void;
  getTotalCartItems: () => number;
}

const BooksContext = createContext<BooksContextType | undefined>(undefined);

function normalizeBook(raw: any): Book {
  return {
    ...raw,
    id: String(raw.id),
    image: raw.image_url || raw.image || '',
    author: raw.author_name || raw.author || '',
    category: raw.category_name || raw.category || '',
    rating: Number(raw.avg_rating ?? raw.rating ?? 0),
    reviews: Number(raw.review_count ?? raw.reviews ?? 0),
    inStock: Number(raw.stock) > 0,
  };
}

export function BooksProvider({ children }: { children: ReactNode }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartLoading, setCartLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; data: any[] }>('/books');
      setBooks(res.data.map(normalizeBook));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBooks(); }, []);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) return;
    setCartLoading(true);
    try {
      const res = await api.get<{ success: boolean; data: { items: any[] } }>('/cart');
      setCartItems(res.data.items.map((item: any) => ({
        id: String(item.id),
        quantity: item.quantity,
        book: normalizeBook({
          id: item.book_id,
          title: item.title,
          price: item.price,
          image_url: item.image_url,
          stock: 1,
        }),
      })));
    } catch {
      // giữ nguyên local nếu lỗi
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) fetchCart();
    else setCartItems([]);
  }, [isAuthenticated, fetchCart]);

  const addBook = async (bookData: Omit<Book, 'id'>, file?: File) => {
    if (file) {
      const formData = new FormData();
      formData.append('title', bookData.title);
      formData.append('author_id', String(bookData.author_id ?? ''));
      formData.append('price', String(bookData.price));
      formData.append('stock', String(bookData.stock ?? 0));
      formData.append('category_id', String(bookData.category_id ?? ''));
      formData.append('description', bookData.description);
      formData.append('image', file);
      await api.postForm('/books', formData);
    } else {
      await api.post('/books', {
        title: bookData.title,
        author_id: bookData.author_id ?? null,
        price: bookData.price,
        stock: bookData.stock ?? 0,
        category_id: bookData.category_id ?? null,
        image_url: bookData.image_url || bookData.image || null,
        description: bookData.description,
      });
    }
    await fetchBooks();
  };

  const updateBook = async (id: string, bookData: Partial<Book>, file?: File) => {
    const current = books.find((b) => b.id === id);
    if (file) {
      const formData = new FormData();
      formData.append('title', bookData.title ?? current?.title ?? '');
      formData.append('author_id', String(bookData.author_id ?? current?.author_id ?? ''));
      formData.append('price', String(bookData.price ?? current?.price ?? 0));
      formData.append('stock', String(bookData.stock ?? current?.stock ?? 0));
      formData.append('category_id', String(bookData.category_id ?? current?.category_id ?? ''));
      formData.append('description', bookData.description ?? current?.description ?? '');
      formData.append('image', file);
      await api.postForm(`/books/${id}`, formData);
    } else {
      await api.patch(`/books/${id}`, {
        title: bookData.title ?? current?.title,
        author_id: bookData.author_id ?? current?.author_id ?? null,
        price: bookData.price ?? current?.price,
        stock: bookData.stock ?? current?.stock ?? 0,
        category_id: bookData.category_id ?? current?.category_id ?? null,
        image_url: bookData.image_url || bookData.image || current?.image_url || null,
        description: bookData.description ?? current?.description,
      });
    }
    await fetchBooks();
  };

  const deleteBook = async (id: string) => {
    await api.delete(`/books/${id}`);
    setBooks((prev) => prev.filter((b) => b.id !== id));
  };

  const getBookById = (id: string) => books.find((b) => b.id === id);

  const addToCart = async (book: Book, quantity = 1) => {
    if (!isAuthenticated) throw new Error('unauthenticated');
    await api.post('/cart/items', { book_id: Number(book.id), quantity });
    await fetchCart();
  };

  const updateCartQuantity = async (bookId: string, quantity: number) => {
    if (!isAuthenticated) throw new Error('unauthenticated');
    if (quantity <= 0) { await removeFromCart(bookId); return; }
    const item = cartItems.find((i) => i.book.id === bookId);
    if (!item) return;
    await api.patch(`/cart/items/${item.id}`, { quantity });
    await fetchCart();
  };

  const removeFromCart = async (bookId: string) => {
    if (!isAuthenticated) throw new Error('unauthenticated');
    const item = cartItems.find((i) => i.book.id === bookId);
    if (!item) return;
    await api.delete(`/cart/items/${item.id}`);
    await fetchCart();
  };

  const clearCart = () => setCartItems([]);

  const getTotalCartItems = () => cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <BooksContext.Provider
      value={{
        books, loading, fetchBooks,
        addBook, updateBook, deleteBook, getBookById,
        cartItems, cartLoading, addToCart, updateCartQuantity, removeFromCart, clearCart, getTotalCartItems,
      }}
    >
      {children}
    </BooksContext.Provider>
  );
}

export function useBooks() {
  const context = useContext(BooksContext);
  if (!context) throw new Error('useBooks must be used within BooksProvider');
  return context;
}
