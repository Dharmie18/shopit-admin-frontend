export type Role = 'admin' | 'customer';

export type UserOrderItem = {
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number | string;
};

export type UserOrderRecord = {
  order_id: number;
  order_date: string;
  total_amount: number;
  order_status: string;
  shipping_address: string;
  payment_method?: string;
  payment_status?: string;
  items?: UserOrderItem[];
};

export type User = {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  role?: string;
  referral_code?: string;
  referred_by_id?: number | null;
  referred_by_name?: string | null;
  referred_by_code?: string | null;
  referrals_count?: number;
  total_orders?: number;
  lifetime_spend?: number;
  orders?: UserOrderRecord[];
  created_at?: string;
};

export type Category = {
  category_id: number;
  category_name: string;
  parent_category_id?: number | null;
  parent_category_name?: string | null;
  image_url?: string;
  product_count?: number;
};

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export type Product = {
  product_id: number;
  product_name: string;
  description: string;
  price: number | string;
  stock_quantity: number;
  category_id?: number;
  category_name?: string;
  image_url?: string;
  created_at?: string;
};

export type OrderStatus = 'Awaiting Payment' | 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';

export type Order = {
  order_id: number | string;
  user_id: number;
  order_date: string;
  total_amount: number | string;
  order_status: OrderStatus;
  shipping_address: string;
  customer_name?: string;
  customer_email?: string;
  payment_method?: string;
  payment_status?: string;
  payment_reference?: string;
  items?: UserOrderItem[];
};

export type PaymentMethod = 'Credit Card' | 'PayPal' | 'Crypto' | 'Bank Transfer';
export type PaymentStatus = 'Pending' | 'Completed' | 'Failed' | 'Refunded';

export type Payment = {
  payment_id: number;
  order_id: number | string;
  payment_date: string;
  amount: number | string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  customer_name?: string;
};

export type LowStockReport = {
  product_id: number;
  product_name: string;
  stock_quantity: number;
  price: number | string;
  category_name?: string;
};

export type TopCustomerReport = {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  orders_placed: number;
  lifetime_value: number | string;
};

export type MonthlySalesReport = {
  month: string;
  total_sales: number | string;
  order_count: number;
};

export type NewsletterSubscriber = {
  subscriber_id: number;
  email: string;
  status: 'active' | 'unsubscribed';
  subscribed_at: string;
};

export type AdminView =
  | 'dashboard'
  | 'users'
  | 'categories'
  | 'products'
  | 'orders'
  | 'payments'
  | 'subscribers'
  | 'settings';

export interface SiteSettings {
  company_name: string;
  tagline: string;
  logo_url: string;
  support_phone: string;
  whatsapp_number: string;
  primary_email: string;
  office_address: string;
  rc_number: string;
  currency_symbol: string;
  currency_code: string;
  vat_percent: number;
  privacy_policy_url: string;
  delivery_returns_url: string;
  socials: {
    twitter: string;
    instagram: string;
    facebook: string;
    linkedin: string;
    whatsapp: string;
  };
}

export interface AdminInitData {
  profile?: User | null;
  settings: SiteSettings;
  reports: {
    low_stock: LowStockReport[];
    top_customers: TopCustomerReport[];
    monthly_sales: MonthlySalesReport[];
  };
}

