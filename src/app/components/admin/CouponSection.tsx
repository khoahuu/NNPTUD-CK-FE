import { useState } from 'react';
import { Edit2, Trash2, Plus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useCoupon } from '../../context/CouponContext';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '../ui/alert-dialog';
import { CouponForm } from './CouponForm';
import { Badge } from '../ui/badge';

export function CouponSection() {
  const { coupons, loading, deleteCoupon } = useCoupon();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteCoupon(deleteId);
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  if (showForm || editingId) {
    return (
      <CouponForm
        couponId={editingId || undefined}
        onSuccess={() => {
          setShowForm(false);
          setEditingId(null);
        }}
        onCancel={() => {
          setShowForm(false);
          setEditingId(null);
        }}
      />
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Quản lý mã giảm giá</CardTitle>
            <CardDescription>Tạo, chỉnh sửa và xóa mã giảm giá</CardDescription>
          </div>
          <Button onClick={() => setShowForm(true)} size="sm" className="gap-2">
            <Plus className="size-4" />
            Tạo mới
          </Button>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="text-gray-500">Đang tải dữ liệu...</div>
            </div>
          ) : coupons.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <AlertCircle className="size-12 text-gray-300 mb-3" />
              <p className="text-gray-500">Chưa có mã giảm giá nào</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã</TableHead>
                    <TableHead>Loại</TableHead>
                    <TableHead>Giá trị</TableHead>
                    <TableHead>Tối thiểu</TableHead>
                    <TableHead>Lượt dùng</TableHead>
                    <TableHead>Hết hạn</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead className="text-right">Hành động</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {coupons.map((coupon) => (
                    <TableRow key={coupon.id}>
                      <TableCell className="font-semibold">{coupon.code}</TableCell>
                      <TableCell>
                        {coupon.discount_type === 'percentage' ? 'Phần trăm' : 'Số tiền'}
                      </TableCell>
                      <TableCell>
                        {coupon.discount_type === 'percentage'
                          ? `${coupon.discount_value}%`
                          : `${coupon.discount_value.toLocaleString('vi-VN')}đ`}
                      </TableCell>
                      <TableCell>
                        {coupon.min_purchase > 0
                          ? `${coupon.min_purchase.toLocaleString('vi-VN')}đ`
                          : 'Không'}
                      </TableCell>
                      <TableCell>
                        {coupon.used_count}/{coupon.max_uses}
                      </TableCell>
                      <TableCell>
                        {new Date(coupon.expiry_date).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell>
                        {coupon.is_active ? (
                          <Badge className="bg-green-100 text-green-800 flex items-center gap-1 w-fit">
                            <CheckCircle2 className="size-3" />
                            Hoạt động
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-gray-600">
                            Vô hiệu
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingId(coupon.id)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          >
                            <Edit2 className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteId(coupon.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Xóa mã giảm giá</AlertDialogTitle>
          <AlertDialogDescription>
            Bạn có chắc chắn muốn xóa mã giảm giá này? Hành động này không thể được hoàn tác.
          </AlertDialogDescription>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel disabled={deleting}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting ? 'Đang xóa...' : 'Xóa'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
