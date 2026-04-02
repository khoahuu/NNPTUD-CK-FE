import { useState, useEffect } from 'react';
import { api } from '../../../lib/api';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Eye, Check, X } from 'lucide-react';
import { toast } from 'sonner';

interface Order {
  id: number;
  customer_name: string;
  customer_email: string;
  total_amount: number;
  status: string;
  shipping_address: string;
  created_at: string;
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
};

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  confirmed: 'default',
  shipping: 'default',
  completed: 'default',
  cancelled: 'destructive',
};

export function OrderSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: Order[] }>('/orders');
      setOrders(res.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  const openDetail = (o: Order) => { setSelected(o); setNewStatus(o.status); };

  const handleQuickStatus = async (o: Order, status: string) => {
    try {
      await api.patch(`/orders/${o.id}/status`, { status });
      toast.success(status === 'confirmed' ? `Đã xác nhận đơn hàng #${o.id}` : `Đã hủy đơn hàng #${o.id}`);
      fetchOrders();
    } catch (err: any) { toast.error(err.message); }
  };

  const handleStatusChange = async () => {
    if (!selected) return;
    try {
      await api.patch(`/orders/${selected.id}/status`, { status: newStatus });
      toast.success('Đã cập nhật trạng thái đơn hàng');
      setSelected(null);
      fetchOrders();
    } catch (err: any) { toast.error(err.message); }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Đơn hàng</h2>

      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">ID</TableHead>
              <TableHead>Khách hàng</TableHead>
              <TableHead>Tổng tiền</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Ngày đặt</TableHead>
              <TableHead className="text-right w-40">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-gray-400">Đang tải...</TableCell></TableRow>
            ) : orders.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-gray-400">Chưa có đơn hàng</TableCell></TableRow>
            ) : orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="text-gray-500">#{o.id}</TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{o.customer_name}</p>
                    <p className="text-xs text-gray-500">{o.customer_email}</p>
                  </div>
                </TableCell>
                <TableCell className="font-semibold">{Number(o.total_amount).toLocaleString('vi-VN')}đ</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANTS[o.status] || 'outline'}>
                    {STATUS_LABELS[o.status] || o.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-gray-500 text-sm">{new Date(o.created_at).toLocaleDateString('vi-VN')}</TableCell>
                <TableCell>
                  <div className="flex justify-end items-center gap-1">
                    {o.status === 'pending' && (
                      <>
                        <Button
                          variant="ghost" size="icon"
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          title="Xác nhận"
                          onClick={() => handleQuickStatus(o, 'confirmed')}
                        >
                          <Check className="size-4" />
                        </Button>
                        <Button
                          variant="ghost" size="icon"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          title="Hủy đơn"
                          onClick={() => handleQuickStatus(o, 'cancelled')}
                        >
                          <X className="size-4" />
                        </Button>
                      </>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => openDetail(o)}>
                      <Eye className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Chi tiết đơn hàng #{selected?.id}</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-gray-500">Khách hàng</p><p className="font-medium">{selected.customer_name}</p></div>
                <div><p className="text-gray-500">Email</p><p className="font-medium">{selected.customer_email}</p></div>
                <div><p className="text-gray-500">Tổng tiền</p><p className="font-semibold text-blue-600">{Number(selected.total_amount).toLocaleString('vi-VN')}đ</p></div>
                <div><p className="text-gray-500">Ngày đặt</p><p className="font-medium">{new Date(selected.created_at).toLocaleDateString('vi-VN')}</p></div>
                <div className="col-span-2"><p className="text-gray-500">Địa chỉ giao hàng</p><p className="font-medium">{selected.shipping_address}</p></div>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-500">Cập nhật trạng thái</p>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(STATUS_LABELS).map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setSelected(null)}>Đóng</Button>
                <Button onClick={handleStatusChange} disabled={newStatus === selected.status}>Lưu trạng thái</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
