import { useState, useMemo, useEffect } from 'react';
import { Header } from '../components/Header';
import { Banner } from '../components/Banner';
import { BookCard } from '../components/BookCard';
import { Footer } from '../components/Footer';
import { useBooks } from '../context/BooksContext';
import { Book } from '../types/book';
import { toast } from 'sonner';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Input } from '../components/ui/input';

export function StorePage() {
  const { books, addToCart, getTotalCartItems } = useBooks();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    const search = searchParams.get('search');
    setSearchQuery(search || '');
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
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredBooks.map((book) => (
                  <BookCard key={book.id} book={book} onAddToCart={handleAddToCart} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
