export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'Electronics' | 'Fashion' | 'Home & Living' | 'Beauty' | 'Sports';
  price: number;
  discountPercentage: number;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  isFlashSale: boolean;
  image: string;
  description: string;
  specs: Record<string, string>;
  dateAdded: string;
  salesCount: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}
