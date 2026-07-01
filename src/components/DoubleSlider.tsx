import React, { useState } from 'react';
import { productSVGs } from '../utils/productSVGs';
import { Sparkles, Heart, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';

interface DoubleSliderProps {
  onCustomize: (productId: string) => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
}

export default function DoubleSlider({ onCustomize, wishlist, toggleWishlist }: DoubleSliderProps) {
  // Slide data featuring 4 iconic products
  const slides = [
    {
      id: 'prod-tshirt',
      name: 'تیشرت نخی سوپر پنبه «Rise»',
      category: 'پوشاک اختصاصی رایز',
      color: '#E43D12', // Vibrant Warm Red-Orange (Primary)
      price: 180000,
      imageKey: 't-shirt',
      tagline: 'ظرافت در بافت؛ برآمده از بهترین پنبه شانه شده سوییسی',
      desc: 'تهیه شده از مرغوب‌ترین الیاف طبیعی پنبه با بافت متراکم و ایستایی بی‌نظیر، مجهز به گلدوزی و چاپ متالیک گلد اختصاصی.'
    },
    {
      id: 'prod-diary',
      name: 'سررسید چرمی نقره‌کوب سلطنتی ۱۴۰۶',
      category: 'ملزومات اداری لوکس',
      color: '#D6536D', // Rich Raspberry Pink/Rose (Secondary)
      price: 480000,
      imageKey: 'diary',
      tagline: 'یادداشت‌های ماندگار؛ در آغوش چرم نفیس تمساح و آستر مخمل',
      desc: 'دارای آستر مخمل نفیس سبز زمردی، لبه‌های کاغذ نقره‌کوب دست‌ساز و قفل مگنتی پنهان با بسته‌بندی نفیس چوب گردوی کوهستان.'
    },
    {
      id: 'prod-perfume',
      name: 'عطر اختصاصی پرایوت بلند «Rise»',
      category: 'رایحه‌ و فرگرنس‌های غنی',
      color: '#EFB11D', // Golden Yellow/Amber (Tertiary)
      price: 850000,
      imageKey: 'perfume',
      tagline: 'کریستال تراش‌خورده گران‌بها؛ هدیه‌ای شخصی با اسانس فرانسوی',
      desc: 'اسانس غنی و خالص فرگرنس‌های درجه‌یک فرانسوی به همراه حک و چاپ لیزری اختصاصی نام و برند شما بر روی بدنه کریستالی و سنگین.'
    },
    {
      id: 'prod-hoodie',
      name: 'هودی زمستانی کلاه‌دار پریمیوم',
      category: 'پوشاک گرم پاییزه رایز',
      color: '#FFA2B6', // Soft Pastel Pink
      price: 290000,
      imageKey: 'hoodie',
      tagline: 'گرما و مدرنیته؛ پارچه سنگین سه نخ ملانژ داخل کرک‌دار',
      desc: 'دورس سه نخ تمام پنبه مجهز به یراق‌آلات طلایی متمایز و مگنتی با قابلیت درج نام یا لوگوی شما به صورت حک متالیک داغ ماندگار.'
    }
  ];

  const [activeSlide1, setActiveSlide1] = useState(0);
  const [activeSlide2, setActiveSlide2] = useState(0);

  // Next/Prev click handlers for Slider 1 (visual mockup slider)
  const handleSlider1Next = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveSlide1((prev) => (prev + 1) % slides.length);
  };

  const handleSlider1Prev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveSlide1((prev) => (prev - 1 + slides.length) % slides.length);
  };

  // Next/Prev click handlers for Slider 2 (text content slider)
  const handleSlider2Next = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveSlide2((prev) => (prev + 1) % slides.length);
  };

  const handleSlider2Prev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveSlide2((prev) => (prev - 1 + slides.length) % slides.length);
  };

  // Custom master button click handler: triggers click on the 2 HIDDEN slider links simultaneously
  const handleMasterNextClick = () => {
    const hiddenLink1 = document.getElementById('hidden-slider-1-next');
    const hiddenLink2 = document.getElementById('hidden-slider-2-next');
    
    if (hiddenLink1) {
      hiddenLink1.click();
    }
    if (hiddenLink2) {
      hiddenLink2.click();
    }
  };

  const handleMasterPrevClick = () => {
    const hiddenLink1 = document.getElementById('hidden-slider-1-prev');
    const hiddenLink2 = document.getElementById('hidden-slider-2-prev');
    
    if (hiddenLink1) {
      hiddenLink1.click();
    }
    if (hiddenLink2) {
      hiddenLink2.click();
    }
  };

  const currentSlide1 = slides[activeSlide1];
  const currentSlide2 = slides[activeSlide2];

  return (
    <div className="bg-luxury-gray/30 border border-luxury-border rounded-2xl p-6 md:p-10 max-w-6xl mx-auto my-12 relative overflow-hidden font-sans">
      {/* Absolute grid decoration for premium feel */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(var(--color-luxury-maroon) 1.2px, transparent 1.2px)', backgroundSize: '32px 32px' }}></div>
      
      {/* Header and explanation */}
      <div className="relative z-10 text-center space-y-3 mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-luxury-maroon/5 border border-luxury-maroon/20 rounded-full text-luxury-maroon text-[10px] tracking-widest uppercase font-mono">
          <Sparkles className="w-3 h-3 animate-spin-slow" />
          پیش‌نمایش گالری هوشمند همگام
        </div>
        <h2 className="text-3xl font-black text-zinc-900 tracking-tight">اسلایدر دوگانه همزمان Rise</h2>
        <p className="text-xs text-zinc-500 max-w-xl mx-auto leading-relaxed">
          با کلیک بر روی دکمه مدیریت مرکزی، دو اسلایدر مستقل (بخش پیش‌نمایش طرح محصول و بخش اطلاعات جزئیات) به طور همزمان و کاملاً هماهنگ به اسلاید بعدی هدایت می‌شوند.
        </p>
      </div>

      {/* Grid container with 2 independent slider elements */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        
        {/* SLIDER ELEMENT 1: VISUAL PRODUCT VIEW */}
        <div 
          id="slider-element-1" 
          className="bg-white border border-luxury-border rounded-xl p-8 flex flex-col justify-between min-h-[380px] relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-luxury-maroon/20"
        >
          {/* Hidden slider links triggered simultaneously by master button */}
          <a 
            href="#next-slide-1" 
            id="hidden-slider-1-next" 
            onClick={handleSlider1Next} 
            className="hidden opacity-0 pointer-events-none absolute"
            aria-hidden="true"
          >
            اسلاید بعدی مخفی ۱
          </a>
          <a 
            href="#prev-slide-1" 
            id="hidden-slider-1-prev" 
            onClick={handleSlider1Prev} 
            className="hidden opacity-0 pointer-events-none absolute"
            aria-hidden="true"
          >
            اسلاید قبلی مخفی ۱
          </a>

          {/* Top category label & wishlist status */}
          <div className="flex justify-between items-center w-full">
            <span className="text-[10px] font-mono tracking-wider text-luxury-maroon bg-luxury-maroon/5 border border-luxury-maroon/10 px-2.5 py-1 rounded-full">
              {currentSlide1.category}
            </span>
            <button
              onClick={() => toggleWishlist(currentSlide1.id)}
              className={`p-2 rounded-full transition-all duration-300 cursor-pointer ${
                wishlist.includes(currentSlide1.id)
                  ? 'bg-red-500/10 text-red-500 shadow-sm'
                  : 'bg-luxury-gray hover:bg-red-50 text-zinc-400 hover:text-red-500'
              }`}
              title={wishlist.includes(currentSlide1.id) ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
            >
              <Heart 
                className={`w-4 h-4 transition-all duration-200 ${
                  wishlist.includes(currentSlide1.id) 
                    ? 'fill-red-500 text-red-500 scale-110' 
                    : 'text-zinc-400 hover:scale-105'
                }`} 
              />
            </button>
          </div>

          {/* Animated canvas mockup representation */}
          <div className="my-6 flex-1 flex flex-col items-center justify-center relative">
            {/* Ambient background glow matching slide color */}
            <div 
              className="absolute w-40 h-40 rounded-full opacity-10 filter blur-3xl transition-all duration-500" 
              style={{ backgroundColor: currentSlide1.color }}
            />
            
            <div className="w-52 h-52 relative transform transition-transform duration-500 hover:scale-105">
              <div 
                className="w-full h-full transition-all duration-500 ease-in-out"
                dangerouslySetInnerHTML={{ __html: productSVGs[currentSlide1.imageKey as keyof typeof productSVGs]?.draw(currentSlide1.color) || '' }} 
              />
            </div>
          </div>

          {/* Indicators for Slider 1 */}
          <div className="flex justify-center gap-1.5">
            {slides.map((_, idx) => (
              <span 
                key={idx} 
                className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeSlide1 ? 'w-6 bg-luxury-maroon' : 'w-1.5 bg-zinc-200'}`}
              />
            ))}
          </div>
        </div>

        {/* SLIDER ELEMENT 2: TECHNICAL DETAILS VIEW */}
        <div 
          id="slider-element-2" 
          className="bg-zinc-900 border border-zinc-800 text-white rounded-xl p-8 flex flex-col justify-between min-h-[380px] relative overflow-hidden transition-all duration-300 hover:shadow-lg"
        >
          {/* Hidden slider links triggered simultaneously by master button */}
          <a 
            href="#next-slide-2" 
            id="hidden-slider-2-next" 
            onClick={handleSlider2Next} 
            className="hidden opacity-0 pointer-events-none absolute"
            aria-hidden="true"
          >
            اسلاید بعدی مخفی ۲
          </a>
          <a 
            href="#prev-slide-2" 
            id="hidden-slider-2-prev" 
            onClick={handleSlider2Prev} 
            className="hidden opacity-0 pointer-events-none absolute"
            aria-hidden="true"
          >
            اسلاید قبلی مخفی ۲
          </a>

          {/* Top stats or tag */}
          <div className="flex justify-between items-center w-full">
            <span className="text-[9px] font-mono tracking-widest text-luxury-gold uppercase">
              RISE EXCLUSIVE DESIGN
            </span>
            <span className="text-xs text-zinc-400 font-mono">
              محصول {activeSlide2 + 1} از {slides.length}
            </span>
          </div>

          {/* Main textual description info */}
          <div className="my-6 text-right space-y-4">
            <h3 className="text-xl md:text-2xl font-black text-white tracking-tight leading-snug transition-all duration-500">
              {currentSlide2.name}
            </h3>
            <p className="text-xs text-luxury-gold-light font-medium leading-relaxed">
              {currentSlide2.tagline}
            </p>
            <p className="text-xs text-zinc-400 leading-relaxed min-h-[50px]">
              {currentSlide2.desc}
            </p>

            <div className="pt-2 border-t border-zinc-800 flex justify-between items-center">
              <span className="text-xs text-zinc-500">قیمت خام کالا:</span>
              <span className="text-md font-bold font-mono text-luxury-gold">
                {currentSlide2.price.toLocaleString('fa-IR')} تومان
              </span>
            </div>
          </div>

          {/* Bottom actions and indicators */}
          <div className="flex justify-between items-center w-full mt-2">
            <button
              onClick={() => onCustomize(currentSlide2.id)}
              className="bg-luxury-maroon hover:bg-luxury-maroon-light text-white text-xs px-5 py-2.5 rounded-lg flex items-center gap-2 transition-all cursor-pointer font-bold hover:scale-105 active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              شخصی‌سازی زنده
            </button>

            {/* Indicators for Slider 2 */}
            <div className="flex gap-1.5">
              {slides.map((_, idx) => (
                <span 
                  key={idx} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeSlide2 ? 'w-6 bg-luxury-gold' : 'w-1.5 bg-zinc-700'}`}
                />
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* MASTER CENTRALIZED SLIDER INTERACTION CONTROLS */}
      <div className="mt-8 flex flex-col sm:flex-row gap-4 items-center justify-center relative z-10 border-t border-luxury-border pt-6">
        <div className="flex items-center gap-2">
          {/* Custom master previous button */}
          <button
            onClick={handleMasterPrevClick}
            className="p-3 border border-luxury-border bg-white text-zinc-800 rounded-full hover:bg-luxury-gray hover:text-luxury-maroon active:scale-95 transition-all cursor-pointer"
            title="کالکشن قبلی (همزمان)"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Visible custom centralized trigger button */}
          <button 
            id="master-synchronized-trigger-btn"
            onClick={handleMasterNextClick}
            className="bg-zinc-900 text-white hover:bg-zinc-800 px-8 py-3 text-xs font-bold rounded-full tracking-wider hover:shadow-md transition-all flex items-center gap-2 cursor-pointer border border-zinc-800 active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-luxury-gold animate-pulse" />
            ورق زدن همزمان کالکشن Rise
            <span className="text-[10px] text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded font-normal font-mono">Simultaneous Trigger</span>
          </button>

          {/* Custom master next button */}
          <button
            onClick={handleMasterNextClick}
            className="p-3 border border-luxury-border bg-white text-zinc-800 rounded-full hover:bg-luxury-gray hover:text-luxury-maroon active:scale-95 transition-all cursor-pointer"
            title="کالکشن بعدی (همزمان)"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="text-[10px] text-zinc-400 font-mono">
          * دو رویداد کلیک مجزا بر روی لینک‌های مخفی <span className="bg-zinc-100 px-1 py-0.5 rounded">hidden-slider-x</span> صادر می‌شود.
        </div>
      </div>
    </div>
  );
}
