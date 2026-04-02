import { useNavigate, Navigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useBooks, Book } from '../context/BooksContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { BookCard } from '../components/BookCard';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

export function WishlistPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { wishlist } = useWishlist();
  const { addToCart, getTotalCartItems } = useBooks();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const handleAddToCart = async (book: Book) => {
    try {
      await addToCart(book);
      toast.success(`Đã thêm "${book.title}" vào giỏ hàng`);
    } catch {
      toast.error('Không thể thêm vào giỏ hàng');
    }
  };

  const wishlistAsBooks: Book[] = wishlist.map((item) => ({
    id: String(item.book_id),
    title: item.title,
    price: Number(item.price),
    image: item.image_url,
    author: item.author ?? '',
    rating: 0,
    reviews: 0,
    category: '',
    description: '',
    inStock: true,
    stock: 99,
  }));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header cartItemsCount={getTotalCartItems()} />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Sách đã lưu</h1>
          <p className="text-sm text-gray-500 mt-1">{wishlist.length} sách</p>
        </div>

        {wishlist.length === 0 ? (
          <Card className="p-12 flex flex-col items-center text-center gap-4">
            <Bookmark className="size-16 text-gray-300" />
            <p className="text-lg font-medium text-gray-500">Bạn chưa lưu sách nào</p>
            <Button onClick={() => navigate('/')}>Khám phá sách</Button>
          </Card>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {wishlistAsBooks.map((book) => (
              <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
