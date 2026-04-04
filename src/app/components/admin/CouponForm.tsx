import { useState, useEffect } from 'react';
import { useCoupon } from '../context/CouponContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { AlertCircle, Check } from 'lucide-react';

interface CouponFormProps {
  couponId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface FormData {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  maxUses: number;
  expiryDate: string;
  isActive: boolean;
  description: string;
}

export function CouponForm({ couponId, onSuccess, onCancel }: CouponFormProps) {
  const { getCouponById, createCoupon, updateCoupon } = useCoupon();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [formData, setFormData] = useState<FormData>({
    code: '',
    discountType: 'percentage',
    discountValue: 0,
    minOrderValue: 0,
    maxUses: 100,
    expiryDate: '',
    isActive: true,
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
        setFormData({
          code: coupon.code,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          minOrderValue: coupon.minOrderValue,
          maxUses: coupon.maxUses,
          expiryDate: coupon.expiryDate.split('T')[0],
          isActive: coupon.isActive,
          description: coupon.description || '',
        });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Lỗi tải dữ liệu mã giảm giá' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.code.trim()) {
      setMessage({ type: 'error', text: 'Vui lòng nhập mã giảm giá' });
      return;
    }
    if (formData.discountValue <= 0) {
      setMessage({ type: 'error', text: 'Giá trị giảm phải lớn hơn 0' });
      return;
    }
    if (!formData.expiryDate) {
      setMessage({ type: 'error', text: 'Vui lòng chọn ngày hết hạn' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const data = {
        ...formData,
        expiryDate: new Date(formData.expiryDate).toISOString(),
        discountValue: Number(formData.discountValue),
        minOrderValue: Number(formData.minOrderValue),
        maxUses: Number(formData.maxUses),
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
            discountType: 'percentage',
            discountValue: 0,
            minOrderValue: 0,
            maxUses: 100,
            expiryDate: '',
            isActive: true,
            description: '',
          });
        }
        setTimeout(() => onSuccess?.(), 1500);
      } else {
        setMessage({ type: 'error', text: 'Lỗi khi lưu mã giảm giá' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Lỗi không xác định' });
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
              <Label htmlFor="discountType">Loại giảm *</Label>
              <Select value={formData.discountType} onValueChange={(value: any) =>
                setFormData({ ...formData, discountType: value })
              }>
                <SelectTrigger id="discountType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Phần trăm (%)</SelectItem>
                  <SelectItem value="fixed">Số tiền (đ)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="discountValue">Giá trị giảm *</Label>
              <Input
                id="discountValue"
                type="number"
                placeholder="VD: 10 hoặc 100000"
                value={formData.discountValue || ''}
                onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })}
                disabled={loading}
              />
            </div>
          </div>

          {/* Giá trị tối thiểu và số lần sử dụng */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="minOrderValue">Giá trị đơn tối thiểu (đ)</Label>
              <Input
                id="minOrderValue"
                type="number"
                placeholder="VD: 500000"
                value={formData.minOrderValue || ''}
                onChange={(e) => setFormData({ ...formData, minOrderValue: Number(e.target.value) })}
                disabled={loading}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="maxUses">Số lần sử dụng tối đa</Label>
              <Input
                id="maxUses"
                type="number"
                placeholder="VD: 100"
                value={formData.maxUses}
                onChange={(e) => setFormData({ ...formData, maxUses: Number(e.target.value) })}
                disabled={loading}
              />
            </div>
          </div>

          {/* Ngày hết hạn */}
          <div className="grid gap-2">
            <Label htmlFor="expiryDate">Ngày hết hạn *</Label>
            <Input
              id="expiryDate"
              type="date"
              value={formData.expiryDate}
              onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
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
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              disabled={loading}
              className="w-4 h-4 rounded border-gray-300"
            />
            <Label htmlFor="isActive" className="cursor-pointer">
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
