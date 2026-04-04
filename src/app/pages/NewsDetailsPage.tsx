import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { useNews } from '../context/NewsContext';
import { useBooks } from '../context/BooksContext';
import { Button } from '../components/ui/button';
import { ArrowLeft, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export function NewsDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getNewsById } = useNews();
  const { getTotalCartItems } = useBooks();
  const [news, setNews] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await getNewsById(id);
        if (!data) {
          toast.error('Không tìm thấy tin tức');
          navigate('/');
          return;
        }
        setNews(data);
      } catch (err: any) {
        toast.error('Lỗi khi tải tin tức');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, [id, getNewsById, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header cartItemsCount={getTotalCartItems()} />
        <main className="flex-1 container mx-auto px-4 py-12 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500">Đang tải...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header cartItemsCount={getTotalCartItems()} />
        <main className="flex-1 container mx-auto px-4 py-12 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500">Tin tức không tồn tại</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const imageUrl = news.image_url || news.image;
  const formattedDate = new Date(news.published_at).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header cartItemsCount={getTotalCartItems()} />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          className="mb-6 gap-2"
          onClick={() => navigate('/')}
        >
          <ArrowLeft className="size-4" />
          Quay lại
        </Button>

        {/* News Content */}
        <article className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-3 text-gray-900">{news.title}</h1>
            <div className="flex items-center gap-4 text-gray-600 pb-6 border-b">
              <div className="flex items-center gap-2">
                <Calendar className="size-4" />
                <time dateTime={news.published_at}>{formattedDate}</time>
              </div>
            </div>
          </div>

          {/* Image */}
          {imageUrl && (
            <div className="mb-8 rounded-lg overflow-hidden max-h-96">
              <img
                src={imageUrl}
                alt={news.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Summary */}
          {news.summary && (
            <div className="mb-8 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
              <p className="text-gray-700 italic">{news.summary}</p>
            </div>
          )}

          {/* Content */}
          <div className="prose prose-lg max-w-none">
            <div
              className="text-gray-800 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: news.content }}
            />
          </div>

          {/* Footer */}
          <div className="mt-12 pt-6 border-t">
            <Button
              variant="ghost"
              className="gap-2"
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="size-4" />
              Xem tin tức khác
            </Button>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
