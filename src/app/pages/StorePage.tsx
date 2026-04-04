import { useState, useMemo, useEffect } from 'react';
import { Header } from '../components/Header';
import { Banner } from '../components/Banner';
import { BookCard } from '../components/BookCard';
import { NewsCard } from '../components/NewsCard';
import { Footer } from '../components/Footer';
import { useBooks } from '../context/BooksContext';
import { useNews } from '../context/NewsContext';
import { Book } from '../types/book';
import { toast } from 'sonner';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Input } from '../components/ui/input';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from '../components/ui/pagination';

const ITEMS_PER_PAGE = 10;
const NEWS_PER_PAGE = 6;

export function StorePage() {
  const { books, addToCart, getTotalCartItems } = useBooks();
  const { news, fetchNews, total: newsTotal } = useNews();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [currentPage, setCurrentPage] = useState(1);
  const [newsCurrentPage, setNewsCurrentPage] = useState(1);

  // Fetch news on mount
  useEffect(() => {
    const offset = (newsCurrentPage - 1) * NEWS_PER_PAGE;
    fetchNews(NEWS_PER_PAGE, offset);
  }, [newsCurrentPage]);

  useEffect(() => {
    const search = searchParams.get('search');
    setSearchQuery(search || '');
    setCurrentPage(1);
  }, [searchParams]);

  // Danh mục từ database
  const categories = useMemo(() => {
    const cats = Array.from(new Set(books.map((b) => b.category).filter(Boolean)));
    return ['Tất cả', ...cats];
  }, [books]);

  // Lọc + sắp xếp
  const filteredBooks = useMemo(() => {
    let result = books.filter((book) => {
      const matchesCategory = selectedCategory === 'Tất cả' || book.category === selectedCategory;
      const matchesSearch =
        searchQuery === '' ||
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesAuthor =
        authorFilter === '' ||
        book.author.toLowerCase().includes(authorFilter.toLowerCase());
      return matchesCategory && matchesSearch && matchesAuthor;
    });

    switch (sortBy) {
      case 'az': result = [...result].sort((a, b) => a.title.localeCompare(b.title, 'vi')); break;
      case 'za': result = [...result].sort((a, b) => b.title.localeCompare(a.title, 'vi')); break;
      case 'price_asc': result = [...result].sort((a, b) => a.price - b.price); break;
      case 'price_desc': result = [...result].sort((a, b) => b.price - a.price); break;
      case 'newest': result = [...result].sort((a, b) => (b.year ?? 0) - (a.year ?? 0)); break;
    }
    return result;
  }, [books, selectedCategory, searchQuery, authorFilter, sortBy]);

  // Phân trang
  const totalPages = Math.ceil(filteredBooks.length / ITEMS_PER_PAGE);
  const paginatedBooks = filteredBooks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset page khi filter thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, authorFilter, sortBy]);

  const handleAddToCart = async (book: Book, quantity: number = 1) => {
    try {
      await addToCart(book, quantity);
      toast.success(`Đã thêm "${book.title}" vào giỏ hàng`, { description: `Số lượng: ${quantity}` });
    } catch {
      toast.error('Vui lòng đăng nhập để thêm vào giỏ hàng', {
        action: { label: 'Đăng nhập', onClick: () => navigate('/login') },
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header cartItemsCount={getTotalCartItems()} />
      <Banner />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Sidebar danh mục */}
          <aside className="hidden md:block w-52 flex-shrink-0">
            <div className="bg-white rounded-lg border overflow-hidden">
              <div className="bg-green-600 text-white font-semibold px-4 py-3">Danh Mục</div>
              <ul>
                {categories.map((cat) => (
                  <li key={cat}>
                    <button
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left px-4 py-2.5 text-sm border-b last:border-0 transition-colors
                        ${selectedCategory === cat
                          ? 'bg-green-50 text-green-700 font-medium'
                          : 'hover:bg-gray-50 text-gray-700'}`}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Nội dung chính */}
          <div className="flex-1 min-w-0">
            {/* Filter bar */}
            <div className="flex flex-wrap gap-3 mb-6 items-center">
              <div className="flex-1 min-w-[160px]">
                <Input
                  placeholder="Lọc theo tác giả..."
                  value={authorFilter}
                  onChange={(e) => setAuthorFilter(e.target.value)}
                />
              </div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Sắp xếp" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Mặc định</SelectItem>
                  <SelectItem value="newest">Mới nhất</SelectItem>
                  <SelectItem value="az">Tên A → Z</SelectItem>
                  <SelectItem value="za">Tên Z → A</SelectItem>
                  <SelectItem value="price_asc">Giá thấp → cao</SelectItem>
                  <SelectItem value="price_desc">Giá cao → thấp</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tiêu đề */}
            <div className="mb-4">
              <h2 className="text-xl font-bold">
                {selectedCategory === 'Tất cả' ? 'Tất cả sách' : selectedCategory}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {filteredBooks.length} sản phẩm{searchQuery && ` cho "${searchQuery}"`}
              </p>
            </div>

            {/* Danh mục mobile */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4 md:hidden">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm border transition-colors
                    ${selectedCategory === cat ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredBooks.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-xl text-gray-500 mb-2">Không tìm thấy sản phẩm nào</p>
                <p className="text-gray-400">Vui lòng thử tìm kiếm với từ khóa khác</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                  {paginatedBooks.map((book) => (
                    <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            if (currentPage > 1) setCurrentPage(currentPage - 1);
                          }}
                          className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                        />
                      </PaginationItem>

                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        // Show first page, last page, current page and adjacent pages
                        if (
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)
                        ) {
                          return (
                            <PaginationItem key={page}>
                              <PaginationLink
                                href="#"
                                isActive={page === currentPage}
                                onClick={(e) => {
                                  e.preventDefault();
                                  setCurrentPage(page);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                              >
                                {page}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        } else if (
                          (page === 2 && currentPage > 3) ||
                          (page === totalPages - 1 && currentPage < totalPages - 2)
                        ) {
                          return (
                            <PaginationItem key={page}>
                              <span className="px-3 py-2">...</span>
                            </PaginationItem>
                          );
                        }
                        return null;
                      })}

                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                          }}
                          className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* News Section */}
      <section className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-12">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Tin tức mới nhất</h2>
            <p className="text-gray-600">Cập nhật những tin tức và sự kiện mới nhất</p>
          </div>

          {news.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">Chưa có tin tức nào</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {news.map((newsItem) => (
                  <NewsCard key={newsItem.id} news={newsItem} />
                ))}
              </div>

              {/* News Pagination */}
              {Math.ceil(newsTotal / NEWS_PER_PAGE) > 1 && (
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (newsCurrentPage > 1) setNewsCurrentPage(newsCurrentPage - 1);
                        }}
                        className={newsCurrentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                      />
                    </PaginationItem>

                    {Array.from(
                      { length: Math.ceil(newsTotal / NEWS_PER_PAGE) },
                      (_, i) => i + 1
                    ).map((page) => {
                      const totalPages = Math.ceil(newsTotal / NEWS_PER_PAGE);
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= newsCurrentPage - 1 && page <= newsCurrentPage + 1)
                      ) {
                        return (
                          <PaginationItem key={page}>
                            <PaginationLink
                              href="#"
                              isActive={page === newsCurrentPage}
                              onClick={(e) => {
                                e.preventDefault();
                                setNewsCurrentPage(page);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      } else if (
                        (page === 2 && newsCurrentPage > 3) ||
                        (page === totalPages - 1 && newsCurrentPage < totalPages - 2)
                      ) {
                        return (
                          <PaginationItem key={page}>
                            <span className="px-3 py-2">...</span>
                          </PaginationItem>
                        );
                      }
                      return null;
                    })}

                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          const totalPages = Math.ceil(newsTotal / NEWS_PER_PAGE);
                          if (newsCurrentPage < totalPages)
                            setNewsCurrentPage(newsCurrentPage + 1);
                        }}
                        className={
                          newsCurrentPage === Math.ceil(newsTotal / NEWS_PER_PAGE)
                            ? 'pointer-events-none opacity-50'
                            : ''
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
