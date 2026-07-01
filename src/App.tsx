import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem, Order, User, CustomizedDesign, ColorVariant } from './types';
import Customizer from './components/Customizer';
import DoubleSlider from './components/DoubleSlider';
import ProductCard from './components/ProductCard';
import ArticlesSection from './components/ArticlesSection';
import OrderTracking from './components/OrderTracking';
import RectoTypeStudio from './components/RectoTypeStudio';
import { productSVGs } from './utils/productSVGs';
import { 
  ShoppingBag, Search, User as UserIcon, Settings, Menu, X, 
  Trash2, ShoppingCart, CreditCard, ChevronLeft, MapPin, 
  CheckCircle2, Plus, Minus, LogIn, LogOut, ArrowLeft, Package, 
  Sparkles, ShieldCheck, Truck, RefreshCw, BarChart3, HelpCircle,
  Heart, BookOpen
} from 'lucide-react';

export default function App() {
  // Navigation & UI States
  const [currentTab, setCurrentTab] = useState<'home' | 'shop' | 'customizer' | 'cart' | 'checkout' | 'profile' | 'admin' | 'articles' | 'tracking' | 'typography'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Authentication & Profile States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authAddress, setAuthAddress] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authError, setAuthError] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [wishlist, setWishlist] = useState<string[]>([]);

  // Toast Notification States
  interface Toast {
    id: string;
    message: string;
    type: 'success' | 'info' | 'error';
  }
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  // E-commerce Product & Cart & Order States
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // Checkout Form States
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutPhone, setCheckoutPhone] = useState('');
  const [checkoutAddress, setCheckoutAddress] = useState('');
  const [checkoutStep, setCheckoutStep] = useState<'form' | 'success'>('form');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Admin States
  const [adminStats, setAdminStats] = useState({
    totalSales: 0,
    pendingCount: 0,
    printingCount: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0
  });
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [newProductForm, setNewProductForm] = useState({
    name: '',
    nameEn: '',
    description: '',
    price: 350000,
    category: 't-shirt' as any,
    colors: [
      { name: 'مشکی عمیق', hex: '#050505' },
      { name: 'زرشکی سلطنتی', hex: '#800020' }
    ] as ColorVariant[],
    printableArea: { top: 25, left: 32, width: 36, height: 40 }
  });
  const [adminMessage, setAdminMessage] = useState('');

  // API Call Headers
  const getHeaders = () => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
  };

  // Load Initial Products and active session from localStorage on mount
  useEffect(() => {
    // Sync cart and login token
    const storedCart = localStorage.getItem('rise_cart');
    if (storedCart) {
      try { setCart(JSON.parse(storedCart)); } catch (e) { console.error(e); }
    }
    const storedToken = localStorage.getItem('rise_token');
    if (storedToken) {
      setAuthToken(storedToken);
    }
    const storedWishlist = localStorage.getItem('rise_wishlist');
    if (storedWishlist) {
      try { setWishlist(JSON.parse(storedWishlist)); } catch (e) { console.error(e); }
    }
    
    // Fetch products from backend
    fetchProducts();
  }, []);

  // Fetch current user details when token changes
  useEffect(() => {
    if (authToken) {
      fetch('/api/auth/me', { headers: getHeaders() })
        .then(res => {
          if (res.ok) return res.json();
          throw new Error('Unauthorized');
        })
        .then(data => {
          setCurrentUser(data.user);
          setCheckoutName(data.user.name || '');
          setCheckoutPhone(data.user.phone || '');
          setCheckoutAddress(data.user.address || '');
          
          // Sync wishlist between server user profile and localStorage
          const localWish = localStorage.getItem('rise_wishlist');
          let mergedWish = data.user.wishlist || [];
          if (localWish) {
            try {
              const parsedLocal = JSON.parse(localWish);
              if (Array.isArray(parsedLocal)) {
                mergedWish = Array.from(new Set([...mergedWish, ...parsedLocal]));
              }
            } catch (e) {
              console.error(e);
            }
          }
          setWishlist(mergedWish);
          localStorage.setItem('rise_wishlist', JSON.stringify(mergedWish));
          if (mergedWish.length > 0 && (!data.user.wishlist || data.user.wishlist.length !== mergedWish.length)) {
            // Push merged wishlist back to backend profile
            fetch('/api/auth/profile', {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
              },
              body: JSON.stringify({ wishlist: mergedWish })
            }).then(r => r.json()).then(pData => {
              if (pData.user) setCurrentUser(pData.user);
            }).catch(err => console.error(err));
          }

          fetchUserOrders();
          if (data.user.isAdmin) {
            fetchAdminData();
          }
        })
        .catch(() => {
          logoutUser();
        });
    } else {
      setCurrentUser(null);
      setOrders([]);
    }
  }, [authToken]);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error('Error fetching products:', e);
    }
  };

  const fetchUserOrders = async () => {
    if (!authToken) return;
    try {
      const res = await fetch('/api/orders', { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      console.error('Error fetching user orders:', e);
    }
  };

  const fetchAdminData = async () => {
    if (!authToken) return;
    try {
      // Fetch admin stats
      const statsRes = await fetch('/api/admin/stats', { headers: getHeaders() });
      if (statsRes.ok) {
        const stats = await statsRes.json();
        setAdminStats(stats);
      }

      // Fetch all orders
      const ordersRes = await fetch('/api/orders/all', { headers: getHeaders() });
      if (ordersRes.ok) {
        const allOrders = await ordersRes.json();
        setAdminOrders(allOrders);
      }
    } catch (e) {
      console.error('Error fetching admin details:', e);
    }
  };

  // Persist cart updates
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('rise_cart', JSON.stringify(newCart));
  };

  // Auth Operations
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setProfileMessage('');

    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const body = authMode === 'login' 
      ? { email: authEmail } 
      : { name: authName, email: authEmail, phone: authPhone, address: authAddress };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'عملیات با خطا مواجه شد');
        return;
      }

      localStorage.setItem('rise_token', data.token);
      setAuthToken(data.token);
      setProfileMessage('ورود با موفقیت انجام شد');
    } catch (err) {
      setAuthError('خطا در اتصال به سرور');
    }
  };

  const logoutUser = () => {
    localStorage.removeItem('rise_token');
    setAuthToken(null);
    setCurrentUser(null);
    setOrders([]);
    setAdminOrders([]);
  };

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage('');
    if (!currentUser) return;

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          name: currentUser.name,
          phone: currentUser.phone,
          address: currentUser.address
        })
      });
      const data = await res.json();
      if (res.ok) {
        setProfileMessage('مشخصات کاربری با موفقیت به‌روزرسانی شد');
        setCurrentUser(data.user);
      } else {
        setProfileMessage(data.error || 'بروز خطا');
      }
    } catch {
      setProfileMessage('خطا در اتصال به سرور');
    }
  };

  // Cart operations
  const handleAddToCart = (product: Product, quantity: number, color: ColorVariant, size: string, customDesign: CustomizedDesign) => {
    const existingIndex = cart.findIndex(
      item => item.product.id === product.id && 
              item.selectedColor.hex === color.hex && 
              item.selectedSize === size &&
              JSON.stringify(item.customDesign?.elements) === JSON.stringify(customDesign.elements)
    );

    if (existingIndex > -1) {
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity += quantity;
      saveCart(updatedCart);
    } else {
      const newCartItem: CartItem = {
        id: 'cart-' + Date.now() + Math.random().toString(36).substr(2, 4),
        product,
        quantity,
        selectedColor: color,
        selectedSize: size,
        customDesign
      };
      saveCart([...cart, newCartItem]);
    }
    // Navigate to cart
    setCurrentTab('cart');
  };

  const updateCartQty = (id: string, delta: number) => {
    const updated = cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    });
    saveCart(updated);
  };

  const removeCartItem = (id: string) => {
    const updated = cart.filter(item => item.id !== id);
    saveCart(updated);
  };

  const getCartSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  };

  // Wishlist operations
  const toggleWishlist = (productId: string) => {
    const product = products.find(p => p.id === productId);
    const productName = product ? product.name : 'محصول';

    setWishlist(prev => {
      const isAdding = !prev.includes(productId);
      const updated = isAdding
        ? [...prev, productId]
        : prev.filter(id => id !== productId);
      
      localStorage.setItem('rise_wishlist', JSON.stringify(updated));
      
      // If logged in, update profile in DB too
      if (authToken) {
        fetch('/api/auth/profile', {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify({ wishlist: updated })
        }).then(r => r.json()).then(data => {
          if (data.user) {
            setCurrentUser(data.user);
          }
        }).catch(err => console.error(err));
      }

      // Dynamic Luxury Toast Trigger
      if (isAdding) {
        showToast(`«${productName}» به لیست علاقه‌مندی‌ها اضافه شد.`, 'success');
      } else {
        showToast(`«${productName}» از لیست علاقه‌مندی‌ها حذف شد.`, 'info');
      }

      return updated;
    });
  };

  // Order Operations
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      // Must authenticate
      setCurrentTab('profile');
      setAuthError('لطفا ابتدا وارد حساب خود شوید تا سفارش شما ثبت شود');
      return;
    }

    if (cart.length === 0) return;

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          items: cart,
          address: checkoutAddress,
          phone: checkoutPhone,
          name: checkoutName,
          totalAmount: getCartSubtotal()
        })
      });

      const orderData = await res.json();
      if (res.ok) {
        setPlacedOrder(orderData);
        saveCart([]); // Empty cart
        setCheckoutStep('success');
        fetchUserOrders(); // Refresh history
      } else {
        alert(orderData.error || 'ثبت سفارش ناموفق بود');
      }
    } catch {
      alert('خطا در ثبت سفارش');
    }
  };

  // Admin Panel Operations
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMessage('');
    
    // Set dynamic base image matching category
    const categoryFaMap: Record<string, string> = {
      't-shirt': 'تیشرت',
      'hoodie': 'هودی',
      'pants': 'شلوار',
      'tote-bag': 'ساک دستی',
      'mug': 'ماگ',
      'apron': 'پیشبند',
      'perfume': 'عطر لوکس',
      'calendar': 'تقویم رومیزی',
      'notebook': 'دفترچه یادداشت',
      'diary': 'سررسید (دیاری)'
    };

    // Printable area presets based on category
    const printableAreaPresets: Record<string, any> = {
      't-shirt': { top: 22, left: 32, width: 36, height: 42 },
      'hoodie': { top: 25, left: 32, width: 36, height: 35 },
      'pants': { top: 32, left: 28, width: 20, height: 40 },
      'tote-bag': { top: 32, left: 25, width: 50, height: 48 },
      'mug': { top: 22, left: 20, width: 45, height: 56 },
      'apron': { top: 35, left: 30, width: 40, height: 45 },
      'perfume': { top: 40, left: 22, width: 56, height: 35 },
      'calendar': { top: 38, left: 15, width: 70, height: 45 },
      'notebook': { top: 22, left: 22, width: 56, height: 56 },
      'diary': { top: 20, left: 25, width: 50, height: 60 }
    };

    const payload = {
      ...newProductForm,
      sizes: newProductForm.category === 't-shirt' || newProductForm.category === 'hoodie' || newProductForm.category === 'pants'
        ? [
            { size: 'S', ratio: 0.85 },
            { size: 'M', ratio: 1.0 },
            { size: 'L', ratio: 1.15 },
            { size: 'XL', ratio: 1.3 }
          ]
        : [{ size: 'استاندارد لوکس', ratio: 1.0 }],
      printableArea: printableAreaPresets[newProductForm.category] || { top: 25, left: 25, width: 50, height: 50 }
    };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setAdminMessage('محصول با موفقیت افزوده شد!');
        fetchProducts();
        fetchAdminData();
        // Reset form
        setNewProductForm({
          name: '',
          nameEn: '',
          description: '',
          price: 350000,
          category: 't-shirt',
          colors: [
            { name: 'مشکی عمیق', hex: '#050505' },
            { name: 'زرشکی سلطنتی', hex: '#800020' }
          ]
        });
      } else {
        const errData = await res.json();
        setAdminMessage(errData.error || 'خطا در افزودن محصول');
      }
    } catch {
      setAdminMessage('خطا در ارتباط با سرور');
    }
  };

  const handleUpdateOrderStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('آیا از حذف این محصول لوکس اطمینان دارید؟')) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      if (res.ok) {
        fetchProducts();
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Filtering Products for Shop View
  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.categoryFa.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col min-h-screen bg-luxury-black text-zinc-900 selection:bg-luxury-maroon font-sans" dir="rtl">
      
      {/* HEADER NAVIGATION */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 h-20 border-b border-luxury-border bg-luxury-black/95 backdrop-blur-md">
        
        {/* Navigation Sidebar Drawer Button & Links */}
        <div className="flex items-center gap-6">
          <button 
            id="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="w-10 h-10 flex flex-col justify-center gap-1.5 cursor-pointer lg:hidden hover:opacity-80 transition-opacity"
          >
            <span className="block w-8 h-0.5 bg-luxury-gold"></span>
            <span className="block w-6 h-0.5 bg-luxury-maroon"></span>
            <span className="block w-8 h-0.5 bg-luxury-gold"></span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex gap-8 text-xs tracking-widest text-zinc-500 font-light uppercase">
            <button 
              id="nav-home-btn"
              onClick={() => { setCurrentTab('home'); setSelectedCategory('all'); }} 
              className={`hover:text-luxury-maroon transition-colors ${currentTab === 'home' ? 'text-luxury-maroon font-semibold' : ''}`}
            >
              صفحه اصلی
            </button>
            <button 
              id="nav-shop-btn"
              onClick={() => { setCurrentTab('shop'); setSelectedCategory('all'); }} 
              className={`hover:text-luxury-maroon transition-colors ${currentTab === 'shop' ? 'text-luxury-maroon font-semibold' : ''}`}
            >
              فروشگاه و محصولات
            </button>
            <button 
              id="nav-articles-btn"
              onClick={() => { setCurrentTab('articles'); }} 
              className={`hover:text-luxury-maroon transition-colors ${currentTab === 'articles' ? 'text-luxury-maroon font-semibold' : ''}`}
            >
              مجله و مقالات
            </button>
            <button 
              id="nav-tracking-btn"
              onClick={() => { setCurrentTab('tracking'); }} 
              className={`hover:text-luxury-maroon transition-colors ${currentTab === 'tracking' ? 'text-luxury-maroon font-semibold' : ''}`}
            >
              رهگیری سفارش
            </button>
            <button 
              id="nav-typography-btn"
              onClick={() => { setCurrentTab('typography'); }} 
              className={`hover:text-luxury-maroon transition-colors ${currentTab === 'typography' ? 'text-luxury-maroon font-semibold' : ''}`}
            >
              استودیو تایپوگرافی
            </button>
            <button 
              id="nav-customizer-btn"
              onClick={() => { 
                setCurrentTab('shop'); 
                alert('لطفا برای شروع شخصی‌سازی، ابتدا یک محصول را انتخاب کنید.');
              }} 
              className="hover:text-luxury-maroon transition-colors text-luxury-maroon flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-luxury-maroon animate-pulse" />
              استودیو طراحی آنلاین
            </button>
            {currentUser?.isAdmin && (
              <button 
                id="nav-admin-btn"
                onClick={() => { setCurrentTab('admin'); fetchAdminData(); }} 
                className={`hover:text-luxury-maroon transition-colors text-luxury-maroon font-semibold flex items-center gap-1 ${currentTab === 'admin' ? 'text-luxury-maroon font-extrabold' : ''}`}
              >
                <Settings className="w-3.5 h-3.5" />
                پنل مدیریت رایز
              </button>
            )}
          </nav>
        </div>

        {/* Brand Luxury Logo */}
        <div 
          onClick={() => setCurrentTab('home')}
          className="text-3xl font-serif font-black tracking-[0.25em] text-luxury-maroon flex items-center gap-1 cursor-pointer hover:opacity-90 select-none font-sans"
        >
          <span className="text-luxury-gold font-bold">RI</span>SE
        </div>

        {/* Actions Menu */}
        <div className="flex items-center gap-6">
          {/* Wishlist Button */}
          <button 
            id="nav-wishlist-btn"
            onClick={() => setCurrentTab('profile')} 
            className={`hover:text-luxury-maroon transition-all duration-200 flex items-center gap-1.5 text-xs font-light relative ${currentTab === 'profile' ? 'text-luxury-maroon' : 'text-zinc-600'}`}
            title="علاقه‌مندی‌ها"
          >
            <Heart className={`w-4.5 h-4.5 ${wishlist.length > 0 ? 'fill-red-500 text-red-500' : 'text-zinc-600'}`} />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -left-1.5 bg-red-500 border border-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold font-mono text-white animate-scale-up">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* User Profile */}
          <button 
            id="nav-profile-btn"
            onClick={() => setCurrentTab('profile')} 
            className={`hover:text-luxury-maroon transition-all duration-200 flex items-center gap-1.5 text-xs font-light ${currentTab === 'profile' ? 'text-luxury-maroon' : 'text-zinc-600'}`}
          >
            <UserIcon className="w-4.5 h-4.5 text-luxury-maroon" />
            <span className="hidden md:inline">
              {currentUser ? currentUser.name : 'ورود / عضویت'}
            </span>
          </button>

          {/* Cart Icon */}
          <div className="relative">
            <button 
              id="nav-cart-btn"
              onClick={() => setCurrentTab('cart')}
              className={`p-1.5 transition-all hover:text-luxury-maroon ${currentTab === 'cart' ? 'text-luxury-maroon' : 'text-zinc-800'}`}
            >
              <ShoppingBag className="w-5 h-5 text-zinc-800 hover:text-luxury-maroon transition-colors" />
              <span className="absolute -top-1 -left-1.5 bg-luxury-maroon border border-white text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold font-mono text-white">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE MENU DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-white/95 backdrop-blur-md z-50 flex flex-col p-8 transition-all lg:hidden" dir="rtl">
          <div className="flex justify-between items-center mb-12">
            <div className="text-3xl font-serif font-black tracking-widest text-luxury-maroon font-sans">
              <span className="text-luxury-gold font-bold">RI</span>SE
            </div>
            <button 
              id="close-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(false)} 
              className="p-1 text-zinc-600 hover:text-zinc-900"
            >
              <X className="w-8 h-8" />
            </button>
          </div>
          
          <div className="flex flex-col gap-6 text-xl tracking-wide font-light">
            <button 
              id="mob-nav-home"
              onClick={() => { setCurrentTab('home'); setMobileMenuOpen(false); }}
              className="text-right py-2 border-b border-luxury-border hover:text-luxury-maroon text-zinc-800"
            >
              صفحه اصلی
            </button>
            <button 
              id="mob-nav-shop"
              onClick={() => { setCurrentTab('shop'); setSelectedCategory('all'); setMobileMenuOpen(false); }}
              className="text-right py-2 border-b border-luxury-border hover:text-luxury-maroon text-zinc-800"
            >
              فروشگاه و محصولات
            </button>
            <button 
              id="mob-nav-articles"
              onClick={() => { setCurrentTab('articles'); setMobileMenuOpen(false); }}
              className="text-right py-2 border-b border-luxury-border hover:text-luxury-maroon text-zinc-800"
            >
              مجله و مقالات رایز
            </button>
            <button 
              id="mob-nav-tracking"
              onClick={() => { setCurrentTab('tracking'); setMobileMenuOpen(false); }}
              className="text-right py-2 border-b border-luxury-border hover:text-luxury-maroon text-zinc-800"
            >
              رهگیری سفارش‌ها
            </button>
            <button 
              id="mob-nav-typography"
              onClick={() => { setCurrentTab('typography'); setMobileMenuOpen(false); }}
              className="text-right py-2 border-b border-luxury-border hover:text-luxury-maroon text-zinc-800"
            >
              استودیو تایپوگرافی سوئیسی
            </button>
            <button 
              id="mob-nav-customizer"
              onClick={() => { 
                setCurrentTab('shop'); 
                setMobileMenuOpen(false); 
                alert('لطفا برای شروع شخصی‌سازی، ابتدا یک محصول را انتخاب کنید.'); 
              }}
              className="text-right py-2 border-b border-luxury-border text-luxury-maroon"
            >
              استودیو طراحی آنلاین (لوگو / متن)
            </button>
            <button 
              id="mob-nav-profile"
              onClick={() => { setCurrentTab('profile'); setMobileMenuOpen(false); }}
              className="text-right py-2 border-b border-luxury-border hover:text-luxury-maroon text-zinc-800"
            >
              حساب کاربری من ({currentUser ? currentUser.name : 'ورود'})
            </button>
            {currentUser?.isAdmin && (
              <button 
                id="mob-nav-admin"
                onClick={() => { setCurrentTab('admin'); setMobileMenuOpen(false); }}
                className="text-right py-2 border-b border-luxury-border text-luxury-maroon font-semibold"
              >
                پنل مدیریت رایز
              </button>
            )}
          </div>
        </div>
      )}

      {/* MAIN VIEWPORT SWITCHER */}
      <main className="flex-1">

        {/* TAB 1: HOMEPAGE */}
        {currentTab === 'home' && (
          <div>
            {/* HERO SECTION */}
            <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden px-6 text-center bg-luxury-black">
              {/* Dynamic Aurora Base Gradient shifting subtly between #E43D12 and #D6536D */}
              <motion.div 
                className="absolute inset-0 pointer-events-none"
                animate={{
                  background: [
                    "radial-gradient(circle at 20% 30%, rgba(228, 61, 18, 0.06) 0%, rgba(214, 83, 109, 0.06) 50%, #EBE9E1 100%)",
                    "radial-gradient(circle at 80% 70%, rgba(214, 83, 109, 0.08) 0%, rgba(228, 61, 18, 0.04) 50%, #EBE9E1 100%)",
                    "radial-gradient(circle at 30% 80%, rgba(228, 61, 18, 0.08) 0%, rgba(214, 83, 109, 0.06) 45%, #EBE9E1 100%)",
                    "radial-gradient(circle at 20% 30%, rgba(228, 61, 18, 0.06) 0%, rgba(214, 83, 109, 0.06) 50%, #EBE9E1 100%)"
                  ]
                }}
                transition={{
                  duration: 24,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />

              {/* Aurora Glowing Orbs */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Red-Orange Accent Orb 1 */}
                <motion.div
                  className="absolute top-[-25%] left-[-15%] w-[70%] h-[70%] rounded-full bg-[#E43D12]/6 blur-[120px]"
                  animate={{
                    x: [0, 90, -50, 0],
                    y: [0, -60, 70, 0],
                    scale: [1, 1.15, 0.9, 1],
                  }}
                  transition={{
                    duration: 22,
                    repeat: Infinity,
                    repeatType: "mirror",
                    ease: [0.22, 0.61, 0.36, 1],
                  }}
                />
                
                {/* Raspberry Rose Orb 2 */}
                <motion.div
                  className="absolute bottom-[-15%] right-[-15%] w-[65%] h-[65%] rounded-full bg-[#D6536D]/8 blur-[140px]"
                  animate={{
                    x: [0, -80, 60, 0],
                    y: [0, 70, -50, 0],
                    scale: [1, 0.95, 1.15, 1],
                  }}
                  transition={{
                    duration: 26,
                    repeat: Infinity,
                    repeatType: "mirror",
                    ease: [0.22, 0.61, 0.36, 1],
                  }}
                />

                {/* Pastel Pink Orb 3 */}
                <motion.div
                  className="absolute top-[25%] left-[35%] w-[45%] h-[45%] rounded-full bg-[#FFA2B6]/12 blur-[100px]"
                  animate={{
                    x: [0, 50, -70, 0],
                    y: [0, 60, -40, 0],
                    scale: [1, 1.25, 0.85, 1],
                  }}
                  transition={{
                    duration: 18,
                    repeat: Infinity,
                    repeatType: "mirror",
                    ease: [0.22, 0.61, 0.36, 1],
                  }}
                />
              </div>

              {/* Animated subtle grid overlay */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(var(--color-luxury-maroon) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
              <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-luxury-black to-transparent pointer-events-none"></div>

              <div className="relative z-10 max-w-4xl space-y-8">
                {/* Visual Label with fade-in and slide-down */}
                <motion.div 
                  className="inline-flex items-center gap-2 bg-luxury-gray border border-luxury-border px-4 py-2 rounded-full mb-2"
                  initial={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 0.61, 0.36, 1] }}
                >
                  <span className="w-2 h-2 rounded-full bg-luxury-maroon animate-pulse"></span>
                  <span className="text-[10px] tracking-widest text-[#5C5254] uppercase font-mono">طراحی شاهکار سفارشی شما در تهران</span>
                </motion.div>

                {/* Big Title with scale and blur-to-sharp reveal */}
                <motion.h1 
                  className="text-8xl md:text-10xl font-extrabold tracking-tighter text-zinc-900 font-sans"
                  initial={{ opacity: 0, scale: 0.95, filter: "blur(12px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  transition={{ duration: 1.0, delay: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
                >
                  RI<span className="text-luxury-maroon">S</span>E
                </motion.h1>
                
                {/* Luxury Farsi Subheading with smooth slide-up */}
                <motion.p 
                  className="text-xl md:text-3xl text-luxury-maroon font-serif font-light max-w-2xl mx-auto leading-relaxed"
                  initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
                >
                  تعریف دوباره ملزومات لوکس؛ چاپ متالیک و نقره‌کوب اختصاصی بر روی باکیفیت‌ترین پارچه‌ها، عطرها و سررسیدهای خاص ایران
                </motion.p>

                {/* Secondary paragraph with slide-up */}
                <motion.p 
                  className="text-sm text-zinc-600 max-w-md mx-auto leading-relaxed"
                  initial={{ opacity: 0, y: 15, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
                >
                  لوگو یا طرح خود را آپلود کنید، به صورت زنده روی محصول ببینید، ابعاد را بچرخانید و با بسته‌بندی سلطنتی درب منزل تحویل بگیرید.
                </motion.p>

                {/* Call To Actions with staggered button entrances */}
                <motion.div 
                  className="flex flex-wrap gap-4 justify-center pt-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.6, ease: [0.22, 0.61, 0.36, 1] }}
                >
                  <button 
                    id="hero-start-btn"
                    onClick={() => { setCurrentTab('shop'); setSelectedCategory('all'); }}
                    className="bg-luxury-maroon hover:bg-luxury-maroon-light text-white font-bold px-10 py-4 text-sm tracking-widest transition-transform hover:scale-105 shadow-xl shadow-luxury-maroon/20 rounded-xl"
                  >
                    شروع طراحی محصولات
                  </button>
                  <button 
                    id="hero-view-products-btn"
                    onClick={() => { setCurrentTab('shop'); setSelectedCategory('all'); }}
                    className="border border-luxury-maroon text-luxury-maroon font-semibold px-8 py-4 text-sm hover:bg-luxury-maroon hover:text-white transition-all rounded-xl"
                  >
                    مشاهده کالکشن محصولات
                  </button>
                </motion.div>
              </div>

              {/* Decorative side designs with fade-in */}
              <motion.div 
                className="absolute left-10 bottom-20 hidden xl:flex flex-col gap-3 text-right border-r border-luxury-border/50 pr-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1.2, delay: 0.8, ease: [0.22, 0.61, 0.36, 1] }}
              >
                <span className="text-xs text-luxury-maroon font-mono tracking-widest">01 / APPAREL</span>
                <span className="text-[10px] text-zinc-500">تیشرت شانه شده لوکس</span>
              </motion.div>
              <motion.div 
                className="absolute right-10 bottom-20 hidden xl:flex flex-col gap-3 text-left border-l border-luxury-border/50 pl-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1.2, delay: 0.8, ease: [0.22, 0.61, 0.36, 1] }}
              >
                <span className="text-xs text-luxury-maroon font-mono tracking-widest">02 / STATIONERY</span>
                <span className="text-[10px] text-zinc-500">سررسید چرمی نقره‌کوب سلطنتی</span>
              </motion.div>
            </section>

            {/* Subtle thin luxury gradient separator (#E43D12 to transparent) */}
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-luxury-maroon/45 to-transparent max-w-6xl mx-auto my-6 opacity-80" />

            {/* TRUST BADGES SECTION */}
            <section className="py-12 bg-luxury-gray">
              <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white border border-luxury-border text-luxury-maroon rounded">
                    <Truck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">ارسال اکسپرس بیمه‌شده</h3>
                    <p className="text-xs text-zinc-500 mt-1">تحویل مطمئن با بسته‌بندی محافظ</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white border border-luxury-border text-luxury-maroon rounded">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">ضمانت اصالت و سلامت</h3>
                    <p className="text-xs text-zinc-500 mt-1">بهترین مواد اولیه ارگانیک و سوئدی</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white border border-luxury-border text-luxury-maroon rounded">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">پیش‌نمایش آنلاین هوشمند</h3>
                    <p className="text-xs text-zinc-500 mt-1">تنظیم خودکار ابعاد طرح متناسب با سایز</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white border border-luxury-border text-luxury-maroon rounded">
                    <RefreshCw className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">چاپ متالیک اعلا</h3>
                    <p className="text-xs text-zinc-500 mt-1">فویل‌های نقره‌کوب و متالیک ممتاز</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Subtle thin luxury gradient separator (#E43D12 to transparent) */}
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-luxury-maroon/45 to-transparent max-w-6xl mx-auto my-6 opacity-80" />

            {/* DUAL SYNCHRONIZED SLIDER SECTION */}
            <section className="py-12 bg-white">
              <div className="max-w-7xl mx-auto px-6">
                <DoubleSlider 
                  onCustomize={(prodId) => {
                    setSelectedProductId(prodId);
                    setCurrentTab('customizer');
                  }}
                  wishlist={wishlist}
                  toggleWishlist={toggleWishlist}
                />
              </div>
            </section>

            {/* Subtle thin luxury gradient separator (#E43D12 to transparent) */}
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-luxury-maroon/45 to-transparent max-w-6xl mx-auto my-6 opacity-80" />

            {/* FEATURED CATEGORIES Bento Grid */}
            <section className="py-20 px-6 max-w-7xl mx-auto">
              <div className="text-center space-y-3 mb-16">
                <span className="text-xs text-luxury-maroon uppercase tracking-[0.3em] font-mono">Rise Collections</span>
                <h2 className="text-3xl md:text-5xl font-serif font-black">دسته‌بندی‌های لوکس چاپی</h2>
                <div className="w-24 h-0.5 bg-luxury-maroon mx-auto mt-4"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Category Card 1 */}
                <div 
                  onClick={() => { setSelectedCategory('t-shirt'); setCurrentTab('shop'); }}
                  className="group relative overflow-hidden h-[380px] bg-luxury-gray/40 border border-luxury-border cursor-pointer transition-all duration-300 hover:border-luxury-maroon/50 rounded-xl"
                >
                  <div className="absolute inset-0 flex items-center justify-center p-8 opacity-25 group-hover:opacity-40 transition-opacity">
                    <div className="w-48 h-48" dangerouslySetInnerHTML={{ __html: productSVGs['t-shirt'].draw('#E43D12') }} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent"></div>
                  <div className="absolute bottom-8 right-8 left-8">
                    <span className="text-xs text-luxury-maroon font-mono block mb-1">PREMIUM APPAREL</span>
                    <h3 className="text-2xl font-bold text-zinc-900 mb-2">پوشاک لوکس سفارشی</h3>
                    <p className="text-xs text-zinc-600">تیشرت‌های ۱۰۰٪ پنبه، هودی‌های ضخیم و اسلش‌های نقره‌کوب</p>
                  </div>
                </div>

                {/* Category Card 2 */}
                <div 
                  onClick={() => { setSelectedCategory('diary'); setCurrentTab('shop'); }}
                  className="group relative overflow-hidden h-[380px] bg-luxury-gray/40 border border-luxury-border cursor-pointer transition-all duration-300 hover:border-luxury-maroon/50 rounded-xl"
                >
                  <div className="absolute inset-0 flex items-center justify-center p-8 opacity-25 group-hover:opacity-40 transition-opacity">
                    <div className="w-48 h-48" dangerouslySetInnerHTML={{ __html: productSVGs['diary'].draw('#E43D12') }} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent"></div>
                  <div className="absolute bottom-8 right-8 left-8">
                    <span className="text-xs text-luxury-maroon font-mono block mb-1">OFFICE ACCESSORIES</span>
                    <h3 className="text-2xl font-bold text-zinc-900 mb-2">ست اداری و سررسید سلطنتی</h3>
                    <p className="text-xs text-zinc-600">سررسیدهای چرم تمساح، دفاتر یادداشت سوئدی و تقویم سنگی</p>
                  </div>
                </div>

                {/* Category Card 3 */}
                <div 
                  onClick={() => { setSelectedCategory('perfume'); setCurrentTab('shop'); }}
                  className="group relative overflow-hidden h-[380px] bg-luxury-gray/40 border border-luxury-border cursor-pointer transition-all duration-300 hover:border-luxury-maroon/50 rounded-xl"
                >
                  <div className="absolute inset-0 flex items-center justify-center p-8 opacity-25 group-hover:opacity-40 transition-opacity">
                    <div className="w-48 h-48" dangerouslySetInnerHTML={{ __html: productSVGs['perfume'].draw('#E43D12') }} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent"></div>
                  <div className="absolute bottom-8 right-8 left-8">
                    <span className="text-xs text-luxury-maroon font-mono block mb-1">LIFESTYLE & SCENTS</span>
                    <h3 className="text-2xl font-bold text-zinc-900 mb-2">رایحه و لایف‌استایل</h3>
                    <p className="text-xs text-zinc-600">عطرهای شیشه تراش‌خورده با حک اختصاصی، پیشبند و ماگ قاشق‌نقره</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Subtle thin luxury gradient separator (#E43D12 to transparent) */}
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-luxury-maroon/45 to-transparent max-w-6xl mx-auto my-6 opacity-80" />

            {/* ARTISANAL PROCESS STORY */}
            <section className="py-24 bg-luxury-gray overflow-hidden">
              <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <div className="space-y-6">
                  <span className="text-xs text-luxury-maroon uppercase tracking-widest font-mono">Our Quality Promise</span>
                  <h2 className="text-3xl md:text-4xl font-serif font-black leading-tight">چاپ لوکس با ماندگاری مادام‌العمر؛ با دقت جراحان و طراحان اصیل ایرانی</h2>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    در پلتفرم «رایز» ما هرگز از تکنیک‌های متداول و تجاری بازار استفاده نمی‌کنیم. دستگاه‌های مدرن چاپ دیجیتال مستقیم (DTG) ما ساخت سوییس بوده و رنگ‌های ارگانیک وارداتی فاقد مواد شیمیایی مضر را مستقیماً روی الیاف پنبه ثبت می‌کنند. 
                  </p>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    همچنین فویل‌های نقره‌کوب و متالیک مورد استفاده در بخش سررسید و دفاتر یادداشت، با کلیشه‌های حرارتی اختصاصی تا ۲۴۰ درجه سانتی‌گراد فشرده می‌شوند تا بافت درخشان متالیک هرگز تغییر فرم ندهد.
                  </p>
                  <div className="pt-4 flex gap-4">
                    <div className="text-right border-r-2 border-luxury-maroon pr-4">
                      <span className="text-2xl font-black text-zinc-900 font-mono">100%</span>
                      <p className="text-[10px] text-zinc-500 mt-1">الیاف کاملاً پنبه طبیعی</p>
                    </div>
                    <div className="text-right border-r-2 border-luxury-maroon pr-4">
                      <span className="text-2xl font-black text-zinc-900 font-mono">240°C</span>
                      <p className="text-[10px] text-zinc-500 mt-1">فشار داغ نقره‌کوب ماندگار</p>
                    </div>
                  </div>
                </div>

                {/* Simulated Visual representation with interactive elements */}
                <div className="relative border border-luxury-border bg-white p-8 rounded-xl flex items-center justify-center min-h-[350px]">
                  <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(var(--color-luxury-maroon) 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                  <div className="z-10 text-center space-y-6">
                    <div className="w-24 h-24 mx-auto" dangerouslySetInnerHTML={{ __html: productSVGs['diary'].draw('#E43D12') }} />
                    <span className="block text-xs font-mono text-luxury-maroon tracking-widest">RISE DIARY SGP-1406</span>
                    <p className="text-xs text-zinc-600 max-w-sm mx-auto">روکش چرم اشرافی به همراه بسته‌بندی چوبی محافظ با آستر مخمل سبز زمردی.</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ARTICLES & MAGAZINE PAGE */}
        {currentTab === 'articles' && (
          <ArticlesSection />
        )}

        {/* ORDER TRACKING PAGE */}
        {currentTab === 'tracking' && (
          <OrderTracking />
        )}

        {/* SWISS TYPOGRAPHY PLAYGROUND */}
        {currentTab === 'typography' && (
          <RectoTypeStudio />
        )}

        {/* TAB 2: SHOP PAGE */}
        {currentTab === 'shop' && (
          <div className="max-w-7xl mx-auto px-6 py-12">
            
            {/* Header Title */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-12 border-b border-luxury-border pb-8">
              <div>
                <h1 className="text-3xl font-serif font-black text-zinc-900">کالکشن محصولات لوکس «رایز»</h1>
                <p className="text-xs text-zinc-600 mt-2">یک محصول باکیفیت را انتخاب کنید و جهت شروع شخصی‌سازی زنده روی دکمه «طراحی اختصاصی» کلیک کنید.</p>
              </div>

              {/* Live Search and filters combined */}
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <div className="relative flex-1 sm:w-72">
                  <input 
                    type="text" 
                    placeholder="جستجو در محصولات..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-luxury-border text-xs text-zinc-900 pl-10 pr-4 py-3 focus:outline-none focus:border-luxury-maroon"
                  />
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5" />
                </div>
              </div>
            </div>

            {/* Shop Category Filters */}
            <div className="flex flex-wrap gap-2 mb-10">
              {[
                { id: 'all', name: 'همه محصولات' },
                { id: 't-shirt', name: 'تیشرت‌ها' },
                { id: 'hoodie', name: 'هودی‌ها' },
                { id: 'pants', name: 'شلوارهای اسلش' },
                { id: 'tote-bag', name: 'ساک دستی' },
                { id: 'mug', name: 'ماگ سرامیکی' },
                { id: 'apron', name: 'پیشبند باریستا' },
                { id: 'perfume', name: 'عطر اختصاصی' },
                { id: 'calendar', name: 'تقویم رومیزی' },
                { id: 'notebook', name: 'دفترچه یادداشت' },
                { id: 'diary', name: 'سررسید سلطنتی' }
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 text-xs font-semibold transition-all rounded ${
                    selectedCategory === cat.id 
                      ? 'bg-luxury-maroon text-white border border-luxury-maroon shadow-md shadow-luxury-maroon/25' 
                      : 'bg-luxury-gray/50 text-zinc-500 border border-luxury-border hover:border-luxury-maroon hover:text-luxury-maroon'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Products Grid */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-24 bg-luxury-gray border border-luxury-border rounded-lg space-y-4">
                <ShoppingBag className="w-12 h-12 text-luxury-maroon mx-auto" />
                <h3 className="text-lg font-bold">هیچ محصولی یافت نشد</h3>
                <p className="text-xs text-zinc-500">مجدداً با دسته‌بندی دیگری امتحان کنید.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    wishlist={wishlist}
                    toggleWishlist={toggleWishlist}
                    onCustomize={(id) => {
                      setSelectedProductId(id);
                      setCurrentTab('customizer');
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CUSTOMIZER PAGE */}
        {currentTab === 'customizer' && selectedProductId && (
          <div>
            {products.find(p => p.id === selectedProductId) ? (
              <Customizer 
                product={products.find(p => p.id === selectedProductId)!}
                onAddToCart={handleAddToCart}
                onNavigateToCart={() => setCurrentTab('cart')}
              />
            ) : (
              <div className="text-center py-24">
                <p className="text-red-400">محصول مورد نظر یافت نشد.</p>
                <button onClick={() => setCurrentTab('shop')} className="mt-4 bg-luxury-gold text-black px-6 py-2">بازگشت به فروشگاه</button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SHOPPING CART */}
        {currentTab === 'cart' && (
          <div className="max-w-7xl mx-auto px-6 py-12">
            <h1 className="text-3xl font-serif font-black text-zinc-900 mb-8 border-b border-luxury-border pb-4">سبد خرید اشرافی شما</h1>

            {cart.length === 0 ? (
              <div className="text-center py-24 bg-luxury-gray/40 border border-luxury-border rounded-xl space-y-6">
                <ShoppingCart className="w-16 h-16 text-luxury-maroon mx-auto" />
                <h3 className="text-xl font-bold">سبد خرید شما در حال حاضر خالی است</h3>
                <p className="text-xs text-zinc-600 max-w-sm mx-auto leading-relaxed">
                  از کالکشن تیشرت‌ها، سررسیدها و هودی‌های ما بازدید کنید و طرح سفارشی خود را روی لباس خلق کنید!
                </p>
                <button
                  id="cart-goto-shop-btn"
                  onClick={() => { setCurrentTab('shop'); setSelectedCategory('all'); }}
                  className="bg-luxury-maroon hover:bg-luxury-maroon-light text-white font-bold px-8 py-3.5 text-xs tracking-widest uppercase transition-colors rounded"
                >
                  مشاهده کالکشن محصولات رایز
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* List of Cart Items */}
                <div className="lg:col-span-8 space-y-4">
                  {cart.map((item) => {
                    const svgTemplate = productSVGs[item.product.baseImage as keyof typeof productSVGs] || productSVGs['t-shirt'];
                    const miniMockSvg = svgTemplate.draw(item.selectedColor.hex);

                    return (
                      <div 
                        key={item.id}
                        className="bg-luxury-gray/30 border border-luxury-border p-4 sm:p-6 rounded-xl flex flex-col sm:flex-row gap-6 items-center justify-between"
                      >
                        {/* Miniature Product Drawing with custom applied color */}
                        <div className="w-24 h-24 bg-white border border-luxury-border rounded p-2 flex items-center justify-center relative flex-shrink-0">
                          <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: miniMockSvg }} />
                          <span className="absolute bottom-1 right-1 text-[8px] bg-luxury-maroon px-1.5 py-0.5 rounded text-white font-mono uppercase">{item.selectedSize}</span>
                        </div>

                        {/* Title details */}
                        <div className="flex-1 text-center sm:text-right space-y-1">
                          <span className="text-[10px] text-luxury-maroon tracking-widest block uppercase">{item.product.categoryFa}</span>
                          <h3 className="text-md font-bold text-zinc-900">{item.product.name}</h3>
                          
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 justify-center sm:justify-start pt-1">
                            <span>رنگ: <strong className="text-zinc-800">{item.selectedColor.name}</strong></span>
                            <span>سایز: <strong className="text-zinc-800">{item.selectedSize}</strong></span>
                            
                            {item.customDesign && item.customDesign.elements.length > 0 && (
                              <span className="text-luxury-maroon flex items-center gap-1 text-[11px] font-semibold">
                                <Sparkles className="w-3.5 h-3.5 text-luxury-maroon animate-pulse" />
                                طرح سفارشی ذخیره شده
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Quantity controls */}
                        <div className="flex items-center gap-3 bg-white border border-luxury-border px-3 py-1.5 rounded">
                          <button 
                            id={`cart-qty-minus-${item.id}`}
                            onClick={() => updateCartQty(item.id, -1)}
                            className="text-zinc-500 hover:text-zinc-800 transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold text-zinc-900 font-mono min-w-[20px] text-center">{item.quantity}</span>
                          <button 
                            id={`cart-qty-plus-${item.id}`}
                            onClick={() => updateCartQty(item.id, 1)}
                            className="text-zinc-500 hover:text-zinc-800 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Final Price and actions */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 w-full sm:w-auto">
                          <div className="text-right">
                            <span className="text-[10px] text-zinc-500 block">جمع قیمت:</span>
                            <span className="text-md font-bold text-zinc-900 font-mono">
                              {(item.product.price * item.quantity).toLocaleString('fa-IR')} <span className="text-[9px] text-zinc-500 font-sans font-normal">تومان</span>
                            </span>
                          </div>

                          <button 
                            id={`cart-delete-${item.id}`}
                            onClick={() => removeCartItem(item.id)}
                            className="text-red-400 hover:text-red-600 p-1.5 transition-colors hover:bg-red-50 rounded"
                            title="حذف آیتم"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* Checkout Summary Panel */}
                <div className="lg:col-span-4 bg-luxury-gray/40 border border-luxury-border p-6 rounded-xl text-right space-y-6">
                  <h3 className="text-lg font-bold text-zinc-900 border-b border-luxury-border pb-3">خلاصه پیش‌فاکتور</h3>
                  
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">مجموع اقلام ({cart.reduce((sum, item) => sum + item.quantity, 0)} عدد):</span>
                      <span className="font-mono text-zinc-800">{getCartSubtotal().toLocaleString('fa-IR')} تومان</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">بسته‌بندی اختصاصی با آستر مخمل:</span>
                      <span className="text-emerald-600 font-bold">هدیه ویژه رایز</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">ارسال اکسپرس بیمه‌شده هوایی:</span>
                      <span className="text-emerald-600 font-bold">رایگان فوق‌سریع</span>
                    </div>
                  </div>

                  <div className="border-t border-luxury-border pt-4 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-zinc-900">مبلغ نهایی پرداخت:</span>
                    <div>
                      <span className="text-2xl font-black text-luxury-maroon font-mono">
                        {getCartSubtotal().toLocaleString('fa-IR')}
                      </span>
                      <span className="text-xs text-zinc-600 mr-1">تومان</span>
                    </div>
                  </div>

                  {/* Promo Code Input */}
                  <div className="pt-2">
                    <label className="block text-[10px] text-zinc-500 mb-1">کد تخفیف لوکس (RISE2026):</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="کد را وارد کنید..."
                        className="flex-1 bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 uppercase tracking-widest focus:outline-none"
                      />
                      <button className="bg-luxury-maroon text-xs px-4 py-2 text-white rounded">اعمال</button>
                    </div>
                  </div>

                  {/* Proceed Buttons */}
                  <button
                    id="cart-proceed-btn"
                    onClick={() => {
                      if (!currentUser) {
                        setCurrentTab('profile');
                        setAuthError('لطفا ابتدا وارد حساب خود شوید تا سفارش شما ثبت شود');
                      } else {
                        setCurrentTab('checkout');
                        setCheckoutStep('form');
                      }
                    }}
                    className="w-full bg-luxury-maroon hover:bg-luxury-maroon-light text-white font-bold py-4 text-xs tracking-widest uppercase transition-colors shadow-lg shadow-luxury-maroon/20 flex items-center justify-center gap-2 rounded"
                  >
                    <CreditCard className="w-4 h-4 text-white" />
                    ورود به درگاه پرداخت و ثبت نهایی سفارش
                  </button>

                  <button
                    id="cart-continue-shop-btn"
                    onClick={() => { setCurrentTab('shop'); setSelectedCategory('all'); }}
                    className="w-full border border-luxury-border text-zinc-600 py-3 text-xs tracking-wider uppercase hover:border-luxury-maroon hover:text-luxury-maroon transition-colors rounded"
                  >
                    ادامه خرید در فروشگاه رایز
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: CHECKOUT PROCESS */}
        {currentTab === 'checkout' && (
          <div className="max-w-4xl mx-auto px-6 py-12">
            {checkoutStep === 'form' ? (
              <div className="bg-luxury-gray/40 border border-luxury-border p-8 rounded-xl text-right space-y-6">
                <div className="border-b border-luxury-border pb-4">
                  <h1 className="text-3xl font-serif font-black text-zinc-900">اطلاعات ارسال و پرداخت</h1>
                  <p className="text-xs text-zinc-600 mt-2">لطفاً مشخصات پستی خود را به درستی پر کنید تا بسته لوکس شما با پرواز اختصاصی ارسال شود.</p>
                </div>

                <form onSubmit={handlePlaceOrder} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">نام و نام‌خانوادگی تحویل‌گیرنده:</label>
                      <input 
                        type="text" 
                        required
                        value={checkoutName}
                        onChange={(e) => setCheckoutName(e.target.value)}
                        className="w-full bg-white border border-luxury-border px-4 py-2.5 text-xs text-zinc-900 focus:outline-none focus:border-luxury-maroon rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">شماره تماس اضطراری موبایل:</label>
                      <input 
                        type="tel" 
                        required
                        value={checkoutPhone}
                        onChange={(e) => setCheckoutPhone(e.target.value)}
                        className="w-full bg-white border border-luxury-border px-4 py-2.5 text-xs text-zinc-900 focus:outline-none focus:border-luxury-maroon font-mono text-left rounded"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">نشانی دقیق پستی تحویل سفارش (RTL):</label>
                    <textarea 
                      required
                      rows={3}
                      value={checkoutAddress}
                      onChange={(e) => setCheckoutAddress(e.target.value)}
                      className="w-full bg-white border border-luxury-border px-4 py-2.5 text-xs text-zinc-900 focus:outline-none focus:border-luxury-maroon resize-none rounded"
                    ></textarea>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="bg-luxury-gray/40 p-4 border border-luxury-border space-y-2 rounded">
                    <span className="block text-xs text-luxury-maroon font-semibold">انتخاب درگاه پرداخت متصل بانکی:</span>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="border border-luxury-maroon bg-luxury-maroon/5 p-3 rounded text-center cursor-pointer">
                        <span className="block text-xs font-bold text-zinc-900">کارت شتاب بانکی آنلاین</span>
                        <span className="text-[10px] text-zinc-600">ملت / ملی / پاسارگاد (آنی)</span>
                      </div>
                      <div className="border border-luxury-border bg-white p-3 rounded text-center cursor-pointer opacity-50">
                        <span className="block text-xs font-bold text-zinc-900">پرداخت ارز دیجیتال</span>
                        <span className="text-[10px] text-zinc-600">تتر / بیت‌کوین (USDT TRC20)</span>
                      </div>
                    </div>
                  </div>

                  {/* Summary recap before paying */}
                  <div className="border-t border-luxury-border pt-4 flex justify-between items-center bg-luxury-gray/40 p-4 rounded">
                    <div>
                      <span className="text-xs text-zinc-600 block">جمع کل مبلغ فاکتور:</span>
                      <span className="text-xl font-bold text-luxury-maroon font-mono">{getCartSubtotal().toLocaleString('fa-IR')} <span className="text-xs font-normal">تومان</span></span>
                    </div>

                    <button
                      id="place-order-submit-btn"
                      type="submit"
                      className="bg-luxury-maroon hover:bg-luxury-maroon-light text-white font-bold px-8 py-3.5 text-xs tracking-widest uppercase transition-all shadow-md shadow-luxury-maroon/20 rounded"
                    >
                      تایید آدرس و پرداخت نهایی کارت شتاب
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="bg-luxury-gray/40 border border-luxury-border p-8 rounded-xl text-center space-y-6">
                <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto animate-bounce" />
                <h1 className="text-3xl font-serif font-black text-zinc-900">پرداخت با موفقیت انجام شد!</h1>
                <p className="text-xs text-zinc-600 max-w-lg mx-auto leading-relaxed">
                  سفارش لوکس شما ثبت گردید و جهت پروسه نقره‌کوب و چاپ دیجیتال پیشرفته به کارگاه هنری ارسال شد.
                </p>

                {placedOrder && (
                  <div className="bg-white border border-luxury-border max-w-md mx-auto p-4 rounded text-right space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-600">کد رهگیری فاکتور رایز:</span>
                      <span className="font-mono text-luxury-maroon font-bold">{placedOrder.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-600">کد مرسوله پستی اکسپرس:</span>
                      <span className="font-mono text-zinc-800">{placedOrder.trackingNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-600">وضعیت تولید:</span>
                      <span className="text-emerald-600">{placedOrder.statusFa}</span>
                    </div>
                  </div>
                )}

                <div className="flex justify-center gap-4 pt-4">
                  <button 
                    onClick={() => setCurrentTab('profile')}
                    className="bg-luxury-maroon text-white font-bold px-6 py-3 text-xs transition-colors rounded"
                  >
                    پیگیری سفارش در حساب من
                  </button>
                  <button 
                    onClick={() => setCurrentTab('home')}
                    className="border border-luxury-border text-zinc-600 hover:border-luxury-maroon hover:text-luxury-maroon px-6 py-3 text-xs transition-colors rounded bg-white"
                  >
                    بازگشت به صفحه اصلی
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: USER PROFILE & ORDERS */}
        {currentTab === 'profile' && (
          <div className="max-w-7xl mx-auto px-6 py-12">
            {!currentUser ? (
              // Login / Register Form
              <div className="max-w-md mx-auto bg-luxury-gray/40 border border-luxury-border p-8 rounded-xl text-right space-y-6">
                <div className="text-center space-y-2">
                  <h1 className="text-2xl font-serif font-black text-zinc-900">ورود به دنیای لوکس «رایز»</h1>
                  <p className="text-xs text-zinc-600">برای مشاهده فاکتورها، طراحی‌ها و ویرایش آدرس وارد شوید.</p>
                </div>

                {authError && (
                  <div className="bg-red-50 border border-red-500 text-red-600 p-3 text-xs text-center rounded">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {authMode === 'register' && (
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">نام و نام‌خانوادگی:</label>
                      <input 
                        type="text" 
                        required
                        placeholder="مثلا: مهدی شفیع‌زاده"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 focus:outline-none focus:border-luxury-maroon rounded"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">آدرس پست الکترونیکی (ایمیل):</label>
                    <input 
                      type="email" 
                      required
                      placeholder="mehdishafizadeh.biz@gmail.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 text-left font-mono focus:outline-none focus:border-luxury-maroon rounded"
                    />
                  </div>

                  {authMode === 'register' && (
                    <>
                      <div>
                        <label className="block text-xs text-zinc-600 mb-1">تلفن همراه تحویل‌گیرنده:</label>
                        <input 
                          type="tel" 
                          placeholder="09121234567"
                          value={authPhone}
                          onChange={(e) => setAuthPhone(e.target.value)}
                          className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 text-left font-mono focus:outline-none focus:border-luxury-maroon rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-600 mb-1">نشانی پیش‌فرض پستی:</label>
                        <input 
                          type="text" 
                          placeholder="استان، شهر، خیابان..."
                          value={authAddress}
                          onChange={(e) => setAuthAddress(e.target.value)}
                          className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 focus:outline-none focus:border-luxury-maroon rounded"
                        />
                      </div>
                    </>
                  )}

                  <button 
                    id="auth-submit-btn"
                    type="submit"
                    className="w-full bg-luxury-maroon text-white font-bold py-3 text-xs tracking-widest uppercase hover:bg-luxury-maroon-light transition-colors rounded"
                  >
                    {authMode === 'login' ? 'ورود به حساب کاربری' : 'ساخت حساب کاربری لوکس رایز'}
                  </button>
                </form>

                <div className="text-center pt-2">
                  <button 
                    onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                    className="text-xs text-luxury-maroon hover:underline transition-all"
                  >
                    {authMode === 'login' ? 'حساب کاربری ندارید؟ ثبت‌نام کنید' : 'قبلاً عضو شده‌اید؟ وارد شوید'}
                  </button>
                </div>
              </div>
            ) : (
              // Active User Dashboard (Profile details + Orders History)
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Profile update column */}
                <div className="lg:col-span-4 bg-luxury-gray/40 border border-luxury-border p-6 rounded-xl text-right space-y-6">
                  <div className="flex justify-between items-center border-b border-luxury-border pb-4">
                    <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
                      <UserIcon className="w-5 h-5 text-luxury-maroon" />
                      پروفایل کاربری من
                    </h2>
                    <button 
                      onClick={logoutUser}
                      className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      خروج
                    </button>
                  </div>

                  {profileMessage && (
                    <div className="bg-green-50 border border-green-500 text-green-700 p-3 text-xs text-center rounded">
                      {profileMessage}
                    </div>
                  )}

                  <form onSubmit={updateProfile} className="space-y-4">
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">نام و نام‌خانوادگی:</label>
                      <input 
                        type="text" 
                        value={currentUser.name || ''}
                        onChange={(e) => setCurrentUser({ ...currentUser, name: e.target.value })}
                        className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 focus:outline-none focus:border-luxury-maroon rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">پست الکترونیکی (غیرقابل تغییر):</label>
                      <input 
                        type="text" 
                        disabled
                        value={currentUser.email || ''}
                        className="w-full bg-zinc-100 border border-luxury-border px-3 py-2 text-xs text-zinc-400 text-left font-mono rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">تلفن تماس:</label>
                      <input 
                        type="text" 
                        value={currentUser.phone || ''}
                        onChange={(e) => setCurrentUser({ ...currentUser, phone: e.target.value })}
                        className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 text-left font-mono focus:outline-none focus:border-luxury-maroon rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-600 mb-1">آدرس پیش‌فرض ارسال پستی:</label>
                      <textarea 
                        rows={2}
                        value={currentUser.address || ''}
                        onChange={(e) => setCurrentUser({ ...currentUser, address: e.target.value })}
                        className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 resize-none focus:outline-none focus:border-luxury-maroon rounded"
                      ></textarea>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-luxury-maroon text-white font-extrabold py-2.5 text-xs hover:bg-luxury-maroon-light rounded"
                    >
                      به‌روزرسانی اطلاعات حساب
                    </button>
                  </form>
                </div>

                {/* Orders history list */}
                <div className="lg:col-span-8 bg-luxury-gray/40 border border-luxury-border p-6 rounded-xl text-right space-y-6">
                  <h2 className="text-xl font-bold text-zinc-900 border-b border-luxury-border pb-4">تاریخچه سفارشات سفارشی من</h2>

                  {orders.length === 0 ? (
                    <div className="text-center py-16 space-y-4">
                      <Package className="w-12 h-12 text-luxury-maroon mx-auto" />
                      <p className="text-xs text-zinc-500">هیچ سفارشی برای حساب شما ثبت نشده است.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((o) => (
                        <div key={o.id} className="bg-white border border-luxury-border p-4 rounded-lg space-y-4">
                          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-luxury-border/50 pb-2 text-xs">
                            <div className="space-x-3 space-x-reverse">
                              <span className="text-zinc-500">کد فاکتور:</span>
                              <strong className="text-luxury-maroon font-mono">{o.id}</strong>
                              <span className="text-zinc-300">|</span>
                              <span className="text-zinc-500">تاریخ ثبت:</span>
                              <span className="text-zinc-800">{new Date(o.orderDate).toLocaleDateString('fa-IR')}</span>
                            </div>

                            <span className={`px-2.5 py-1 text-[10px] rounded border ${
                              o.status === 'delivered' 
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                                : o.status === 'printing'
                                ? 'bg-amber-50 border-amber-500 text-amber-700 animate-pulse'
                                : 'bg-luxury-gray border-zinc-300 text-zinc-600'
                            }`}>
                              {o.statusFa}
                            </span>
                          </div>

                          {/* Print list items summary */}
                          <div className="space-y-2">
                            {o.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center text-xs text-zinc-700">
                                <span>{item.product.name} ({item.selectedColor.name} / {item.selectedSize}) x {item.quantity}</span>
                                <span className="font-mono text-zinc-500">{(item.product.price * item.quantity).toLocaleString('fa-IR')} تومان</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex justify-between items-center pt-2 border-t border-luxury-border/30 text-xs">
                            <span className="text-zinc-500">کد رهگیری پستی: <strong className="text-zinc-800 font-mono">{o.trackingNumber || 'ثبت نشده'}</strong></span>
                            <span className="text-luxury-maroon font-bold">مجموع فاکتور: {o.totalAmount.toLocaleString('fa-IR')} تومان</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Wishlist Section */}
                <div className="lg:col-span-8 bg-luxury-gray/40 border border-luxury-border p-6 rounded-xl text-right space-y-6">
                  <h2 className="text-xl font-bold text-zinc-900 border-b border-luxury-border pb-4 flex items-center gap-2">
                    <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                    کالاهای مورد علاقه من (لیست علاقه‌مندی‌ها)
                  </h2>

                  {wishlist.length === 0 ? (
                    <div className="text-center py-12 space-y-4">
                      <Heart className="w-12 h-12 text-zinc-300 mx-auto animate-pulse" />
                      <p className="text-xs text-zinc-500">لیست علاقه‌مندی‌های شما خالی است.</p>
                      <button 
                        onClick={() => { setCurrentTab('shop'); setSelectedCategory('all'); }}
                        className="bg-luxury-maroon text-white hover:bg-luxury-maroon-light px-4 py-2 text-xs font-semibold rounded transition-colors cursor-pointer"
                      >
                        مشاهده فروشگاه و افزودن محصول
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {products.filter(p => wishlist.includes(p.id)).map((p) => {
                        const svgTemplate = productSVGs[p.baseImage as keyof typeof productSVGs] || productSVGs['t-shirt'];
                        const productMockMarkup = svgTemplate.draw(p.colors[0].hex);
                        return (
                          <div key={p.id} className="bg-white border border-luxury-border p-4 rounded-lg flex gap-4 items-center relative hover:border-luxury-maroon/40 transition-all duration-200">
                            <div className="w-16 h-16 bg-luxury-gray rounded border border-luxury-border/50 flex-shrink-0 flex items-center justify-center p-2" dangerouslySetInnerHTML={{ __html: productMockMarkup }} />
                            <div className="flex-1 min-w-0 text-right">
                              <span className="text-[9px] uppercase font-mono text-luxury-maroon tracking-wider block mb-0.5">{p.categoryFa}</span>
                              <h4 className="text-sm font-bold text-zinc-900 truncate">{p.name}</h4>
                              <p className="text-xs font-mono text-zinc-600 mt-1">{p.price.toLocaleString('fa-IR')} تومان</p>
                            </div>
                            <div className="flex flex-col gap-2">
                              <button
                                onClick={() => {
                                  setSelectedProductId(p.id);
                                  setCurrentTab('customizer');
                                }}
                                className="p-1.5 bg-luxury-maroon hover:bg-luxury-maroon-light text-white rounded text-xs transition-colors cursor-pointer"
                                title="شخصی‌سازی"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => toggleWishlist(p.id)}
                                className="p-1.5 border border-luxury-border text-red-500 hover:bg-red-50 rounded text-xs transition-colors cursor-pointer"
                                title="حذف"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        )}

        {/* TAB 7: ADMIN PANEL */}
        {currentTab === 'admin' && currentUser?.isAdmin && (
          <div className="max-w-7xl mx-auto px-6 py-12 space-y-8 text-right">
            
            {/* Header statistics block */}
            <div className="border-b border-luxury-border pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div>
                <h1 className="text-3xl font-serif font-black text-zinc-900">پنل مدیریت یکپارچه برند رایز</h1>
                <p className="text-xs text-zinc-600 mt-2">کنترل سفارشات چاپی، تعریف محصولات لوکس و آمار فروشگاه</p>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={fetchAdminData}
                  className="bg-white hover:bg-luxury-gray border border-luxury-border p-2.5 text-xs text-zinc-800 rounded"
                  title="بروزرسانی اطلاعات"
                >
                  بروزرسانی داده‌ها
                </button>
              </div>
            </div>

            {/* Quick counters */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-luxury-gray/40 border border-luxury-border p-5 rounded-xl">
                <span className="text-xs text-zinc-500 block mb-1">مجموع درآمدهای چاپ شده (تومان):</span>
                <span className="text-2xl font-black text-zinc-900 font-mono">{adminStats.totalSales.toLocaleString('fa-IR')}</span>
              </div>
              <div className="bg-luxury-gray/40 border border-luxury-border p-5 rounded-xl">
                <span className="text-xs text-zinc-500 block mb-1">سفارشات در انتظار تایید چاپ:</span>
                <span className="text-2xl font-black text-luxury-maroon font-mono">{adminStats.pendingCount}</span>
              </div>
              <div className="bg-luxury-gray/40 border border-luxury-border p-5 rounded-xl">
                <span className="text-xs text-zinc-500 block mb-1">سفارشات در مرحله طلاکوب و چاپ:</span>
                <span className="text-2xl font-black text-emerald-600 font-mono animate-pulse">{adminStats.printingCount}</span>
              </div>
              <div className="bg-luxury-gray/40 border border-luxury-border p-5 rounded-xl">
                <span className="text-xs text-zinc-500 block mb-1">تعداد محصولات تعریف شده:</span>
                <span className="text-2xl font-black text-zinc-800 font-mono">{adminStats.totalProducts}</span>
              </div>
            </div>

            {/* TWO COLUMNS: Create product & Order management */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column (Create Product Form) - 4 Cols */}
              <div className="lg:col-span-4 bg-luxury-gray/40 border border-luxury-border p-6 rounded-xl space-y-6">
                <h2 className="text-lg font-bold text-zinc-900 border-b border-luxury-border pb-3">افزودن محصول خام جدید</h2>

                {adminMessage && (
                  <div className="bg-green-50 border border-green-500 text-green-700 p-3 text-xs text-center rounded">
                    {adminMessage}
                  </div>
                )}

                <form onSubmit={handleCreateProduct} className="space-y-4">
                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">نام محصول (فارسی):</label>
                    <input 
                      type="text" 
                      required
                      placeholder="تیشرت نخی با دوخت نقره‌ای"
                      value={newProductForm.name}
                      onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                      className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 rounded focus:outline-none focus:border-luxury-maroon"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">نام انگلیسی محصول (برای URL و استایل):</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Rise Classic T-shirt"
                      value={newProductForm.nameEn}
                      onChange={(e) => setNewProductForm({ ...newProductForm, nameEn: e.target.value })}
                      className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 text-left font-mono rounded focus:outline-none focus:border-luxury-maroon"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">قیمت پایه محصول به تومان:</label>
                    <input 
                      type="number" 
                      required
                      value={newProductForm.price}
                      onChange={(e) => setNewProductForm({ ...newProductForm, price: Number(e.target.value) })}
                      className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 font-mono text-left rounded focus:outline-none focus:border-luxury-maroon"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">دسته‌بندی الگو پایه چاپ (۱۰ دسته‌بندی):</label>
                    <select
                      value={newProductForm.category}
                      onChange={(e) => setNewProductForm({ ...newProductForm, category: e.target.value as any })}
                      className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 rounded focus:outline-none focus:border-luxury-maroon"
                    >
                      <option value="t-shirt">تیشرت نخی لوکس</option>
                      <option value="hoodie">هودی زمستانه</option>
                      <option value="pants">شلوار اسلش</option>
                      <option value="tote-bag">ساک خرید کتان</option>
                      <option value="mug">ماگ سرامیکی مات</option>
                      <option value="apron">پیشبند باریستا چرمی</option>
                      <option value="perfume">عطر اختصاصی فرانسوی</option>
                      <option value="calendar">تقویم رومیزی سنگی</option>
                      <option value="notebook">دفتر یادداشت نفیس</option>
                      <option value="diary">سررسید سلطنتی (دیاری)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-600 mb-1">توضیحات لوکس محصول:</label>
                    <textarea 
                      rows={3}
                      placeholder="متن توصیفی و متریال لوکس بکار رفته..."
                      value={newProductForm.description}
                      onChange={(e) => setNewProductForm({ ...newProductForm, description: e.target.value })}
                      className="w-full bg-white border border-luxury-border px-3 py-2 text-xs text-zinc-900 resize-none rounded focus:outline-none focus:border-luxury-maroon"
                    ></textarea>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-luxury-maroon hover:bg-luxury-maroon-light text-white font-bold py-3 text-xs tracking-widest uppercase transition-colors rounded"
                  >
                    ثبت و انتشار محصول در فروشگاه
                  </button>
                </form>

                {/* Quick Products List deletion manager */}
                <div className="pt-4 border-t border-luxury-border space-y-2">
                  <span className="block text-xs text-zinc-600">حذف سریع کالاها:</span>
                  <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                    {products.map((p) => (
                      <div key={p.id} className="flex justify-between items-center bg-white p-2 border border-luxury-border text-xs rounded">
                        <span className="truncate max-w-[150px]">{p.name}</span>
                        <button 
                          onClick={() => handleDeleteProduct(p.id)}
                          className="text-red-600 hover:text-red-800 font-bold"
                        >
                          حذف کالا
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column (Orders status manager) - 8 Cols */}
              <div className="lg:col-span-8 bg-luxury-gray/40 border border-luxury-border p-6 rounded-xl space-y-6">
                <h2 className="text-lg font-bold text-zinc-900 border-b border-luxury-border pb-3">مدیریت سفارشات چاپ مرسولات مشتریان</h2>

                {adminOrders.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-6 text-center">هیچ سفارشی در سیستم ثبت نشده است.</p>
                ) : (
                  <div className="space-y-4">
                    {adminOrders.map((o) => (
                      <div key={o.id} className="bg-white border border-luxury-border p-4 rounded-lg space-y-3">
                        <div className="flex flex-wrap justify-between items-center border-b border-luxury-border/50 pb-2 text-xs gap-2">
                          <div>
                            <span className="text-zinc-500">سفارش‌دهنده:</span> <strong className="text-zinc-900">{o.userName}</strong>
                            <span className="text-zinc-300 mx-2">|</span>
                            <span className="text-zinc-500">ایمیل:</span> <span className="text-zinc-500 font-mono">{o.userEmail}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-zinc-500">تغییر وضعیت چاپ:</span>
                            <select
                              value={o.status}
                              onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                              className="bg-white border border-luxury-border text-[10px] text-zinc-900 px-2 py-1 rounded focus:outline-none"
                            >
                              <option value="pending">در انتظار تایید</option>
                              <option value="printing">در حال چاپ و تولید</option>
                              <option value="shipped">ارسال شده (پست هوایی)</option>
                              <option value="delivered">تحویل داده شده</option>
                            </select>
                          </div>
                        </div>

                        {/* Order info details */}
                        <div className="space-y-1 text-xs">
                          {o.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-zinc-600">
                              <span>• {item.product.name} ({item.selectedColor.name} / {item.selectedSize}) x {item.quantity}</span>
                              <span className="font-mono">{item.product.price.toLocaleString('fa-IR')} تومان</span>
                            </div>
                          ))}
                        </div>

                        <div className="text-xs space-y-1 text-zinc-500 border-t border-luxury-border/30 pt-2">
                          <div><strong>آدرس تحویل:</strong> {o.address}</div>
                          <div className="flex justify-between pt-1">
                            <span>تلفن تماس: <strong className="text-zinc-800 font-mono">{o.userPhone}</strong></span>
                            <span className="text-luxury-maroon font-bold">مجموع مبلغ پرداختی مشتری: {o.totalAmount.toLocaleString('fa-IR')} تومان</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-luxury-gray border-t border-luxury-border py-12 px-6 md:px-12 text-center md:text-right">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Column 1: Brand Info */}
          <div className="space-y-4">
            <div className="text-3xl font-serif font-black tracking-widest text-zinc-900 font-sans">
              <span className="text-luxury-maroon">RI</span>SE
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed font-light">
              پلتفرم و استودیو طراحی سفارشی «رایز» ارائه‌دهنده مرغوب‌ترین ملزومات و اکسسوری‌های نفیس و پوشاک با بالاترین استانداردهای روز دنیا در ایران.
            </p>
          </div>

          {/* Column 2: Navigation links */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest text-luxury-maroon font-semibold">بخش‌های وبسایت</h4>
            <div className="flex flex-col gap-2 text-xs text-zinc-600">
              <button onClick={() => setCurrentTab('home')} className="text-right hover:text-luxury-maroon transition-colors">صفحه اصلی</button>
              <button onClick={() => { setCurrentTab('shop'); setSelectedCategory('all'); }} className="text-right hover:text-luxury-maroon transition-colors">فروشگاه آنلاین</button>
              <button onClick={() => setCurrentTab('profile')} className="text-right hover:text-luxury-maroon transition-colors">عضویت و حساب کاربری</button>
            </div>
          </div>

          {/* Column 3: Fast Support */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest text-luxury-maroon font-semibold font-mono">Rise Services</h4>
            <div className="flex flex-col gap-2 text-xs text-zinc-600">
              <span className="text-right">ارسال اکسپرس هوایی با بیمه</span>
              <span className="text-right">ضمانت مادام‌العمر کیفیت چاپ فویل</span>
              <span className="text-right">بسته‌بندی شاهانه دست‌ساز لوکس</span>
            </div>
          </div>

          {/* Column 4: Location Contact */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-widest text-luxury-maroon font-semibold">دفتر مرکزی تهران</h4>
            <div className="flex flex-col gap-2 text-xs text-zinc-600">
              <span className="text-right">خیابان فرشته، مرکز خرید سام سنتر، طبقه اول</span>
              <span className="text-right font-mono">تلفن پشتیبانی: ۰۲۱-۲۲۰۰۳۳۴۴</span>
              <span className="text-right font-mono">پشتیبانی الکترونیکی: support@rise.ir</span>
            </div>
          </div>
        </div>

        {/* Sub-footer COPYRIGHT */}
        <div className="max-w-7xl mx-auto border-t border-luxury-border mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center text-[10px] text-zinc-500 uppercase tracking-widest gap-4">
          <div>© {new Date().getFullYear()} RISE LUXURY POD SERVICES — TEHRAN, IRAN. ALL RIGHTS RESERVED.</div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-luxury-maroon transition-colors">قوانین و مقررات</a>
            <a href="#" className="hover:text-luxury-maroon transition-colors">ارسال اکسپرس</a>
            <a href="#" className="hover:text-luxury-maroon transition-colors font-mono">mehdishafizadeh.biz@gmail.com</a>
          </div>
        </div>
      </footer>

      {/* Dynamic Luxury Toast Notifications Stack */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4" id="luxury-toast-container">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 50, scale: 0.9, x: 50 }}
              animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
              className="pointer-events-auto bg-white/95 border border-luxury-maroon/20 shadow-[0_8px_32px_rgba(228,61,18,0.08)] backdrop-blur-md p-4 rounded-xl flex items-center gap-3 text-right direction-rtl w-full select-none"
            >
              <div className={`p-1.5 rounded-full ${
                toast.type === 'success' ? 'bg-luxury-maroon/10 text-luxury-maroon' : 'bg-zinc-500/10 text-zinc-400'
              }`}>
                {toast.type === 'success' ? (
                  <Sparkles className="w-4 h-4" />
                ) : (
                  <Heart className="w-4 h-4 fill-red-500/30 text-red-500" />
                )}
              </div>
              <div className="flex-1 text-xs font-sans font-medium text-zinc-800 leading-normal">
                {toast.message}
              </div>
              <button
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
