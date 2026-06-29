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

export interface PaymentDetails {
  senderNumber?: string;
  trxId?: string;
  depositorName?: string;
  bankName?: string;
  accountNumber?: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  paymentMethod: 'bkash' | 'nagad' | 'rocket' | 'bank';
  paymentDetails: PaymentDetails;
  totalAmount: number;
  status: 'pending' | 'accepted' | 'rejected';
  date: string;
}

