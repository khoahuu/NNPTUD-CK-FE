import { useNavigate, Navigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import { Bookmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useBooks, Book } from '../context/BooksContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { BookCard } from '../components/BookCard';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from '../components/ui/pagination';

const ITEMS_PER_PAGE = 10;

export function WishlistPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { wishlist } = useWishlist();
  const { addToCart, getTotalCartItems } = useBooks();
  const [currentPage, setCurrentPage] = useState(1);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const handleAddToCart = async (book: Book) => {
    try {
      await addToCart(book);
      toast.success(`Đã thêm "${book.title}" vào giỏ hàng`);
    } catch {
      toast.error('Không thể thêm vào giỏ hàng');
    }
  };

  const wishlistAsBooks: Book[] = useMemo(
    () =>
      wishlist.map((item) => ({
        id: String(item.book_id),
        title: item.title,
        price: Number(item.price),
        image: item.image_url,
        author: item.author ?? '',
        rating: 0,
        reviews: 0,
        category: '',
        description: '',
        inStock: true,
        stock: 99,
      })),
    [wishlist]
  );

  // Phân trang
  const totalPages = Math.ceil(wishlistAsBooks.length / ITEMS_PER_PAGE);
  const paginatedBooks = wishlistAsBooks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header cartItemsCount={getTotalCartItems()} />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Sách đã lưu</h1>
          <p className="text-sm text-gray-500 mt-1">{wishlist.length} sách</p>
        </div>

        {wishlist.length === 0 ? (
          <Card className="p-12 flex flex-col items-center text-center gap-4">
            <Bookmark className="size-16 text-gray-300" />
            <p className="text-lg font-medium text-gray-500">Bạn chưa lưu sách nào</p>
            <Button onClick={() => navigate('/')}>Khám phá sách</Button>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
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
      </main>

      <Footer />
    </div>
  );
}
