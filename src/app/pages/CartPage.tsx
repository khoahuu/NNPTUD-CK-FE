import { useState } from 'react';
import { Plus, Minus, Trash2, ShoppingBag, Package } from 'lucide-react';
import { useBooks } from '../context/BooksContext';
import { useOrders } from '../context/OrdersContext';
import { useAuth } from '../context/AuthContext';
import { useCoupon } from '../context/CouponContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/button';
import { Separator } from '../components/ui/separator';
import { Input } from '../components/ui/input';
import { CouponApply } from '../components/CouponApply';
import { toast } from 'sonner';
import { useNavigate, Navigate } from 'react-router-dom';
import { Card } from '../components/ui/card';

export function CartPage() {
  const { cartItems, updateCartQuantity, removeFromCart, clearCart, getTotalCartItems, fetchBooks } = useBooks();
  const { placeOrder } = useOrders();
  const { isAuthenticated } = useAuth();
  const { appliedCoupon } = useCoupon();
  const navigate = useNavigate();
  const [shippingAddress, setShippingAddress] = useState('');
  const [checking, setChecking] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const subtotal = cartItems.reduce((sum, item) => sum + item.book.price * item.quantity, 0);
  const shipping = subtotal > 0 ? 30000 : 0;
  const total = Math.max(0, subtotal + shipping - discountAmount);

  const handleCheckout = async () => {
    if (!shippingAddress.trim()) {
      toast.error('Vui lòng nhập địa chỉ giao hàng');
      return;
    }
    setChecking(true);
    try {
      const order = await placeOrder(shippingAddress.trim());
      clearCart();
      await fetchBooks();
      toast.success('Đặt hàng thành công!', {
        description: `Đơn #${order.id} — Tổng tiền: ${Number(order.total_amount).toLocaleString('vi-VN')}đ`,
      });
      navigate('/orders');
    } catch (err: any) {
      toast.error(err.message || 'Đặt hàng thất bại');
    } finally {
      setChecking(false);
    }
  };

  const handleRemoveItem = async (bookId: string, bookTitle: string) => {
    await removeFromCart(bookId);
    toast.info(`Đã xóa "${bookTitle}" khỏi giỏ hàng`);
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header cartItemsCount={getTotalCartItems()} />
        <main className="flex-1 container mx-auto px-4 py-16">
          <Card className="max-w-md mx-auto p-8">
            <div className="flex flex-col items-center text-center">
              <ShoppingBag className="size-24 text-gray-300 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Giỏ hàng trống</h2>
              <p className="text-gray-500 mb-6">
                Bạn chưa có sản phẩm nào trong giỏ hàng. Hãy khám phá và thêm sách yêu thích vào giỏ nhé!
              </p>
              <Button onClick={() => navigate('/')} size="lg">
                Tiếp tục mua sắm
              </Button>
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header cartItemsCount={getTotalCartItems()} />

      <main className="flex-1 container mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Giỏ hàng của bạn</h1>
          <p className="text-gray-600">{cartItems.length} sản phẩm</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <Card key={item.book.id} className="p-4">
                <div className="flex gap-4">
                  <img
                    src={item.book.image}
                    alt={item.book.title}
                    className="w-24 h-32 object-cover rounded flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg mb-1 line-clamp-2">{item.book.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{item.book.author}</p>
                    <span className="text-lg font-bold text-blue-600">
                      {item.book.price.toLocaleString('vi-VN')}đ
                    </span>

                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center border rounded-lg">
                        <Button
                          variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-r-none"
                          onClick={() => updateCartQuantity(item.book.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="size-4" />
                        </Button>
                        <span className="px-4 text-sm font-medium min-w-[3rem] text-center">{item.quantity}</span>
                        <Button
                          variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-l-none"
                          onClick={() => updateCartQuantity(item.book.id, item.quantity + 1)}
                          disabled={item.quantity >= 10}
                        >
                          <Plus className="size-4" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost" size="sm"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleRemoveItem(item.book.id, item.book.title)}
                      >
                        <Trash2 className="size-4 mr-2" />Xóa
                      </Button>
                    </div>
                  </div>

                  <div className="hidden sm:block text-right">
                    <p className="text-sm text-gray-500 mb-1">Thành tiền</p>
                    <p className="text-lg font-bold text-blue-600">
                      {(item.book.price * item.quantity).toLocaleString('vi-VN')}đ
                    </p>
                  </div>
                </div>

                <div className="sm:hidden mt-3 pt-3 border-t flex justify-between items-center">
                  <span className="text-sm text-gray-600">Thành tiền:</span>
                  <span className="text-lg font-bold text-blue-600">
                    {(item.book.price * item.quantity).toLocaleString('vi-VN')}đ
                  </span>
                </div>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24 space-y-4">
              <h2 className="text-lg font-bold">Thông tin đơn hàng</h2>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tạm tính:</span>
                  <span className="font-medium">{subtotal.toLocaleString('vi-VN')}đ</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Phí vận chuyển:</span>
                  <span className="font-medium">{shipping.toLocaleString('vi-VN')}đ</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-green-600 font-medium">
                    <span>{appliedCoupon?.code ? `Giảm (${appliedCoupon.code}):` : 'Giảm giá:'}</span>
                    <span>-{discountAmount.toLocaleString('vi-VN')}đ</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-lg">
                  <span className="font-bold">Tổng cộng:</span>
                  <span className="font-bold text-blue-600">{total.toLocaleString('vi-VN')}đ</span>
                </div>
              </div>

              <CouponApply totalPrice={subtotal} onDiscount={setDiscountAmount} />

              <div className="space-y-2">
                <label className="text-sm font-medium">Địa chỉ giao hàng</label>
                <Input
                  placeholder="Nhập địa chỉ nhận hàng..."
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                />
              </div>

              <Button className="w-full" size="lg" onClick={handleCheckout} disabled={checking}>
                <Package className="size-5 mr-2" />
                {checking ? 'Đang xử lý...' : 'Đặt hàng'}
              </Button>

              <Button variant="outline" className="w-full" onClick={() => navigate('/')}>
                Tiếp tục mua sắm
              </Button>

              <div className="pt-4 border-t">
                <h3 className="font-semibold text-sm mb-3">Thông tin vận chuyển</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Miễn phí vận chuyển cho đơn hàng trên 500.000đ</li>
                  <li>• Giao hàng trong 2-3 ngày</li>
                  <li>• Hỗ trợ đổi trả trong 7 ngày</li>
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
