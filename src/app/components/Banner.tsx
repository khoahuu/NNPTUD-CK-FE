import { Button } from './ui/button';
import { ArrowRight } from 'lucide-react';

export function Banner() {
  return (
    <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <img
          src="https://images.unsplash.com/photo-1756037020659-6f9d3418f6b6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxib29rc3RvcmUlMjBsaWJyYXJ5JTIwaW50ZXJpb3J8ZW58MXx8fHwxNzcwNDMwMjEwfDA&ixlib=rb-4.1.0&q=80&w=1080"
          alt="Bookstore"
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
        <div className="max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Khám phá thế giới tri thức
          </h1>
          <p className="text-lg md:text-xl mb-8 opacity-90">
            Hàng ngàn đầu sách chất lượng cao với giá ưu đãi. Miễn phí vận chuyển cho đơn hàng trên 200.000đ
          </p>
          <Button size="lg" variant="secondary" className="group">
            Khám phá ngay
            <ArrowRight className="ml-2 size-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </div>
  );
}
