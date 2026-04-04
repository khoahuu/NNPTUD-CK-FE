import { useState, useEffect } from 'react';
import { useNews, News } from '../../context/NewsContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';
import { Badge } from '../ui/badge';
import { NewsForm } from './NewsForm';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function NewsSection() {
  const { news, fetchNews, addNews, updateNews, deleteNews, total } = useNews();
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<News | null>(null);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const offset = (currentPage - 1) * itemsPerPage;
    fetchNews(itemsPerPage, offset);
  }, [currentPage]);

  const filtered = news.filter((n) =>
    n.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleFormSubmit = async (data: Omit<News, 'id'>, file?: File) => {
    try {
      if (editingNews) {
        await updateNews(editingNews.id, data, file);
        toast.success(`Đã cập nhật tin tức "${data.title}"`);
      } else {
        await addNews(data, file);
        toast.success(`Đã thêm tin tức "${data.title}"`);
      }
      setIsFormOpen(false);
      setEditingNews(null);
      const offset = (currentPage - 1) * itemsPerPage;
      fetchNews(itemsPerPage, offset);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      const newsItem = news.find((n) => n.id === deletingId);
      await deleteNews(deletingId);
      toast.success(`Đã xóa tin tức "${newsItem?.title}"`);
      const offset = (currentPage - 1) * itemsPerPage;
      fetchNews(itemsPerPage, offset);
    } catch (err: any) {
      toast.error(err.message);
    }
    setDeletingId(null);
  };

  const totalPages = Math.ceil(total / itemsPerPage);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Tin tức</h2>
        <Button
          onClick={() => {
            setEditingNews(null);
            setIsFormOpen(true);
          }}
          className="gap-2"
        >
          <Plus className="size-4" />
          Thêm tin tức mới
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
        <Input
          className="pl-9"
          placeholder="Tìm kiếm tin tức..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14">Ảnh</TableHead>
              <TableHead>Tiêu đề</TableHead>
              <TableHead>Tóm tắt</TableHead>
              <TableHead>Ngày công bố</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-gray-400">
                  Không tìm thấy tin tức nào
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((newsItem) => (
                <TableRow key={newsItem.id}>
                  <TableCell>
                    {newsItem.image_url || newsItem.image ? (
                      <img
                        src={newsItem.image_url || newsItem.image}
                        alt={newsItem.title}
                        className="w-12 h-10 object-cover rounded"
                      />
                    ) : (
                      <div className="w-12 h-10 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">
                        No img
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium max-w-[200px] truncate">
                    {newsItem.title}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600 max-w-[250px] truncate">
                    {newsItem.summary || '—'}
                  </TableCell>
                  <TableCell className="text-sm">
                    {new Date(newsItem.published_at).toLocaleDateString('vi-VN')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingNews(newsItem);
                          setIsFormOpen(true);
                        }}
                      >
                        <Edit className="size-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600"
                        onClick={() => setDeletingId(newsItem.id)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Trước
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <Button
              key={page}
              variant={page === currentPage ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </Button>
          ))}
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Sau
          </Button>
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingNews ? 'Cập nhật tin tức' : 'Thêm tin tức mới'}
            </DialogTitle>
          </DialogHeader>
          <NewsForm
            news={editingNews || undefined}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingNews(null);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deletingId !== null} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn chắc chắn muốn xóa tin tức này? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600" onClick={confirmDelete}>
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
