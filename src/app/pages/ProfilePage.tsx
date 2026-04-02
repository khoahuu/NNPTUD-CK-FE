import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCircle, Mail, Shield, Pencil, X, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBooks } from '../context/BooksContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { toast } from 'sonner';

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, updateProfile } = useAuth();
  const { getTotalCartItems } = useBooks();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Tên không được để trống!');
      return;
    }
    if (password && password.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }
    if (password && password !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp!');
      return;
    }
    setLoading(true);
    const success = await updateProfile(name.trim(), password || undefined);
    setLoading(false);
    if (success) {
      toast.success('Cập nhật thành công!');
      setEditing(false);
      setPassword('');
      setConfirmPassword('');
    } else {
      toast.error('Cập nhật thất bại, vui lòng thử lại!');
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setName(user?.name || '');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header cartItemsCount={getTotalCartItems()} />

      <main className="flex-1 container mx-auto px-4 py-10 max-w-lg">
        <h1 className="text-2xl font-bold mb-6">Thông tin tài khoản</h1>

        <Card className="p-6 space-y-6">
          <div className="flex flex-col items-center gap-3">
            <div className="size-20 rounded-full bg-blue-100 flex items-center justify-center">
              <UserCircle className="size-12 text-blue-600" />
            </div>
            <p className="text-xl font-semibold">{user?.name}</p>
          </div>

          {!editing ? (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <UserCircle className="size-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Họ và tên</p>
                    <p className="text-sm font-medium">{user?.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Mail className="size-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm font-medium">{user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Shield className="size-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Vai trò</p>
                    <p className="text-sm font-medium">{user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}</p>
                  </div>
                </div>
              </div>
              <Button className="w-full gap-2" onClick={() => setEditing(true)}>
                <Pencil className="size-4" />
                Chỉnh sửa thông tin
              </Button>
            </>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Họ và tên</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={user?.email} disabled className="bg-gray-100" />
                <p className="text-xs text-gray-400">Email không thể thay đổi</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mật khẩu mới (để trống nếu không đổi)</Label>
                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              {password && (
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Xác nhận mật khẩu mới</Label>
                  <Input id="confirm-password" type="password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                </div>
              )}
              <div className="flex gap-3">
                <Button className="flex-1 gap-2" onClick={handleSave} disabled={loading}>
                  <Check className="size-4" />
                  {loading ? 'Đang lưu...' : 'Lưu'}
                </Button>
                <Button variant="outline" className="flex-1 gap-2" onClick={handleCancel} disabled={loading}>
                  <X className="size-4" />
                  Hủy
                </Button>
              </div>
            </div>
          )}
        </Card>
      </main>

      <Footer />
    </div>
  );
}
