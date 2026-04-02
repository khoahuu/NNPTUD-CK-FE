import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, Plus, Minus, Package, Truck, RotateCcw, Trash2, Bookmark } from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { api } from '../../lib/api';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';

interface Review {
  id: number;
  user_id: number;
  book_id: number;
  rating: number;
  comment: string | null;
  reviewer_name: string;
  created_at: string;
}

export function BookDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, getTotalCartItems } = useBooks();
  const { user, isAuthenticated } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [quantity, setQuantity] = useState(1);

  const [book, setBook] = useState<any>(null);
  const [bookLoading, setBookLoading] = useState(true);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setBookLoading(true);
    api.get<{ success: boolean; data: any }>(`/books/${id}`)
      .then((res) => {
        const raw = res.data;
        setBook({
          ...raw,
          id: String(raw.id),
          image: raw.image_url || raw.image || '',
          author: raw.author_name || raw.author || '',
          category: raw.category_name || raw.category || '',
          rating: raw.rating ?? 0,
          reviews: raw.reviews ?? 0,
          inStock: Number(raw.stock) > 0,
        });
      })
      .catch(() => setBook(null))
      .finally(() => setBookLoading(false));
  }, [id]);

  const fetchReviews = () => {
    if (!id) return;
    api.get<{ success: boolean; data: Review[] }>(`/reviews/book/${id}`)
      .then((res) => setReviews(res.data))
      .catch(() => {});
  };

  useEffect(() => { fetchReviews(); }, [id]);

  if (bookLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header cartItemsCount={getTotalCartItems()} />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">Đang tải...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header cartItemsCount={getTotalCartItems()} />
        <main className="flex-1 flex items-center justify-center">
          <Card className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Không tìm thấy sách</h2>
            <p className="text-gray-600 mb-6">Sản phẩm bạn đang tìm kiếm không tồn tại.</p>
            <Button onClick={() => navigate('/')}>Quay về trang chủ</Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const discount = book.originalPrice
    ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
    : 0;

  const handleAddToCart = async () => {
    try {
      await addToCart(book, quantity);
      toast.success(`Đã thêm "${book.title}" vào giỏ hàng`, { description: `Số lượng: ${quantity}` });
    } catch {
      toast.error('Vui lòng đăng nhập để thêm vào giỏ hàng', {
        action: { label: 'Đăng nhập', onClick: () => navigate('/login') },
      });
    }
  };

  const handleBuyNow = async () => {
    try {
      await addToCart(book, quantity);
      navigate('/cart');
    } catch {
      toast.error('Vui lòng đăng nhập để mua hàng', {
        action: { label: 'Đăng nhập', onClick: () => navigate('/login') },
      });
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để lưu sách', {
        action: { label: 'Đăng nhập', onClick: () => navigate('/login') },
      });
      return;
    }
    try {
      const saved = isInWishlist(book.id);
      await toggleWishlist(book.id);
      toast.success(saved ? 'Đã bỏ lưu sách' : 'Đã lưu sách');
    } catch (err: any) {
      toast.error(err.message || 'Không thể lưu sách');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Vui lòng đăng nhập để đánh giá'); return; }
    setSubmitting(true);
    try {
      await api.post('/reviews', { book_id: Number(id), rating: reviewRating, comment: reviewComment });
      toast.success('Đã gửi đánh giá');
      setReviewComment('');
      setReviewRating(5);
      fetchReviews();
    } catch (err: any) {
      toast.error(err.message || 'Gửi đánh giá thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Đã xóa đánh giá');
      fetchReviews();
    } catch (err: any) {
      toast.error(err.message || 'Xóa thất bại');
    }
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header cartItemsCount={getTotalCartItems()} />

      <main className="flex-1 container mx-auto px-4 py-6 md:py-8">
        {/* Book info */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <div>
            <Card className="overflow-hidden sticky top-24">
              <div className="relative aspect-[3/4] bg-gray-100">
                <img src={book.image} alt={book.title} className="w-full h-full object-cover" />
                {discount > 0 && (
                  <Badge className="absolute top-4 right-4 bg-red-500 text-white text-lg px-3 py-1">
                    -{discount}%
                  </Badge>
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <div>
              <Badge className="mb-3">{book.category}</Badge>
              <h1 className="text-3xl md:text-4xl font-bold mb-3">{book.title}</h1>
              <p className="text-lg text-gray-600 mb-4">
                Tác giả: <span className="font-medium text-gray-900">{book.author}</span>
              </p>

              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`size-5 ${i < Math.floor(avgRating ? Number(avgRating) : book.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                  ))}
                </div>
                <span className="font-semibold text-lg">{avgRating ?? book.rating}</span>
                <span className="text-gray-500">({reviews.length || book.reviews} đánh giá)</span>
              </div>

              <div className="flex items-baseline gap-4 mb-6">
                <span className="text-4xl font-bold text-blue-600">
                  {book.price.toLocaleString('vi-VN')}đ
                </span>
                {book.originalPrice && (
                  <span className="text-2xl text-gray-400 line-through">
                    {book.originalPrice.toLocaleString('vi-VN')}đ
                  </span>
                )}
              </div>

              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${book.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {book.inStock
                  ? (book.stock < 20 ? `✓ Còn ${book.stock} cuốn` : '✓ Còn hàng')
                  : '✗ Hết hàng'}
              </div>
            </div>

            <Separator />

            <Card className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <span className="font-medium text-gray-700">Số lượng:</span>
                <div className="flex items-center border-2 rounded-lg">
                  <Button variant="ghost" size="sm" className="h-10 w-10 p-0" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>
                    <Minus className="size-4" />
                  </Button>
                  <span className="px-6 font-semibold text-lg min-w-[3rem] text-center">{quantity}</span>
                  <Button variant="ghost" size="sm" className="h-10 w-10 p-0" onClick={() => setQuantity(Math.min(book.stock ?? 10, quantity + 1))} disabled={quantity >= (book.stock ?? 10)}>
                    <Plus className="size-4" />
                  </Button>
                </div>
              </div>
              <div className="flex gap-3">
                <Button className="flex-1" size="lg" variant="outline" onClick={handleAddToCart} disabled={!book.inStock}>
                  <ShoppingCart className="size-5 mr-2" />Thêm vào giỏ
                </Button>
                <Button className="flex-1" size="lg" onClick={handleBuyNow} disabled={!book.inStock}>
                  <Package className="size-5 mr-2" />Mua ngay
                </Button>
                <Button size="lg" variant="outline" onClick={handleToggleWishlist}>
                  <Bookmark className={`size-5 ${isInWishlist(book.id) ? 'fill-blue-600 text-blue-600' : ''}`} />
                </Button>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4">Thông tin giao hàng</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Truck className="size-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div><p className="font-medium">Giao hàng nhanh</p><p className="text-sm text-gray-600">Nhận hàng trong 2-3 ngày</p></div>
                </div>
                <div className="flex items-start gap-3">
                  <Package className="size-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div><p className="font-medium">Miễn phí vận chuyển</p><p className="text-sm text-gray-600">Cho đơn hàng trên 500.000đ</p></div>
                </div>
                <div className="flex items-start gap-3">
                  <RotateCcw className="size-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div><p className="font-medium">Đổi trả dễ dàng</p><p className="text-sm text-gray-600">Trong vòng 7 ngày</p></div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Description & Details */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Mô tả sản phẩm</h2>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">{book.description}</p>
          </Card>

          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Thông tin chi tiết</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {book.isbn && <div><p className="text-sm text-gray-600 mb-1">ISBN</p><p className="font-medium">{book.isbn}</p></div>}
              {book.publisher && <div><p className="text-sm text-gray-600 mb-1">Nhà xuất bản</p><p className="font-medium">{book.publisher}</p></div>}
              {book.year && <div><p className="text-sm text-gray-600 mb-1">Năm xuất bản</p><p className="font-medium">{book.year}</p></div>}
              {book.pages && <div><p className="text-sm text-gray-600 mb-1">Số trang</p><p className="font-medium">{book.pages} trang</p></div>}
              {book.language && <div><p className="text-sm text-gray-600 mb-1">Ngôn ngữ</p><p className="font-medium">{book.language}</p></div>}
              <div><p className="text-sm text-gray-600 mb-1">Thể loại</p><p className="font-medium">{book.category}</p></div>
              <div><p className="text-sm text-gray-600 mb-1">Tồn kho</p><p className="font-medium">{book.stock ?? 0} cuốn</p></div>
            </div>
          </Card>
        </div>

        {/* Reviews */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold mb-6">Đánh giá sách</h2>

          {/* Submit review */}
          {isAuthenticated ? (
            <form onSubmit={handleSubmitReview} className="mb-8 space-y-3 border-b pb-6">
              <p className="font-medium">Viết đánh giá của bạn</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" onClick={() => setReviewRating(s)}>
                    <Star className={`size-6 cursor-pointer ${s <= reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
              <Textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Nhận xét của bạn về cuốn sách..."
                rows={3}
              />
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Đang gửi...' : 'Gửi đánh giá'}
              </Button>
            </form>
          ) : (
            <p className="mb-6 text-gray-500 border-b pb-4">
              <button className="text-blue-600 underline" onClick={() => navigate('/login')}>Đăng nhập</button> để viết đánh giá.
            </p>
          )}

          {/* Review list */}
          {reviews.length === 0 ? (
            <p className="text-gray-500">Chưa có đánh giá nào.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="flex gap-4 border-b pb-4 last:border-0">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">{r.reviewer_name}</span>
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`size-4 ${i < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                        ))}
                      </div>
                      <span className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString('vi-VN')}</span>
                    </div>
                    {r.comment && <p className="text-gray-700 text-sm">{r.comment}</p>}
                  </div>
                  {(user && (String(user.id) === String(r.user_id) || user.role === 'admin')) && (
                    <button onClick={() => handleDeleteReview(r.id)} className="text-gray-400 hover:text-red-500 self-start">
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>

      <Footer />
    </div>
  );
}
