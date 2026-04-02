import { Star, ShoppingCart, Bookmark } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Book } from '../types/book';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardFooter } from './ui/card';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

interface BookCardProps {
  book: Book;
  onAddToCart: (book: Book) => void;
}

export function BookCard({ book, onAddToCart }: BookCardProps) {
  const navigate = useNavigate();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const saved = isInWishlist(book.id);
  const discount = book.originalPrice
    ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
    : 0;

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để lưu sách', {
        action: { label: 'Đăng nhập', onClick: () => navigate('/login') },
      });
      return;
    }
    try {
      await toggleWishlist(book.id);
      toast.success(saved ? 'Đã bỏ lưu sách' : 'Đã lưu sách');
    } catch (err: any) {
      toast.error(err.message || 'Không thể lưu sách');
    }
  };

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
      <div onClick={() => navigate(`/book/${book.id}`)}>
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
          <img
            src={book.image}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {discount > 0 && (
            <Badge className="absolute top-2 right-2 bg-red-500">
              -{discount}%
            </Badge>
          )}
          <button
            onClick={handleToggleWishlist}
            className="absolute top-2 left-2 p-1.5 rounded-full bg-white/80 hover:bg-white transition-colors"
          >
            <Bookmark className={`size-4 ${saved ? 'fill-blue-600 text-blue-600' : 'text-gray-500'}`} />
          </button>
        </div>
        <CardContent className="p-4">
          <p className="text-xs text-gray-500 mb-1">{book.category}</p>
          <h3 className="font-semibold line-clamp-2 mb-1">{book.title}</h3>
          <p className="text-sm text-gray-600 mb-2">{book.author}</p>
          
          <div className="flex items-center gap-1 mb-3">
            <Star className="size-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{book.rating}</span>
            <span className="text-xs text-gray-500">({book.reviews})</span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-blue-600">
              {book.price.toLocaleString('vi-VN')}đ
            </span>
            {book.originalPrice && (
              <span className="text-sm text-gray-400 line-through">
                {book.originalPrice.toLocaleString('vi-VN')}đ
              </span>
            )}
          </div>

          {!book.inStock ? (
            <p className="text-xs text-red-500 font-medium mt-2">Hết hàng</p>
          ) : (book.stock ?? 0) < 20 ? (
            <p className="text-xs text-orange-500 font-medium mt-2">Còn {book.stock} cuốn</p>
          ) : null}
        </CardContent>
      </div>
      
      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full"
          disabled={!book.inStock}
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(book);
          }}
        >
          <ShoppingCart className="size-4 mr-2" />
          {book.inStock ? 'Thêm vào giỏ' : 'Hết hàng'}
        </Button>
      </CardFooter>
    </Card>
  );
}
