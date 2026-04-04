import { useState, useEffect } from 'react';
import { Tag, Calendar, DollarSign, TrendingDown } from 'lucide-react';
import { useCoupon } from '../context/CouponContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { useBooks } from '../context/BooksContext';

export function CouponsPage() {
  const { coupons, loading, fetchCoupons } = useCoupon();
  const { getTotalCartItems } = useBooks();
  const [searchCode, setSearchCode] = useState('');
  const [filteredCoupons, setFilteredCoupons] = useState(coupons);

  useEffect(() => {
    fetchCoupons();
  }, []);

  useEffect(() => {
    const filtered = coupons.filter((coupon) =>
      coupon.code.toLowerCase().includes(searchCode.toLowerCase()) &&
      coupon.is_active &&
      new Date(coupon.expiry_date) > new Date()
    );
    setFilteredCoupons(filtered);
  }, [coupons, searchCode]);

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    // Toast notification would go here
  };

  const isExpired = (expiryDate: string) => new Date(expiryDate) < new Date();
  const canUse = (coupon: any) => coupon.is_active && !isExpired(coupon.expiry_date) && coupon.used_count < coupon.max_uses;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header cartItemsCount={getTotalCartItems()} />
        <main className="flex-1 container mx-auto px-4 py-16">
          <div className="text-center">
            <p className="text-gray-500">Đang tải dữ liệu...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header cartItemsCount={getTotalCartItems()} />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Mã giảm giá</h1>
          <p className="text-gray-600">Khám phá các mã giảm giá hiện có và tiết kiệm hơn khi mua sắm</p>
        </div>

        {/* Search */}
        <div className="mb-8">
          <Input
            placeholder="Tìm kiếm mã giảm giá..."
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            className="max-w-md"
          />
        </div>

        {/* Coupons Grid */}
        {filteredCoupons.length === 0 ? (
          <Card className="text-center py-12">
            <Tag className="size-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Không có mã giảm giá nào</h3>
            <p className="text-gray-500">Vui lòng thử tìm kiếm với mã khác hoặc quay lại sau</p>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCoupons.map((coupon) => {
              const isAvailable = canUse(coupon);
              return (
                <Card
                  key={coupon.id}
                  className={`overflow-hidden transition-all ${isAvailable ? 'hover:shadow-lg' : 'opacity-60'}`}
                >
                  <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 pb-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-2xl font-bold text-blue-600 mb-1">
                          {coupon.code}
                        </CardTitle>
                        <CardDescription>{coupon.description || 'Mã giảm giá'}</CardDescription>
                      </div>
                      {isAvailable ? (
                        <Badge className="bg-green-100 text-green-800">Có sẵn</Badge>
                      ) : isExpired(coupon.expiry_date) ? (
                        <Badge variant="outline" className="text-red-600">Hết hạn</Badge>
                      ) : (
                        <Badge variant="outline">Hết lượt</Badge>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="pt-6 space-y-4">
                    {/* Discount Info */}
                    <div className="bg-blue-50 rounded-lg p-4 flex items-center gap-3">
                      <TrendingDown className="size-5 text-blue-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-600">Giảm</p>
                        <p className="text-lg font-bold text-blue-600">
                          {coupon.discount_type === 'percentage'
                            ? `${coupon.discount_value}%`
                            : `${coupon.discount_value.toLocaleString('vi-VN')}đ`}
                        </p>
                      </div>
                    </div>

                    {/* Min Order Value */}
                    {coupon.min_purchase > 0 && (
                      <div className="flex items-center gap-3 text-sm">
                        <DollarSign className="size-4 text-gray-600" />
                        <span className="text-gray-600">
                          Đơn hàng tối thiểu: <span className="font-semibold">{coupon.min_purchase.toLocaleString('vi-VN')}đ</span>
                        </span>
                      </div>
                    )}

                    {/* Expiry Date */}
                    <div className="flex items-center gap-3 text-sm">
                      <Calendar className="size-4 text-gray-600" />
                      <span className="text-gray-600">
                        Hết hạn:{' '}
                        <span className={isExpired(coupon.expiry_date) ? 'text-red-600 font-semibold' : 'font-semibold'}>
                          {new Date(coupon.expiry_date).toLocaleDateString('vi-VN')}
                        </span>
                      </span>
                    </div>

                    {/* Usage Count */}
                    <div className="text-sm text-gray-600">
                      Lượt sử dụng: {coupon.used_count}/{coupon.max_uses}
                    </div>

                    {/* Copy Button */}
                    <Button
                      onClick={() => handleCopyCoupon(coupon.code)}
                      disabled={!isAvailable}
                      className="w-full"
                      variant={isAvailable ? 'default' : 'secondary'}
                    >
                      {isAvailable ? 'Sao chép mã' : 'Mã không khả dụng'}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
