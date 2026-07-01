import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { INITIAL_PRODUCTS } from './src/data';
import { Product, Order, User, CartItem } from './src/types';


const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'rise_db.json');

// Interface for DB
interface DatabaseSchema {
  users: User[];
  products: Product[];
  orders: Order[];
}

// Ensure database file exists with initial mock data
function initDatabase(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const db = JSON.parse(data) as DatabaseSchema;
      // Ensure we have products
      if (!db.products || db.products.length === 0) {
        db.products = INITIAL_PRODUCTS;
      }
      return db;
    }
  } catch (error) {
    console.error('Error reading DB file, re-initializing...', error);
  }

  const initialDB: DatabaseSchema = {
    users: [
      {
        id: 'user-admin',
        name: 'مدیریت رایز (ادمین)',
        email: 'admin@rise.ir',
        phone: '09123456789',
        address: 'تهران، خیابان فرشته، پلاک ۱۱۰',
        isAdmin: true
      },
      {
        id: 'user-customer',
        name: 'مهدی شفیع‌زاده',
        email: 'mehdishafizadeh.biz@gmail.com',
        phone: '09129999999',
        address: 'اصفهان، خیابان چهارباغ بالا، مجتمع تجاری پارک',
        isAdmin: false
      }
    ],
    products: INITIAL_PRODUCTS,
    orders: [
      {
        id: 'order-1001',
        userEmail: 'mehdishafizadeh.biz@gmail.com',
        userName: 'مهدی شفیع‌زاده',
        userPhone: '09129999999',
        address: 'اصفهان، خیابان چهارباغ بالا، مجتمع تجاری پارک',
        items: [
          {
            id: 'cart-item-1',
            product: INITIAL_PRODUCTS[0], // T-shirt
            quantity: 2,
            selectedColor: INITIAL_PRODUCTS[0].colors[1], // Maroon
            selectedSize: 'L',
            customDesign: {
              baseProductId: INITIAL_PRODUCTS[0].id,
              color: INITIAL_PRODUCTS[0].colors[1],
              size: 'L',
              elements: [
                {
                  id: 'elem-1',
                  type: 'text',
                  content: 'RISE AT ELITE',
                  x: 35,
                  y: 40,
                  scale: 1,
                  rotation: 0,
                  color: '#D4AF37',
                  fontSize: 22
                }
              ],
              previewUrl: ''
            }
          }
        ],
        totalAmount: 760000,
        status: 'printing',
        statusFa: 'در حال چاپ و تولید',
        orderDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1 day ago
      }
    ]
  };

  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing DB file init:', err);
  }
  return initialDB;
}

// Global DB Reference
let DB = initDatabase();

function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(DB, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing DB file:', err);
  }
}

