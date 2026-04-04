import { useEffect, useRef, useState } from 'react';
import { News } from '../../context/NewsContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';

interface NewsFormProps {
  news?: News;
  onSubmit: (data: Omit<News, 'id'>, file?: File) => Promise<void>;
  onCancel: () => void;
}

export function NewsForm({ news, onSubmit, onCancel }: NewsFormProps) {
  const [title, setTitle] = useState(news?.title || '');
  const [summary, setSummary] = useState(news?.summary || '');
  const [content, setContent] = useState(news?.content || '');
  const [imageUrl, setImageUrl] = useState(news?.image_url || news?.image || '');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState(news?.image_url || news?.image || '');
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});
  const [editorLoaded, setEditorLoaded] = useState(false);
  const editorRef = useRef<any>(null);

  useEffect(() => {
    // Load CKEditor from CDN
    if ((window as any).CKEDITOR) {
      initializeCKEditor();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.ckeditor.com/ckeditor5/41.0.0/classic/ckeditor.js';
    script.async = true;
    script.onload = () => {
      setTimeout(initializeCKEditor, 100);
    };
    document.body.appendChild(script);

    return () => {
      if (editorRef.current?.destroy) {
        editorRef.current.destroy().catch(() => {});
      }
    };
  }, []);

  const initializeCKEditor = async () => {
    if (!editorRef.current || editorRef.current.editor) return;

    const ClassicEditor = (window as any).ClassicEditor;
    if (!ClassicEditor) {
      setTimeout(initializeCKEditor, 100);
      return;
    }

    try {
      const editor = await ClassicEditor.create(editorRef.current, {
        toolbar: ['heading', '|', 'bold', 'italic', 'link', 'bulletedList', 'numberedList', '|', 'blockQuote', 'undo', 'redo'],
      });
      editorRef.current.editor = editor;
      if (news?.content) {
        editor.setData(news.content);
      }
      setEditorLoaded(true);
    } catch (error) {
      console.error('CKEditor initialization failed:', error);
      setEditorLoaded(true);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (evt) => setImagePreview(evt.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { title?: string; content?: string } = {};
    
    if (!title.trim()) errs.title = 'Vui lòng nhập tiêu đề';

    // Get CKEditor content if available
    let finalContent = content;
    if (editorRef.current?.editor) {
      finalContent = editorRef.current.editor.getData();
    }

    if (!finalContent.trim()) errs.content = 'Vui lòng nhập nội dung';
    
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        summary: summary.trim(),
        content: finalContent,
        image_url: imageUrl,
        image: imageUrl,
        published_at: new Date().toISOString(),
      } as any, imageFile || undefined);
    } catch (err: any) {
      console.error('Form submission error:', err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Tiêu đề *</Label>
        <Input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setErrors((p) => ({ ...p, title: undefined }));
          }}
          placeholder="Nhập tiêu đề tin tức"
        />
        {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}
      </div>

      <div className="space-y-2">
        <Label>Tóm tắt</Label>
        <Textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Nhập tóm tắt (tùy chọn)"
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label>Nội dung * {!editorLoaded && <span className="text-xs text-gray-500">(Đang tải...)</span>}</Label>
        <div className="border rounded-lg overflow-hidden bg-white min-h-[300px]">
          <div
            ref={editorRef}
            className="ck-editor__editable"
            contentEditable={!editorLoaded}
            suppressContentEditableWarning
          >
            {!editorLoaded && content && <p>{content}</p>}
          </div>
        </div>
        {errors.content && <p className="text-xs text-red-500">{errors.content}</p>}
      </div>

      <div className="space-y-2">
        <Label>Hình ảnh</Label>
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="mb-2">
              <label className="block text-sm text-gray-600 mb-1">Chọn từ máy:</label>
              <Input type="file" accept="image/*" onChange={handleImageChange} className="cursor-pointer" />
            </div>
            <div className="text-xs text-gray-500 my-2">hoặc</div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">URL hình ảnh:</label>
              <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>
          {imagePreview && (
            <div className="flex-shrink-0">
              <img src={imagePreview} alt="preview" className="w-20 h-24 object-cover rounded" />
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit">
          {news ? 'Cập nhật' : 'Thêm mới'}
        </Button>
      </div>
    </form>
  );
}
