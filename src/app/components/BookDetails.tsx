import { X, Star, ShoppingCart, Plus, Minus } from 'lucide-react';
import { Book } from '../types/book';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import { useState } from 'react';

interface BookDetailsProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (book: Book, quantity: number) => void;
}

export function BookDetails({ book, isOpen, onClose, onAddToCart }: BookDetailsProps) {
  const [quantity, setQuantity] = useState(1);

  if (!book) return null;

  const discount = book.originalPrice
    ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    onAddToCart(book, quantity);
    setQuantity(1);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">Chi tiết sách</DialogTitle>
        </DialogHeader>
        
        <div className="grid md:grid-cols-2 gap-6">
          {/* Image */}
          <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-gray-100">
            <img
              src={book.image}
              alt={book.title}
              className="w-full h-full object-cover"
            />
            {discount > 0 && (
              <Badge className="absolute top-4 right-4 bg-red-500 text-white">
                -{discount}%
              </Badge>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <Badge className="w-fit mb-2">{book.category}</Badge>
            <h2 className="text-2xl font-bold mb-2">{book.title}</h2>
            <p className="text-gray-600 mb-4">Tác giả: {book.author}</p>

            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1">
                <Star className="size-5 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{book.rating}</span>
              </div>
              <span className="text-gray-500">({book.reviews} đánh giá)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-bold text-blue-600">
                {book.price.toLocaleString('vi-VN')}đ
              </span>
              {book.originalPrice && (
                <span className="text-xl text-gray-400 line-through">
                  {book.originalPrice.toLocaleString('vi-VN')}đ
                </span>
              )}
            </div>

            <div className="border-t border-b py-4 mb-6 space-y-2">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-gray-600">ISBN:</span>
                <span className="font-medium">{book.isbn}</span>
                
                <span className="text-gray-600">Nhà xuất bản:</span>
                <span className="font-medium">{book.publisher}</span>
                
                <span className="text-gray-600">Năm xuất bản:</span>
                <span className="font-medium">{book.year}</span>
                
                <span className="text-gray-600">Số trang:</span>
                <span className="font-medium">{book.pages} trang</span>
                
                <span className="text-gray-600">Ngôn ngữ:</span>
                <span className="font-medium">{book.language}</span>
                
                <span className="text-gray-600">Tình trạng:</span>
                <span className="font-medium text-green-600">
                  {book.inStock ? 'Còn hàng' : 'Hết hàng'}
                </span>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-2">Mô tả</h3>
              <p className="text-gray-700 leading-relaxed">{book.description}</p>
            </div>

            <div className="mt-auto">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-gray-600">Số lượng:</span>
                <div className="flex items-center border rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="size-4" />
                  </Button>
                  <span className="px-4 font-semibold">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.min(10, quantity + 1))}
                    disabled={quantity >= 10}
                  >
                    <Plus className="size-4" />
                  </Button>
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={handleAddToCart}
                disabled={!book.inStock}
              >
                <ShoppingCart className="size-5 mr-2" />
                Thêm {quantity} sản phẩm vào giỏ hàng
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
