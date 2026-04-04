import { useState } from 'react';
import { Check, AlertCircle, X } from 'lucide-react';
import { useCoupon } from '../context/CouponContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Alert, AlertDescription } from './ui/alert';

interface CouponApplyProps {
  totalPrice: number;
  onDiscount?: (discountAmount: number) => void;
}

export function CouponApply({ totalPrice, onDiscount }: CouponApplyProps) {
  const { coupons, appliedCoupon, validateCoupon, applyCoupon, removeCoupon } = useCoupon();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleValidate = async () => {
    if (!code.trim()) {
      setMessage({ type: 'error', text: 'Vui lòng nhập mã giảm giá' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const result = await validateCoupon(code, totalPrice);

      if (result.valid) {
        // Find the coupon by code
        const coupon = coupons.find(c => c.code === code.toUpperCase());
        if (coupon) {
          const success = await applyCoupon(coupon.id, totalPrice);
          if (success) {
            setMessage({ type: 'success', text: 'Áp dụng mã giảm giá thành công!' });
            setCode('');
            onDiscount?.(result.discountAmount);
          } else {
            setMessage({ type: 'error', text: 'Lỗi khi áp dụng mã giảm giá' });
          }
        } else {
          setMessage({ type: 'error', text: 'Không tìm thấy mã giảm giá' });
        }
      } else {
        setMessage({ type: 'error', text: result.message || 'Mã giảm giá không hợp lệ' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Lỗi kiểm tra mã giảm giá' });
    } finally {
      setLoading(false);
    }
  };

  if (appliedCoupon) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Check className="size-5 text-green-600" />
            <div>
              <p className="font-semibold text-green-900">Mã giảm giá đã áp dụng</p>
              <p className="text-sm text-green-700">{appliedCoupon.code}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              removeCoupon();
              onDiscount?.(0);
            }}
            className="text-red-500 hover:text-red-600 hover:bg-red-50"
          >
            <X className="size-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          placeholder="Nhập mã giảm giá"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setMessage(null);
          }}
          disabled={loading}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleValidate();
          }}
        />
        <Button onClick={handleValidate} disabled={loading} className="min-w-fit">
          {loading ? 'Đang kiểm tra...' : 'Áp dụng'}
        </Button>
      </div>

      {message && (
        <Alert className={message.type === 'error' ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}>
          <AlertCircle className={`size-4 ${message.type === 'error' ? 'text-red-600' : 'text-green-600'}`} />
          <AlertDescription
            className={message.type === 'error' ? 'text-red-700' : 'text-green-700'}
          >
            {message.text}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
