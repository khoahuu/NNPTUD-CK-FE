import { useState, useEffect } from 'react';
import { useCoupon } from '../../context/CouponContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { AlertCircle, Check } from 'lucide-react';

interface CouponFormProps {
  couponId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface FormData {
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_purchase: number;
  max_uses: number;
  expiry_date: string;
  is_active: boolean;
  description: string;
}

export function CouponForm({ couponId, onSuccess, onCancel }: CouponFormProps) {
  const { getCouponById, createCoupon, updateCoupon, error: contextError } = useCoupon();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [formData, setFormData] = useState<FormData>({
    code: '',
    discount_type: 'percentage',
    discount_value: 10,
    min_purchase: 0,
    max_uses: 100,
    expiry_date: '',
    is_active: true,
    description: '',
  });

  useEffect(() => {
    if (couponId) {
      loadCoupon();
    }
  }, [couponId]);

  const loadCoupon = async () => {
    if (!couponId) return;
    try {
      const coupon = await getCouponById(couponId);
      if (coupon) {
        // Safely parse expiry_date - handle multiple formats
        let expiryDateStr = '';
        if (coupon.expiry_date) {
          try {
            const date = new Date(coupon.expiry_date);
            expiryDateStr = date.toISOString().split('T')[0];
          } catch {
            expiryDateStr = coupon.expiry_date.split('T')[0] || '';
          }
        }
        setFormData({
          code: coupon.code,
          discount_type: coupon.discount_type,
          discount_value: coupon.discount_value,
          min_purchase: coupon.min_purchase,
          max_uses: coupon.max_uses,
          expiry_date: expiryDateStr,
          is_active: coupon.is_active,
          description: coupon.description || '',
        });
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Lỗi tải dữ liệu mã giảm giá';
      setMessage({ type: 'error', text: errorMsg });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.code.trim()) {
      setMessage({ type: 'error', text: 'Vui lòng nhập mã giảm giá' });
      return;
    }
    if (formData.discount_value <= 0) {
      setMessage({ type: 'error', text: 'Giá trị giảm phải lớn hơn 0' });
      return;
    }
    if (!formData.expiry_date) {
      setMessage({ type: 'error', text: 'Vui lòng chọn ngày hết hạn' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      // Parse date string (format YYYY-MM-DD) properly to avoid timezone issues
      const [year, month, day] = formData.expiry_date.split('-').map(Number);
      const expiryDate = new Date(year, month - 1, day, 0, 0, 0);
      
      const data = {
        ...formData,
        expiry_date: expiryDate.toISOString(),
        discount_value: Number(formData.discount_value) || 0,
        min_purchase: Number(formData.min_purchase) || 0,
        max_uses: Number(formData.max_uses) || 0,
        is_active: Boolean(formData.is_active),
      };

      let success;
      if (couponId) {
        success = await updateCoupon(couponId, data);
      } else {
        success = await createCoupon(data);
      }

      if (success) {
        setMessage({ type: 'success', text: couponId ? 'Cập nhật mã giảm giá thành công!' : 'Tạo mã giảm giá thành công!' });
        if (!couponId) {
          setFormData({
            code: '',
            discount_type: 'percentage',
            discount_value: 10,
            min_purchase: 0,
            max_uses: 100,
            expiry_date: '',
            is_active: true,
            description: '',
          });
        }
        setTimeout(() => onSuccess?.(), 1500);
      } else {
        // Show context error if available, otherwise generic message
        const errorMsg = contextError || 'Lỗi khi lưu mã giảm giá';
        setMessage({ type: 'error', text: errorMsg });
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : contextError || 'Lỗi không xác định';
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{couponId ? 'Cập nhật mã giảm giá' : 'Tạo mã giảm giá mới'}</CardTitle>
        <CardDescription>Điền thông tin chi tiết cho mã giảm giá</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {message && (
            <Alert className={message.type === 'error' ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}>
              {message.type === 'success' ? (
                <Check className="size-4 text-green-600" />
              ) : (
                <AlertCircle className="size-4 text-red-600" />
              )}
              <AlertDescription
                className={message.type === 'error' ? 'text-red-700' : 'text-green-700'}
              >
                {message.text}
              </AlertDescription>
            </Alert>
          )}

          {/* Mã giảm giá */}
          <div className="grid gap-2">
            <Label htmlFor="code">Mã giảm giá *</Label>
            <Input
              id="code"
              placeholder="VD: SUMMER2024"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              disabled={loading || !!couponId}
            />
          </div>

          {/* Loại giảm */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="discount_type">Loại giảm *</Label>
              <Select value={formData.discount_type} onValueChange={(value: any) =>
                setFormData({ ...formData, discount_type: value })
              }>
                <SelectTrigger id="discount_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Phần trăm (%)</SelectItem>
                  <SelectItem value="fixed">Số tiền (đ)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="discount_value">Giá trị giảm *</Label>
              <Input
                id="discount_value"
                type="number"
                placeholder="VD: 10 hoặc 100000"
                value={formData.discount_value || ''}
                onChange={(e) => setFormData({ ...formData, discount_value: Number(e.target.value) })}
                disabled={loading}
              />
            </div>
          </div>

          {/* Giá trị tối thiểu và số lần sử dụng */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="min_purchase">Giá trị đơn tối thiểu (đ)</Label>
              <Input
                id="min_purchase"
                type="number"
                placeholder="VD: 500000"
                value={formData.min_purchase || ''}
                onChange={(e) => setFormData({ ...formData, min_purchase: Number(e.target.value) })}
                disabled={loading}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="max_uses">Số lần sử dụng tối đa</Label>
              <Input
                id="max_uses"
                type="number"
                placeholder="VD: 100"
                value={formData.max_uses}
                onChange={(e) => setFormData({ ...formData, max_uses: Number(e.target.value) })}
                disabled={loading}
              />
            </div>
          </div>

          {/* Ngày hết hạn */}
          <div className="grid gap-2">
            <Label htmlFor="expiry_date">Ngày hết hạn *</Label>
            <Input
              id="expiry_date"
              type="date"
              value={formData.expiry_date}
              onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
              disabled={loading}
            />
          </div>

          {/* Mô tả */}
          <div className="grid gap-2">
            <Label htmlFor="description">Mô tả</Label>
            <Textarea
              id="description"
              placeholder="Nhập mô tả cho mã giảm giá..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={loading}
              rows={3}
            />
          </div>

          {/* Active status */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <input
              type="checkbox"
              id="is_active"
              title="Active status"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              disabled={loading}
              className="w-4 h-4 rounded border-gray-300"
            />
            <Label htmlFor="is_active" className="cursor-pointer">
              Mã giảm giá đang hoạt động
            </Label>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
                Hủy
              </Button>
            )}
            <Button type="submit" disabled={loading}>
              {loading ? 'Đang lưu...' : couponId ? 'Cập nhật' : 'Tạo mới'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
