import { useNavigate, Navigate } from 'react-router-dom';
import { Package, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrders, OrderStatus } from '../context/OrdersContext';
import { useBooks } from '../context/BooksContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
};

const STATUS_VARIANT: Record<OrderStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  confirmed: 'default',
  shipping: 'default',
  delivered: 'secondary',
  cancelled: 'destructive',
};

export function OrdersPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { orders } = useOrders();
  const { getTotalCartItems } = useBooks();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header cartItemsCount={getTotalCartItems()} />

      <main className="flex-1 container mx-auto px-4 py-10 max-w-3xl">
        <h1 className="text-2xl font-bold mb-6">Lịch sử đơn hàng</h1>

        {orders.length === 0 ? (
          <Card className="p-12 flex flex-col items-center text-center gap-4">
            <ShoppingBag className="size-16 text-gray-300" />
            <p className="text-lg font-medium text-gray-500">Bạn chưa có đơn hàng nào</p>
            <Button onClick={() => navigate('/')}>Mua sắm ngay</Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="size-4 text-gray-400" />
                    <span className="font-semibold text-sm">#{order.id}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">
                      {new Date(order.created_at).toLocaleDateString('vi-VN', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </span>
                    <Badge variant={STATUS_VARIANT[order.status]}>
                      {STATUS_LABEL[order.status]}
                    </Badge>
                  </div>
                </div>

                {order.shipping_address && (
                  <p className="text-xs text-gray-500">📍 {order.shipping_address}</p>
                )}

                {order.items && order.items.length > 0 && (
                  <div className="divide-y">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex gap-3 py-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm line-clamp-1">{item.title}</p>
                          <p className="text-xs text-gray-500 mt-1">x{item.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold text-blue-600 whitespace-nowrap">
                          {(item.unit_price * item.quantity).toLocaleString('vi-VN')}đ
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end pt-1 border-t">
                  <span className="text-sm text-gray-500 mr-2">Tổng cộng:</span>
                  <span className="font-bold text-blue-600">
                    {Number(order.total_amount).toLocaleString('vi-VN')}đ
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
