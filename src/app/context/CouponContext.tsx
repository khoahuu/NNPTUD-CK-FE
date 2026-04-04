import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { api } from '../../lib/api';

interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_purchase: number;
  max_uses: number;
  used_count: number;
  expiry_date: string;
  is_active: boolean;
  description?: string;
  created_at: string;
}

interface AppliedCoupon {
  id: string;
  code: string;
  discountAmount: number;
}

interface CouponContextType {
  coupons: Coupon[];
  appliedCoupon: AppliedCoupon | null;
  loading: boolean;
  error: string | null;
  fetchCoupons: () => Promise<void>;
  getCouponById: (id: string) => Promise<Coupon | null>;
  validateCoupon: (code: string, totalPrice: number) => Promise<{ valid: boolean; discountAmount: number; message?: string }>;
  applyCoupon: (couponId: string, totalPrice: number) => Promise<boolean>;
  removeCoupon: () => void;
  createCoupon: (data: Omit<Coupon, 'id' | 'created_at' | 'used_count'>) => Promise<boolean>;
  updateCoupon: (id: string, data: Partial<Coupon>) => Promise<boolean>;
  deleteCoupon: (id: string) => Promise<boolean>;
}

const CouponContext = createContext<CouponContextType | undefined>(undefined);

export function CouponProvider({ children }: { children: ReactNode }) {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCoupons();
    const saved = localStorage.getItem('applied_coupon');
    if (saved) {
      try {
        setAppliedCoupon(JSON.parse(saved));
      } catch {
        localStorage.removeItem('applied_coupon');
      }
    }
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<{ success: boolean; data: Coupon[] }>('/coupons');
      setCoupons(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải mã giảm giá');
    } finally {
      setLoading(false);
    }
  };

  const getCouponById = async (id: string): Promise<Coupon | null> => {
    try {
      const res = await api.get<{ success: boolean; data: Coupon }>(`/coupons/${id}`);
      return res.data;
    } catch {
      return null;
    }
  };

  const validateCoupon = async (
    code: string,
    totalPrice: number
  ): Promise<{ valid: boolean; discountAmount: number; message?: string }> => {
    try {
      const res = await api.post<{
        success: boolean;
        data: { valid: boolean; discountAmount: number; message?: string };
      }>(`/coupons/validate/${code}`, { totalPrice });
      return res.data;
    } catch (err) {
      return {
        valid: false,
        discountAmount: 0,
        message: err instanceof Error ? err.message : 'Mã giảm giá không hợp lệ',
      };
    }
  };

  const applyCoupon = async (couponId: string, totalPrice: number): Promise<boolean> => {
    try {
      const res = await api.post<{
        success: boolean;
        data: { couponId: string; code: string; discountAmount: number };
      }>('/coupons/apply', { couponId, totalPrice });

      const applied: AppliedCoupon = {
        id: res.data.couponId,
        code: res.data.code,
        discountAmount: res.data.discountAmount,
      };
      setAppliedCoupon(applied);
      localStorage.setItem('applied_coupon', JSON.stringify(applied));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi áp dụng mã giảm giá');
      return false;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    localStorage.removeItem('applied_coupon');
  };

  const createCoupon = async (data: Omit<Coupon, 'id' | 'created_at' | 'used_count'>): Promise<boolean> => {
    try {
      setError(null);
      const result = await api.post<{ success: boolean }>('/coupons', data);
      if (result.success) {
        await fetchCoupons();
        return true;
      }
      return false;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Lỗi tạo mã giảm giá';
      setError(errorMsg);
      console.error('Create coupon error:', errorMsg);
      return false;
    }
  };

  const updateCoupon = async (id: string, data: Partial<Coupon>): Promise<boolean> => {
    try {
      setError(null);
      const result = await api.patch<{ success: boolean }>(`/coupons/${id}`, data);
      if (result.success) {
        await fetchCoupons();
        return true;
      }
      return false;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Lỗi cập nhật mã giảm giá';
      setError(errorMsg);
      console.error('Update coupon error:', errorMsg);
      return false;
    }
  };

  const deleteCoupon = async (id: string): Promise<boolean> => {
    try {
      setError(null);
      const result = await api.delete<{ success: boolean }>(`/coupons/${id}`);
      if (result.success) {
        await fetchCoupons();
        return true;
      }
      return false;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Lỗi xóa mã giảm giá';
      setError(errorMsg);
      console.error('Delete coupon error:', errorMsg);
      return false;
    }
  };

  return (
    <CouponContext.Provider
      value={{
        coupons,
        appliedCoupon,
        loading,
        error,
        fetchCoupons,
        getCouponById,
        validateCoupon,
        applyCoupon,
        removeCoupon,
        createCoupon,
        updateCoupon,
        deleteCoupon,
      }}
    >
      {children}
    </CouponContext.Provider>
  );
}

export function useCoupon() {
  const context = useContext(CouponContext);
  if (!context) throw new Error('useCoupon must be used within a CouponProvider');
  return context;
}
