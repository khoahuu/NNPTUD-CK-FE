import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooks, Book } from '../context/BooksContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { Badge } from '../components/ui/badge';
import { BookForm } from '../components/admin/BookForm';
import { CategorySection } from '../components/admin/CategorySection';
import { UserSection } from '../components/admin/UserSection';
import { OrderSection } from '../components/admin/OrderSection';
import { AuthorSection } from '../components/admin/AuthorSection';
import { CouponSection } from '../components/admin/CouponSection';
import { NewsSection } from '../components/admin/NewsSection';
import {
  BookOpen, Plus, Search, Edit, Trash2, ArrowLeft,
  LayoutDashboard, Tag, Users, ShoppingBag, ChevronRight, PenLine, Ticket, Newspaper,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../components/ui/utils';

type Section = 'books' | 'categories' | 'authors' | 'users' | 'orders' | 'coupons' | 'news';

const NAV_ITEMS: { key: Section; label: string; icon: React.ElementType }[] = [
  { key: 'books', label: 'Sách', icon: BookOpen },
  { key: 'categories', label: 'Danh mục', icon: Tag },
  { key: 'authors', label: 'Tác giả', icon: PenLine },
  { key: 'news', label: 'Tin tức', icon: Newspaper },
  { key: 'users', label: 'Người dùng', icon: Users },
  { key: 'orders', label: 'Đơn hàng', icon: ShoppingBag },
  { key: 'coupons', label: 'Mã giảm giá', icon: Ticket },
];

export function AdminPage() {
  const navigate = useNavigate();
  const { books, addBook, updateBook, deleteBook } = useBooks();
  const [section, setSection] = useState<Section>('books');
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase()) ||
      b.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleFormSubmit = async (data: Omit<Book, 'id'>, file?: File) => {
    try {
      if (editingBook) {
        await updateBook(editingBook.id, data, file);
        toast.success(`Đã cập nhật sách "${data.title}"`);
      } else {
        await addBook(data, file);
        toast.success(`Đã thêm sách "${data.title}"`);
      }
      setIsFormOpen(false);
      setEditingBook(null);
    } catch (err: any) { toast.error(err.message); }
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    const book = books.find((b) => b.id === deletingId);
    try {
      await deleteBook(deletingId);
      toast.success(`Đã xóa sách "${book?.title}"`);
    } catch (err: any) { toast.error(err.message); }
    setDeletingId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-40 h-14 flex items-center px-4 gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
          <ArrowLeft className="size-5" />
        </Button>
        <div className="flex items-center gap-2">
          <LayoutDashboard className="size-5 text-blue-600" />
          <span className="font-semibold text-lg">Quản trị BookStore</span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-56 bg-white border-r flex-shrink-0 flex flex-col py-4">
          <nav className="space-y-1 px-2">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setSection(key)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  section === key
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <Icon className="size-4 flex-shrink-0" />
                <span className="flex-1 text-left">{label}</span>
                {section === key && <ChevronRight className="size-3" />}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          {/* Books Section */}
          {section === 'books' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Sách</h2>
                <Button onClick={() => { setEditingBook(null); setIsFormOpen(true); }} className="gap-2">
                  <Plus className="size-4" />Thêm sách mới
                </Button>
              </div>

              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <Input className="pl-9" placeholder="Tìm kiếm sách..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>

              <div className="bg-white rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-14">Ảnh</TableHead>
                      <TableHead>Tên sách</TableHead>
                      <TableHead>Tác giả</TableHead>
                      <TableHead>Danh mục</TableHead>
                      <TableHead>Giá</TableHead>
                      <TableHead>Tồn kho</TableHead>
                      <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.length === 0 ? (
                      <TableRow><TableCell colSpan={7} className="text-center py-8 text-gray-400">Không tìm thấy sách nào</TableCell></TableRow>
                    ) : filtered.map((book) => (
                      <TableRow key={book.id}>
                        <TableCell>
                          <img src={book.image} alt={book.title} className="w-10 h-14 object-cover rounded" />
                        </TableCell>
                        <TableCell className="font-medium max-w-[180px] truncate">{book.title}</TableCell>
                        <TableCell className="text-gray-600">{book.author}</TableCell>
                        <TableCell><Badge variant="outline">{book.category || '—'}</Badge></TableCell>
                        <TableCell className="font-semibold">{Number(book.price).toLocaleString('vi-VN')}đ</TableCell>
                        <TableCell>
                          <Badge variant={book.inStock ? 'default' : 'secondary'}>
                            {book.stock ?? (book.inStock ? 'Còn' : 'Hết')}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" onClick={() => { setEditingBook(book); setIsFormOpen(true); }}>
                              <Edit className="size-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setDeletingId(book.id)}>
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {section === 'categories' && <CategorySection />}
          {section === 'authors' && <AuthorSection />}
          {section === 'news' && <NewsSection />}
          {section === 'users' && <UserSection />}
          {section === 'orders' && <OrderSection />}
          {section === 'coupons' && <CouponSection />}
        </main>
      </div>

      {/* Book Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingBook ? 'Chỉnh sửa sách' : 'Thêm sách mới'}</DialogTitle>
          </DialogHeader>
          <BookForm
            book={editingBook || undefined}
            onSubmit={handleFormSubmit}
            onCancel={() => { setIsFormOpen(false); setEditingBook(null); }}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>Bạn có chắc muốn xóa sách này? Hành động không thể hoàn tác.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-500 hover:bg-red-600">Xóa</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}