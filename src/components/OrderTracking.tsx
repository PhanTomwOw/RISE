import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, ClipboardCheck, Sparkles, Truck, CheckCircle2, 
  ChevronLeft, Loader2, AlertCircle, Copy, Check, MapPin, 
  Calendar, CreditCard, ShoppingBag, ArrowRight, Package
} from 'lucide-react';
import { Order } from '../types';
import { productSVGs } from '../utils/productSVGs';

export default function OrderTracking() {
  const [orderIdInput, setOrderIdInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedTracking, setCopiedTracking] = useState(false);

  // Auto-fill from query parameters or session if available
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qOrderId = params.get('orderId');
    const qEmail = params.get('email');
    
    if (qOrderId && qEmail) {
      setOrderIdInput(qOrderId);
      setEmailInput(qEmail);
      fetchOrderStatus(qOrderId, qEmail);
    }
  }, []);

  const fetchOrderStatus = async (id: string, email: string) => {
    if (!id || !email) {
      setError('شماره سفارش و ایمیل الزامی هستند');
      return;
    }

    setLoading(true);
    setError(null);
    setTrackedOrder(null);

    // Clean up inputs (trim and ensure standard "order-XXXX" format if they just typed digits)
    let cleanId = id.trim();
    if (/^\d+$/.test(cleanId)) {
      cleanId = `order-${cleanId}`;
    }

    try {
      const response = await fetch(`/api/orders/${cleanId}?email=${encodeURIComponent(email.trim())}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'خطا در برقراری ارتباط با سرور');
      }

      setTrackedOrder(data);
    } catch (err: any) {
      setError(err.message || 'سفارشی با این مشخصات یافت نشد');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrderStatus(orderIdInput, emailInput);
  };

  const copyToClipboard = (text: string, setCopiedState: React.Dispatch<React.SetStateAction<boolean>>) => {
    navigator.clipboard.writeText(text);
    setCopiedState(true);
    setTimeout(() => setCopiedState(false), 2000);
  };

  const getStatusStepIndex = (status: string) => {
    switch (status) {
      case 'pending': return 1;
      case 'printing': return 2;
      case 'shipped': return 3;
      case 'delivered': return 4;
      default: return 1;
    }
  };

  const stepIndex = trackedOrder ? getStatusStepIndex(trackedOrder.status) : 0;

  const timelineSteps = [
    {
      id: 1,
      title: 'ثبت و دریافت سفارش',
      description: 'سفارش شما با موفقیت در سیستم ثبت شده و در نوبت تایید پرداخت قرار دارد.',
      icon: ClipboardCheck,
      statusKey: 'pending'
    },
    {
      id: 2,
      title: 'تولید و چاپ اختصاصی',
      description: 'آتلیه چاپ رایز در حال تولید محصولات اختصاصی شما با استفاده از جوهرهای پایدار و متریال درجه‌یک است.',
      icon: Sparkles,
      statusKey: 'printing'
    },
    {
      id: 3,
      title: 'تحویل به شرکت حمل‌ونقل',
      description: 'محصول با بسته‌بندی نفیس و ضربه‌گیردار تحویل ناوگان پست سفارشی ویژه گردیده است.',
      icon: Truck,
      statusKey: 'shipped'
    },
    {
      id: 4,
      title: 'تحویل نهایی مرسوله',
      description: 'سفارش شما در آدرس ثبت شده تحویل داده شد. ممنون از اعتماد شما به اصالت رایز.',
      icon: CheckCircle2,
      statusKey: 'delivered'
    }
  ];

  return (
    <div className="py-12 max-w-7xl mx-auto px-6" dir="rtl">
      {/* Visual Title Header */}
      <div className="relative z-10 text-center space-y-4 mb-14">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-luxury-maroon/10 border border-luxury-maroon/20 text-xs text-luxury-maroon font-bold uppercase tracking-widest">
          <Truck className="w-3.5 h-3.5 text-luxury-maroon" />
          <span>سامانه رهگیری هوشمند مرسولات «رایز»</span>
        </div>
        
        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
          پیگیری وضعیت سفارش و چاپ اختصاصی
        </h1>
        
        <p className="text-sm text-zinc-400 max-w-2xl mx-auto leading-relaxed font-light">
          برای اطلاع از آخرین وضعیت سفارش، پیشرفت تولید قطعات، زمان حدودی بسته‌بندی و کد رهگیری پست ملی، اطلاعات زیر را وارد نمایید.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left/Main Search Form */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-luxury-gray border border-luxury-border p-6 rounded-2xl relative overflow-hidden">
            {/* Ambient orange highlight behind card */}
            <div className="absolute top-[-20%] right-[-20%] w-32 h-32 rounded-full blur-[40px] pointer-events-none opacity-20 bg-[#E43D12]" />
            
            <h3 className="text-lg font-bold text-zinc-900 mb-4 text-right flex items-center gap-2">
              <Search className="w-4.5 h-4.5 text-luxury-maroon" />
              ورود اطلاعات سفارش
            </h3>

            <form onSubmit={handleSearchSubmit} className="space-y-4 text-right">
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5">شماره سفارش (Order ID)</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: 1001 یا order-1001"
                  value={orderIdInput}
                  onChange={(e) => setOrderIdInput(e.target.value)}
                  className="w-full bg-[#161316] border border-luxury-border text-white text-sm px-4 py-3 rounded-lg focus:outline-none focus:border-luxury-maroon font-mono text-left tracking-wider"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 font-sans">ایمیل ثبت‌شده هنگام سفارش</label>
                <input
                  type="email"
                  required
                  placeholder="example@domain.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-[#161316] border border-luxury-border text-white text-sm px-4 py-3 rounded-lg focus:outline-none focus:border-luxury-maroon font-mono text-left tracking-wider"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-luxury-maroon hover:bg-luxury-maroon-light disabled:opacity-50 text-white font-bold py-3 text-xs rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-luxury-maroon/20"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 text-white animate-spin" />
                    در حال استعلام وضعیت...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 text-white" />
                    استعلام و رهگیری لحظه‌ای
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Quick FAQ info panel */}
          <div className="bg-luxury-gray/40 border border-luxury-border p-5 rounded-2xl text-right space-y-3">
            <h4 className="text-xs font-bold text-zinc-300">سوالی دارید؟</h4>
            <ul className="space-y-2 text-[11px] text-zinc-400 leading-relaxed font-light">
              <li className="flex items-start gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-luxury-maroon shrink-0 mt-1.5" />
                <span>شماره سفارش بلافاصله پس از پرداخت به ایمیل شما ارسال می‌شود و همچنین در پنل کاربری بخش فاکتورها ثبت می‌گردد.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-luxury-maroon shrink-0 mt-1.5" />
                <span>روند تولید اختصاصی محصولات شامل برش، استریلیزه و چاپ معمولاً بین ۲۴ الی ۴۸ ساعت زمان می‌برد.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-luxury-maroon shrink-0 mt-1.5" />
                <span>کد مرسوله پستی پس از تحویل به اداره پست روی این پنل ظاهر شده و از طریق سامانه رهگیری پست ملی نیز قابل رهگیری است.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right/Tracking Result Display */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            
            {/* INITIAL EMPTY STATE */}
            {!trackedOrder && !error && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-luxury-gray/20 border border-luxury-border/60 border-dashed rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4"
              >
                <div className="w-16 h-16 bg-luxury-gray rounded-full flex items-center justify-center border border-luxury-border">
                  <Package className="w-8 h-8 text-zinc-500 animate-pulse" />
                </div>
                <h3 className="text-lg font-bold text-zinc-400">سفارشی انتخاب نشده است</h3>
                <p className="text-xs text-zinc-500 max-w-md leading-relaxed font-light">
                  جهت استعلام وضعیت بسته، شماره سفارش و ایمیل خود را در فرم چپ وارد کنید. شماره سفارش‌های نمونه در دیتابیس شامل <code className="font-mono text-luxury-maroon bg-luxury-maroon/10 px-1.5 py-0.5 rounded text-xs font-bold">order-1001</code> با ایمیل دمو می‌باشد.
                </p>
              </motion.div>
            )}

            {/* LOADER PANEL */}
            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-luxury-gray/30 border border-luxury-border rounded-2xl p-20 text-center flex flex-col items-center justify-center space-y-4"
              >
                <Loader2 className="w-10 h-10 text-luxury-maroon animate-spin" />
                <h3 className="text-md font-bold text-zinc-300">در حال دریافت داده‌های سیستمی...</h3>
                <p className="text-xs text-zinc-500 font-light">اتصال ایمن به انبارداری و خط تولید چاپ رایز</p>
              </motion.div>
            )}

            {/* ERROR STATE */}
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-red-500/5 border border-red-500/20 rounded-2xl p-8 text-center flex flex-col items-center justify-center space-y-3"
              >
                <AlertCircle className="w-10 h-10 text-red-500" />
                <h3 className="text-md font-bold text-white">خطا در رهگیری سفارش</h3>
                <p className="text-xs text-red-300 leading-relaxed max-w-md font-light">
                  {error}
                </p>
                <p className="text-[11px] text-zinc-500 font-light mt-1">
                  نکته: مطمئن شوید شماره سفارش به فرمت عددی صحیح یا کامل (مانند <code className="font-mono text-zinc-400">order-1001</code>) بوده و ایمیل با ایمیل پرداخت یکسان است.
                </p>
              </motion.div>
            )}

            {/* SUCCESS REAL TRACKING UI */}
            {trackedOrder && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {/* 1. Header Card with general overview */}
                <div className="bg-luxury-gray border border-luxury-border p-6 rounded-2xl space-y-4 text-right relative overflow-hidden">
                  
                  {/* Top glowing ambient effect matching current progress state */}
                  <div className="absolute top-0 right-1/3 w-80 h-20 bg-luxury-maroon/10 rounded-full blur-[50px] pointer-events-none" />

                  {/* Order Overview Header Info */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-luxury-border pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-luxury-maroon/20 text-luxury-maroon px-2 py-0.5 rounded font-bold">فاکتور رسمی</span>
                        <h2 className="text-xl font-black text-white flex items-center gap-1">
                          <span>سفارش</span>
                          <span className="font-mono text-luxury-maroon">{trackedOrder.id}</span>
                        </h2>
                      </div>
                      <p className="text-xs text-zinc-400 font-light flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>ثبت در تاریخ:</span>
                        <span className="font-mono">{new Date(trackedOrder.orderDate).toLocaleDateString('fa-IR')}</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => copyToClipboard(trackedOrder.id, setCopiedId)}
                        className="bg-luxury-gray-light hover:bg-[#E43D12]/10 border border-luxury-border text-zinc-700 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
                        title="کپی شماره سفارش"
                      >
                        {copiedId ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
                        <span>{copiedId ? 'کپی شد' : 'کپی شناسه'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Customer, Shipping and Price Overview Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                    <div className="p-3 bg-luxury-gray-light/50 border border-luxury-border/50 rounded-xl">
                      <span className="text-[10px] text-zinc-500 block mb-1">گیرنده مرسوله:</span>
                      <span className="text-xs font-bold text-zinc-200">{trackedOrder.userName}</span>
                      <span className="text-[10px] text-zinc-500 block mt-0.5 font-mono">{trackedOrder.userPhone}</span>
                    </div>

                    <div className="p-3 bg-luxury-gray-light/50 border border-luxury-border/50 rounded-xl">
                      <span className="text-[10px] text-zinc-500 block mb-1">نشانی تحویل:</span>
                      <span className="text-xs text-zinc-300 block line-clamp-1 font-light" title={trackedOrder.address}>
                        {trackedOrder.address}
                      </span>
                      <span className="text-[10px] text-luxury-maroon flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        ثبت نهایی آدرس
                      </span>
                    </div>

                    <div className="p-3 bg-luxury-gray-light/50 border border-luxury-border/50 rounded-xl">
                      <span className="text-[10px] text-zinc-500 block mb-1">مبلغ کل پرداخت شده:</span>
                      <span className="text-sm font-bold text-white font-mono">
                        {trackedOrder.totalAmount.toLocaleString('fa-IR')}
                      </span>
                      <span className="text-[10px] text-zinc-400 mr-1">تومان</span>
                      <span className="text-[10px] text-green-500 flex items-center gap-1 mt-0.5">
                        <CreditCard className="w-3 h-3" />
                        پرداخت موفق آنلاین
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. TIMELINE GRAPH (Premium Timeline Format) */}
                <div className="bg-luxury-gray border border-luxury-border p-6 md:p-8 rounded-2xl text-right space-y-6">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-luxury-maroon animate-ping" />
                    روندنما و جدول زمانی پیشرفت کار
                  </h3>

                  {/* Vertical / Custom Timeline Container */}
                  <div className="relative border-r border-luxury-border/70 pr-6 mr-3 space-y-8 py-2">
                    {timelineSteps.map((step) => {
                      const isCompleted = stepIndex >= step.id;
                      const isActive = stepIndex === step.id;
                      const StepIcon = step.icon;

                      return (
                        <div key={step.id} className="relative text-right group">
                          {/* Circle indicator on vertical line */}
                          <div 
                            className={`absolute -right-[33px] top-1.5 w-6.5 h-6.5 rounded-full flex items-center justify-center border z-10 transition-all duration-300 ${
                              isCompleted 
                                ? 'bg-luxury-maroon border-luxury-maroon text-white shadow-lg shadow-luxury-maroon/25' 
                                : 'bg-[#1E191E] border-luxury-border text-zinc-600'
                            } ${isActive ? 'ring-4 ring-luxury-maroon/20 scale-110' : ''}`}
                          >
                            {isCompleted && !isActive ? (
                              <Check className="w-3.5 h-3.5 stroke-[3px]" />
                            ) : (
                              <span className="text-[10px] font-mono font-bold">{step.id}</span>
                            )}
                          </div>

                          {/* Connecting glow on active vertical segment */}
                          {isActive && (
                            <div className="absolute -right-[31px] top-8 bottom-0 w-0.5 bg-gradient-to-b from-luxury-maroon to-transparent pointer-events-none" />
                          )}

                          {/* Content Block */}
                          <div className={`p-4 rounded-xl border transition-all duration-300 ${
                            isActive 
                              ? 'bg-luxury-gray-light border-luxury-maroon/30 shadow-md shadow-luxury-maroon/[0.02]' 
                              : isCompleted 
                                ? 'bg-luxury-gray-light/30 border-luxury-border/60' 
                                : 'bg-transparent border-transparent opacity-50'
                          }`}>
                            <div className="flex items-center gap-2 mb-1.5">
                              <StepIcon className={`w-4 h-4 ${isActive ? 'text-luxury-maroon animate-bounce' : isCompleted ? 'text-luxury-maroon' : 'text-zinc-600'}`} />
                              <h4 className={`text-sm font-bold ${isActive ? 'text-white' : isCompleted ? 'text-zinc-200' : 'text-zinc-500'}`}>
                                {step.title}
                              </h4>
                              
                              {isActive && (
                                <span className="text-[9px] bg-luxury-maroon text-white px-2 py-0.5 rounded-full font-bold font-sans tracking-wide mr-auto animate-pulse">
                                  وضعیت کنونی سفارش
                                </span>
                              )}
                              {isCompleted && !isActive && (
                                <span className="text-[9px] bg-green-500/10 text-green-500 border border-green-500/20 px-2 py-0.5 rounded-full font-sans mr-auto">
                                  تکمیل شده
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-zinc-400 leading-relaxed font-light">
                              {step.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3. SHIPPING & DELIVERY DETAILS CARD */}
                <div className="bg-luxury-gray border border-luxury-border p-6 rounded-2xl text-right space-y-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Truck className="w-5 h-5 text-luxury-maroon" />
                    جزئیات حمل‌ونقل و پیک فیزیکی
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-luxury-gray-light rounded-xl border border-luxury-border/50 space-y-2">
                      <span className="text-xs text-zinc-400 font-bold block">شرکت خدمات پستی:</span>
                      <p className="text-xs text-white leading-relaxed font-light">
                        {stepIndex >= 3 
                          ? 'پست سفارشی ویژه رایز (سامانه ارسال اکسپرس با تضمین سلامت کالای نفیس)' 
                          : 'تحویل در آینده نزدیک به شرکت همکار پست ویژه با بسته‌بندی عایق ضربه'}
                      </p>
                    </div>

                    <div className="p-4 bg-luxury-gray-light rounded-xl border border-luxury-border/50 space-y-2 flex flex-col justify-between">
                      <div>
                        <span className="text-xs text-zinc-400 font-bold block mb-1">کد رهگیری پستی (پیگیری ملی):</span>
                        {trackedOrder.trackingNumber ? (
                          <div className="flex items-center justify-between bg-[#161316] border border-luxury-border px-3 py-2 rounded font-mono text-sm tracking-wider text-white">
                            <span>{trackedOrder.trackingNumber}</span>
                            <button
                              onClick={() => copyToClipboard(trackedOrder.trackingNumber || '', setCopiedTracking)}
                              className="text-zinc-400 hover:text-white p-1 rounded transition-colors"
                              title="کپی کد رهگیری"
                            >
                              {copiedTracking ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-zinc-500 font-light">به محض تحویل مرسوله به مامور پست صادر می‌شود.</p>
                        )}
                      </div>
                      
                      {trackedOrder.trackingNumber && (
                        <a 
                          href="https://tracking.post.ir" 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-[10px] text-luxury-maroon hover:underline flex items-center gap-1.5 mt-2 self-start font-sans"
                        >
                          سامانه ملی رهگیری مرسولات پستی
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4. ITEMS ORDERED BREAKDOWN */}
                <div className="bg-luxury-gray border border-luxury-border p-6 rounded-2xl text-right space-y-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-luxury-maroon" />
                    لیست کالاها و جزییات فیزیکی سفارش
                  </h3>

                  <div className="divide-y divide-luxury-border">
                    {trackedOrder.items.map((item) => {
                      const baseImage = item.product.baseImage;
                      const svgTemplate = productSVGs[baseImage as keyof typeof productSVGs] || productSVGs['t-shirt'];
                      const productMockMarkup = svgTemplate.draw(item.selectedColor.hex);

                      return (
                        <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-center gap-4">
                          {/* Mini visual image box */}
                          <div className="w-20 h-20 bg-luxury-gray-light border border-luxury-border rounded-lg p-2.5 flex items-center justify-center shrink-0">
                            <div className="w-16 h-16" dangerouslySetInnerHTML={{ __html: productMockMarkup }} />
                          </div>

                          {/* Text info and details */}
                          <div className="space-y-1 text-center sm:text-right flex-1">
                            <span className="text-[10px] uppercase font-mono text-luxury-maroon font-bold tracking-wider">{item.product.categoryFa}</span>
                            <h4 className="text-sm font-bold text-white">{item.product.name}</h4>
                            
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-[11px] text-zinc-400">
                              <span className="flex items-center gap-1 bg-[#161316] px-2 py-0.5 rounded border border-luxury-border">
                                <span className="w-2 h-2 rounded-full border border-white/10" style={{ backgroundColor: item.selectedColor.hex }} />
                                <span>{item.selectedColor.name}</span>
                              </span>

                              {item.selectedSize && (
                                <span className="bg-[#161316] px-2 py-0.5 rounded border border-luxury-border font-mono text-zinc-300">
                                  سایز: {item.selectedSize}
                                </span>
                              )}

                              <span className="bg-[#161316] px-2 py-0.5 rounded border border-luxury-border text-zinc-300">
                                تعداد: {item.quantity} عدد
                              </span>
                            </div>
                          </div>

                          {/* Price */}
                          <div className="text-center sm:text-left shrink-0">
                            <span className="text-xs text-zinc-500 block">قیمت کالا:</span>
                            <span className="text-sm font-bold text-white font-mono">
                              {item.product.price.toLocaleString('fa-IR')} <span className="text-[10px] text-zinc-400 font-sans">تومان</span>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
