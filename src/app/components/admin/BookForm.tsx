import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { Book } from '../../context/BooksContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface Category { id: number; name: string; }
interface Author { id: number; name: string; }

interface BookFormProps {
  book?: Book;
  onSubmit: (data: Omit<Book, 'id'>) => void;
  onCancel: () => void;
}

export function BookForm({ book, onSubmit, onCancel }: BookFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);

  const [title, setTitle] = useState(book?.title || '');
  const [authorId, setAuthorId] = useState(book?.author_id ? String(book.author_id) : '');
  const [categoryId, setCategoryId] = useState(book?.category_id ? String(book.category_id) : '');
  const [price, setPrice] = useState(book?.price ? String(book.price) : '');
  const [stock, setStock] = useState(book?.stock != null ? String(book.stock) : '0');
  const [imageUrl, setImageUrl] = useState(book?.image_url || book?.image || '');
  const [description, setDescription] = useState(book?.description || '');
  const [errors, setErrors] = useState<{ title?: string; price?: string }>({});

  useEffect(() => {
    api.get<{ data: Category[] }>('/categories').then((r) => setCategories(r.data));
    api.get<{ data: Author[] }>('/authors').then((r) => setAuthors(r.data));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { title?: string; price?: string } = {};
    if (!title.trim()) errs.title = 'Vui lòng nhập tên sách';
    if (!price || Number(price) <= 0) errs.price = 'Vui lòng nhập giá hợp lệ';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    onSubmit({
      title: title.trim(),
      author: authors.find((a) => String(a.id) === authorId)?.name || '',
      author_id: authorId ? Number(authorId) : undefined,
      price: Number(price),
      stock: Number(stock) || 0,
      image_url: imageUrl,
      image: imageUrl,
      description,
      category_id: categoryId ? Number(categoryId) : undefined,
      category: categories.find((c) => String(c.id) === categoryId)?.name || '',
      rating: book?.rating ?? 0,
      reviews: book?.reviews ?? 0,
      inStock: Number(stock) > 0,
    } as any);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2 md:col-span-2">
          <Label>Tên sách *</Label>
          <Input value={title} onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: undefined })); }} placeholder="Nhập tên sách" />
          {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}
        </div>

        <div className="space-y-2">
          <Label>Tác giả</Label>
          <Select value={authorId} onValueChange={setAuthorId}>
            <SelectTrigger><SelectValue placeholder="Chọn tác giả" /></SelectTrigger>
            <SelectContent>
              {authors.map((a) => <SelectItem key={a.id} value={String(a.id)}>{a.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Danh mục</Label>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger><SelectValue placeholder="Chọn danh mục" /></SelectTrigger>
            <SelectContent>
              {categories.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Giá bán *</Label>
          <Input type="number" value={price} onChange={(e) => { setPrice(e.target.value); setErrors((p) => ({ ...p, price: undefined })); }} placeholder="0" min={1} />
          {errors.price && <p className="text-xs text-red-500">{errors.price}</p>}
        </div>

        <div className="space-y-2">
          <Label>Số lượng tồn kho</Label>
          <Input type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="0" min={0} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label>URL hình ảnh</Label>
          <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Mô tả</Label>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Nhập mô tả sách..." rows={3} />
      </div>

      <div className="flex justify-end gap-3 pt-2 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>Hủy</Button>
        <Button type="submit">{book ? 'Cập nhật' : 'Thêm mới'}</Button>
      </div>
    </form>
  );
}
