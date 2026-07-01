export interface PrintableArea {
  top: number;     // percent of background height
  left: number;    // percent of background width
  width: number;   // percent of background width
  height: number;  // percent of background height
}

export interface ColorVariant {
  name: string;    // e.g., "مشکی عمیق", "زرشکی سلطنتی"
  hex: string;     // e.g., "#050505", "#800020"
}

export interface SizeVariant {
  size: string;    // S, M, L, XL, XXL, or unique size for mug (Standard), etc.
  ratio: number;   // scale factor (e.g. S is 0.85, M is 1.0, L is 1.15, XL is 1.3) to scale the canvas design proportionally
}

export interface Product {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  price: number; // in Tomans (تومان)
  category: 't-shirt' | 'hoodie' | 'pants' | 'tote-bag' | 'mug' | 'apron' | 'perfume' | 'calendar' | 'notebook' | 'diary';
  categoryFa: string;
  baseImage: string; // Dynamic path or SVG base drawing shape
  colors: ColorVariant[];
  sizes: SizeVariant[];
  printableArea: PrintableArea;
  isNewArrival?: boolean;
  isPremium?: boolean;
  detailedDescription?: string;
  specs?: string[];
  materials?: string;
}

export interface DesignElement {
  id: string;
  type: 'image' | 'text';
  content: string; // image source dataURL or text content
  x: number; // relative percent within printable area
  y: number; // relative percent within printable area
  scale: number;
  rotation: number; // degrees
  color?: string; // for text
  fontSize?: number; // for text
}

export interface CustomizedDesign {
  baseProductId: string;
  color: ColorVariant;
  size: string;
  elements: DesignElement[];
  previewUrl: string; // The generated canvas composite dataURL
}

export interface CartItem {
  id: string; // unique cart item id
  product: Product;
  quantity: number;
  selectedColor: ColorVariant;
  selectedSize: string;
  customDesign?: CustomizedDesign;
}

export interface Order {
  id: string;
  userEmail: string;
  userName: string;
  userPhone: string;
  address: string;
  items: CartItem[];
  totalAmount: number;
  status: 'pending' | 'printing' | 'shipped' | 'delivered';
  statusFa: string;
  orderDate: string;
  trackingNumber?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  isAdmin: boolean;
  wishlist?: string[];
}
