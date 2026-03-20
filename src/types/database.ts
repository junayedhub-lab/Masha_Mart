// Simplified database types for Supabase client
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          date_of_birth: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<{
          id: string;
          email: string;
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          date_of_birth: string | null;
        }>;
        Update: Partial<{
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          date_of_birth: string | null;
        }>;
      };
      categories: {
        Row: {
          id: string;
          parent_id: string | null;
          name: string;
          slug: string;
          image_url: string | null;
          display_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<{
          id: string;
          parent_id: string | null;
          name: string;
          slug: string;
          image_url: string | null;
          display_order: number;
          is_active: boolean;
        }>;
        Update: Partial<{
          name: string;
          slug: string;
          image_url: string | null;
          display_order: number;
          is_active: boolean;
        }>;
      };
      products: {
        Row: {
          id: string;
          category_id: string | null;
          name: string;
          slug: string;
          description: string | null;
          price: number;
          original_price: number | null;
          discount_pct: number;
          stock: number;
          sku: string | null;
          brand: string | null;
          is_featured: boolean;
          is_active: boolean;
          avg_rating: number;
          review_count: number;
          orders_count: number;
          images: string[];
          tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          variant_type: string;
          variant_value: string;
          price_modifier: number;
          stock: number;
          sku: string | null;
          created_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          phone: string;
          division: string | null;
          district: string | null;
          upazila: string | null;
          street: string;
          postal_code: string | null;
          is_default: boolean;
          created_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      cart: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          variant_id: string | null;
          quantity: number;
          added_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      wishlist: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          added_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          type: string;
          value: number;
          min_order_amount: number;
          max_discount: number | null;
          usage_limit: number | null;
          used_count: number;
          valid_from: string | null;
          valid_until: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string;
          address_id: string | null;
          status: string;
          subtotal: number;
          discount_amount: number;
          shipping_fee: number;
          total_amount: number;
          coupon_id: string | null;
          shipping_zone: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          variant_id: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
          product_name: string;
          product_image: string | null;
          variant_info: string | null;
          created_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      payments: {
        Row: {
          id: string;
          order_id: string;
          method: string;
          amount: number;
          status: string;
          transaction_id: string | null;
          screenshot_url: string | null;
          paid_at: string | null;
          created_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      reviews: {
        Row: {
          id: string;
          product_id: string;
          user_id: string;
          order_id: string | null;
          rating: number;
          title: string | null;
          body: string | null;
          images: string[];
          is_approved: boolean;
          helpful_count: number;
          created_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string | null;
          data: Record<string, unknown>;
          is_read: boolean;
          created_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      banners: {
        Row: {
          id: string;
          title: string | null;
          subtitle: string | null;
          image_url: string;
          link_type: string | null;
          link_value: string | null;
          display_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      flash_sales: {
        Row: {
          id: string;
          title: string;
          starts_at: string;
          ends_at: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      flash_sale_items: {
        Row: {
          id: string;
          flash_sale_id: string;
          product_id: string;
          sale_price: number;
          original_price: number;
          stock_limit: number | null;
          sold_count: number;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      order_status_history: {
        Row: {
          id: string;
          order_id: string;
          status: string;
          note: string | null;
          created_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
      app_config: {
        Row: {
          id: string;
          key: string;
          value: Record<string, unknown>;
          updated_at: string;
        };
        Insert: Partial<Record<string, unknown>>;
        Update: Partial<Record<string, unknown>>;
      };
    };
  };
};
