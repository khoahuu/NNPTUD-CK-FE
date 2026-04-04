import { News } from '../context/NewsContext';

interface NewsCardProps {
  news: News;
}

export function NewsCard({ news }: NewsCardProps) {
  const stripHtml = (html: string) => {
    const tmp = document.createElement('DIV');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  const summary = news.summary || stripHtml(news.content);
  const imageUrl = news.image_url || news.image;
  const formattedDate = new Date(news.published_at).toLocaleDateString('vi-VN');

  return (
    <div className="bg-white rounded-lg border overflow-hidden hover:shadow-md transition-shadow h-full flex flex-col">
      {/* Image */}
      <div className="relative w-full h-48 bg-gray-200 overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={news.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-100 to-green-100 flex items-center justify-center">
            <span className="text-gray-400 text-sm">Không có hình ảnh</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex-1">
          <h3 className="font-semibold text-base mb-2 line-clamp-2 text-gray-900">
            {news.title}
          </h3>
          <p className="text-sm text-gray-600 line-clamp-3">
            {summary.length > 150 ? summary.substring(0, 150) + '...' : summary}
          </p>
        </div>

        {/* Footer */}
        <div className="pt-3 mt-3 border-t flex items-center justify-between">
          <span className="text-xs text-gray-500">{formattedDate}</span>
          <a
            href={`/news/${news.id}`}
            className="text-xs font-medium text-green-600 hover:text-green-700 transition-colors"
          >
            Đọc thêm →
          </a>
        </div>
      </div>
    </div>
  );
}
