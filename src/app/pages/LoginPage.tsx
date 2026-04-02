import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GoogleLoginButton } from '../components/GoogleLoginButton';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { toast } from 'sonner';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, googleLogin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const success = await login(email, password);
      if (success) {
        toast.success('Đăng nhập thành công!');
        navigate(from, { replace: true });
      } else {
        toast.error('Email hoặc mật khẩu không đúng!');
      }
    } catch {
      toast.error('Đã xảy ra lỗi. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (accessToken: string) => {
    setGoogleLoading(true);
    try {
      const success = await googleLogin(accessToken);
      if (success) {
        toast.success('Đăng nhập Google thành công!');
        navigate(from, { replace: true });
      } else {
        toast.error('Đăng nhập Google thất bại!');
      }
    } catch {
      toast.error('Đã xảy ra lỗi với Google!');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4 cursor-pointer" onClick={() => navigate('/')}>
            <BookOpen className="size-12 text-blue-600" />
            <div>
              <h1 className="font-bold text-3xl text-blue-600">BookStore</h1>
              <p className="text-sm text-gray-600">Kho sách trực tuyến</p>
            </div>
          </div>
        </div>

        <Card className="p-6 space-y-5">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800">Đăng nhập</h2>
            <p className="text-sm text-gray-500 mt-1">Chào mừng bạn quay lại!</p>
          </div>

          {GOOGLE_CLIENT_ID && (
            <>
              <GoogleLoginButton
                onSuccess={handleGoogleSuccess}
                onError={() => toast.error('Đăng nhập Google thất bại!')}
                loading={googleLoading}
                label="Đăng nhập với Google"
              />
              <div className="flex items-center gap-3">
                <Separator className="flex-1" />
                <span className="text-xs text-gray-400">hoặc</span>
                <Separator className="flex-1" />
              </div>
            </>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mật khẩu</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-600">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="text-blue-600 font-medium hover:underline">
              Đăng ký ngay
            </Link>
          </p>
        </Card>

        <div className="text-center mt-4">
          <Button variant="ghost" onClick={() => navigate('/')}>Quay về trang chủ</Button>
        </div>
      </div>
    </div>
  );
}
