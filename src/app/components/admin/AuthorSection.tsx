import { useState, useEffect } from 'react';
import { api } from '../../../lib/api';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface Author { id: number; name: string; bio?: string; }

export function AuthorSection() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<Author | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');

  const fetchAuthors = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ data: Author[] }>('/authors');
      setAuthors(res.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchAuthors(); }, []);

  const openAdd = () => { setEditing(null); setName(''); setBio(''); setIsOpen(true); };
  const openEdit = (a: Author) => { setEditing(a); setName(a.name); setBio(a.bio || ''); setIsOpen(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.patch(`/authors/${editing.id}`, { name, bio });
        toast.success('Đã cập nhật tác giả');
      } else {
        await api.post('/authors', { name, bio });
        toast.success('Đã thêm tác giả');
      }
      setIsOpen(false);
      fetchAuthors();
    } catch (err: any) { toast.error(err.message); }
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      await api.delete(`/authors/${deletingId}`);
      toast.success('Đã xóa tác giả');
      setDeletingId(null);
      fetchAuthors();
    } catch (err: any) { toast.error(err.message); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Tác giả</h2>
        <Button onClick={openAdd} className="gap-2"><Plus className="size-4" />Thêm tác giả</Button>
      </div>

      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">ID</TableHead>
              <TableHead>Tên tác giả</TableHead>
              <TableHead>Tiểu sử</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-gray-400">Đang tải...</TableCell></TableRow>
            ) : authors.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-gray-400">Chưa có tác giả</TableCell></TableRow>
            ) : authors.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="text-gray-500">{a.id}</TableCell>
                <TableCell className="font-medium">{a.name}</TableCell>
                <TableCell className="text-gray-500 max-w-xs truncate">{a.bio || '—'}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(a)}><Edit className="size-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setDeletingId(a.id)}><Trash2 className="size-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Chỉnh sửa tác giả' : 'Thêm tác giả'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Tên tác giả *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Nhập tên tác giả" />
            </div>
            <div className="space-y-2">
              <Label>Tiểu sử</Label>
              <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Nhập tiểu sử..." rows={4} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Hủy</Button>
              <Button type="submit">{editing ? 'Cập nhật' : 'Thêm mới'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>Bạn có chắc muốn xóa tác giả này? Hành động không thể hoàn tác.</AlertDialogDescription>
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