async function startServer() {
  const app = express();

  // Configure JSON parser with larger limits for base64 image custom upload
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Helper auth check middleware (simplified JWT using base64 tokens/headers)
  const getAuthenticatedUser = (req: Request): User | null => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.split(' ')[1];
    // Simple mock token: user_email
    try {
      const decodedEmail = Buffer.from(token, 'base64').toString('utf-8');
      const user = DB.users.find(u => u.email === decodedEmail);
      return user || null;
    } catch {
      return null;
    }
  };

  // Auth Routes
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, phone, address, password } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'نام و ایمیل الزامی هستند' });
    }

    const existingUser = DB.users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'کاربری با این ایمیل از قبل وجود دارد' });
    }

    const newUser: User = {
      id: 'user-' + Date.now(),
      name,
      email,
      phone: phone || '',
      address: address || '',
      isAdmin: email.endsWith('@rise.ir') || email === 'admin@rise.ir',
      wishlist: []
    };

    DB.users.push(newUser);
    saveDatabase();

    const token = Buffer.from(newUser.email).toString('base64');
    res.status(201).json({ user: newUser, token });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'ایمیل الزامی است' });
    }

    const user = DB.users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'کاربری با این ایمیل یافت نشد' });
    }

    const token = Buffer.from(user.email).toString('base64');
    res.json({ user, token });
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ error: 'احراز هویت ناموفق بود' });
    }
    res.json({ user });
  });

  app.put('/api/auth/profile', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ error: 'احراز هویت ناموفق بود' });
    }
    const { name, phone, address, wishlist } = req.body;
    const dbUser = DB.users.find(u => u.id === user.id);
    if (dbUser) {
      if (name) dbUser.name = name;
      if (phone !== undefined) dbUser.phone = phone;
      if (address !== undefined) dbUser.address = address;
      if (wishlist !== undefined) dbUser.wishlist = wishlist;
      saveDatabase();
      res.json({ user: dbUser });
    } else {
      res.status(404).json({ error: 'کاربر یافت نشد' });
    }
  });

  // Products API
  app.get('/api/products', (req: Request, res: Response) => {
    res.json(DB.products);
  });

  app.get('/api/products/:id', (req: Request, res: Response) => {
    const product = DB.products.find(p => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'محصول یافت نشد' });
    }
    res.json(product);
  });

  // Create Product (Admin Only)
  app.post('/api/products', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: 'دسترسی غیرمجاز؛ فقط مدیریت' });
    }

    const { name, nameEn, description, price, category, colors, sizes, printableArea } = req.body;
    if (!name || !price || !category) {
      return res.status(400).json({ error: 'نام، قیمت و دسته‌بندی محصول الزامی هستند' });
    }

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

    const newProduct: Product = {
      id: 'prod-' + Date.now(),
      name,
      nameEn: nameEn || name,
      description: description || '',
      price: Number(price),
      category,
      categoryFa: categoryFaMap[category] || 'محصول لوکس',
      baseImage: category, // Matches our dynamic SVG render categories
      colors: colors || [{ name: 'مشکی عمیق', hex: '#050505' }],
      sizes: sizes || [{ size: 'استاندارد', ratio: 1.0 }],
      printableArea: printableArea || { top: 25, left: 25, width: 50, height: 50 }
    };

    DB.products.push(newProduct);
    saveDatabase();
    res.status(201).json(newProduct);
  });

  // Edit Product (Admin Only)
  app.put('/api/products/:id', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: 'دسترسی غیرمجاز؛ فقط مدیریت' });
    }

    const index = DB.products.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'محصول یافت نشد' });
    }

    const updatedProduct = { ...DB.products[index], ...req.body };
    DB.products[index] = updatedProduct;
    saveDatabase();
    res.json(updatedProduct);
  });

  // Delete Product (Admin Only)
  app.delete('/api/products/:id', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: 'دسترسی غیرمجاز؛ فقط مدیریت' });
    }

    const index = DB.products.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'محصول یافت نشد' });
    }

    DB.products.splice(index, 1);
    saveDatabase();
    res.json({ success: true, message: 'محصول با موفقیت حذف شد' });
  });

  // Orders API (Customer Placing Order)
  app.post('/api/orders', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ error: 'برای ثبت سفارش باید وارد حساب خود شوید' });
    }

    const { items, address, phone, name, totalAmount } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'سبد خرید خالی است' });
    }

    const newOrder: Order = {
      id: 'order-' + Math.floor(1000 + Math.random() * 9000),
      userEmail: user.email,
      userName: name || user.name,
      userPhone: phone || user.phone || 'ثبت نشده',
      address: address || user.address || 'ثبت نشده',
      items,
      totalAmount: Number(totalAmount),
      status: 'pending',
      statusFa: 'در انتظار تایید',
      orderDate: new Date().toISOString(),
      trackingNumber: 'RISE-' + Math.floor(100000 + Math.random() * 900000)
    };

    DB.orders.unshift(newOrder);
    saveDatabase();
    res.status(201).json(newOrder);
  });

  // Get Customer's Personal Orders
  app.get('/api/orders', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ error: 'احراز هویت ناموفق بود' });
    }

    const userOrders = DB.orders.filter(o => o.userEmail === user.email);
    res.json(userOrders);
  });

  // Get Order by ID and Email (Public/Tracking Endpoint)
  app.get('/api/orders/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const email = req.query.email as string;

    if (!email) {
      return res.status(400).json({ error: 'وارد کردن ایمیل ثبت شده الزامی است' });
    }

    const order = DB.orders.find(o => o.id === id);
    if (!order) {
      return res.status(404).json({ error: 'سفارش یافت نشد. لطفاً شماره سفارش را بررسی کنید' });
    }

    if (order.userEmail.toLowerCase().trim() !== email.toLowerCase().trim()) {
      return res.status(403).json({ error: 'ایمیل وارد شده با ایمیل ثبت شده برای این سفارش مطابقت ندارد' });
    }

    res.json(order);
  });

  // Admin: Get All Orders
  app.get('/api/orders/all', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: 'دسترسی غیرمجاز؛ فقط مدیریت' });
    }
    res.json(DB.orders);
  });

  // Admin: Update Order Status
  app.patch('/api/orders/:id/status', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: 'دسترسی غیرمجاز؛ فقط مدیریت' });
    }

    const { status } = req.body;
    const order = DB.orders.find(o => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'سفارش یافت نشد' });
    }

    const statusFaMap: Record<string, string> = {
      'pending': 'در انتظار تایید',
      'printing': 'در حال چاپ و تولید',
      'shipped': 'ارسال شده',
      'delivered': 'تحویل داده شده'
    };

    order.status = status;
    order.statusFa = statusFaMap[status] || status;
    saveDatabase();
    res.json(order);
  });

  // Admin Dashboard Statistics
  app.get('/api/admin/stats', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: 'دسترسی غیرمجاز' });
    }

    const totalSales = DB.orders
      .filter(o => o.status !== 'pending')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const pendingCount = DB.orders.filter(o => o.status === 'pending').length;
    const printingCount = DB.orders.filter(o => o.status === 'printing').length;
    const totalCustomers = new Set(DB.orders.map(o => o.userEmail)).size;

    res.json({
      totalSales,
      pendingCount,
      printingCount,
      totalOrders: DB.orders.length,
      totalProducts: DB.products.length,
      totalCustomers: Math.max(totalCustomers, DB.users.length)
    });
  });

  // Mock Upload Service for Customized Design Logos
  app.post('/api/upload', (req: Request, res: Response) => {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'تصویری ارسال نشده است' });
    }
    // Return a virtual asset path (in reality we would save to disc/cloud)
    // Here we return the base64 itself or a unique token path to keep it client-safe
    res.json({
      url: image, // just echo back the dataURL so it works in preview and cart instantly!
      success: true
    });
  });

  // Serve static UI assets or delegate to Vite
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Rise Backend] Server running on http://localhost:${PORT}`);
  });
}

startServer();
