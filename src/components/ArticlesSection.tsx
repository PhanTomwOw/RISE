import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Clock, Calendar, ArrowLeft, ArrowRight, Sparkles, ChevronLeft, Bookmark, Heart, Share2, Check, X } from 'lucide-react';

interface Article {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  date: string;
  summary: string;
  content: string[];
  imagePrompt: string; // Background visual representation theme description
  colorAccent: string;
}

const ARTICLES: Article[] = [
  {
    id: 'art-typography',
    title: 'تایپوگرافی Neue Montreal: زبان پنهان استارتاپ‌های مدرن',
    subtitle: 'چگونه فونت‌های نئوگروتسک حس اعتماد و شفافیت را به کاربران دیجیتال منتقل می‌کنند.',
    category: 'هویت بصری و دیزاین',
    readTime: 'خواندن در ۵ دقیقه',
    date: 'تیر ۱۴۰۶',
    summary: 'در دنیای امروز که کاربران با بمباران اطلاعاتی مواجه هستند، یک پلتفرم یا محصول فیزیکی تنها با تکیه بر وضوح و اطمینان در ارایه پیام می‌تواند متمایز شود. تایپوگرافی مینی‌مالیستی نظیر Neue Montreal با تناسبات بی‌نظیر هندسی، بهترین مظهر این سادگی قدرتمند است.',
    content: [
      'هویت بصری یک برند دیجیتال، فراتر از لوگو یا رنگ سازمانی است؛ این زبان بصری به طور مستقیم روی درک مخاطب از ارزش و کیفیت محصول تأثیرگذار است. برای استارتاپ‌های نوین، انتخاب فونت یک تصميم صرفاً زیبایی‌شناختی نیست، بلکه تصمیمی استراتژیک در جهت جلب اعتماد سریع کاربران است.',
      'Neue Montreal به عنوان یک شاهکار تایپوگرافی نئوگروتسک، با منحنی‌های دقیق، وزن‌های هماهنگ و فواصل حساب‌شده، تصویری معاصر از ثبات را تداعی می‌کند. این قلم به دلیل برخورداری از زاویه‌های تمیز و خوانایی بسیار بالا در اندازه‌های گوناگون، به انتخاب اول برندهای جهانی تبدیل شده است.'
    ],
    imagePrompt: 'Visual representation of dynamic typography alignment and geometry with high-contrast text',
    colorAccent: '#E43D12'
  },
  {
    id: 'art-merchandise',
    title: 'روانشناسی هدایای تبلیغاتی لوکس در عصر استارتاپ‌های دیجیتال',
    subtitle: 'چرا برندهای پیشرو به جای محصولات فله‌ای و ارزان، به سوی اکسسوری‌های دست‌ساز و سفارشی روی آورده‌اند؟',
    category: 'استراتژی برند و وفاداری',
    readTime: 'خواندن در ۸ دقیقه',
    date: 'خرداد ۱۴۰۶',
    summary: 'وفاداری مشتری با ارسال خودکار ایمیل به دست نمی‌آید، بلکه با ایجاد لحظات فیزیکی غیرمنتظره و باکیفیت ساخته می‌شود. در این مقاله به بررسی تأثیر روانشناختی مرچندایز پریمیوم بر تصویر ذهنی مشتریان می‌پردازیم.',
    content: [
      'بسیاری از کسب‌وکارها هدایای تبلیغاتی را یک هزینه جانبی برای رویدادها می‌دانند، به همین دلیل به خرید اقلام ارزان‌قیمت فله‌ای متوسل می‌شوند. اما واقعیت این است که یک خودکار پلاستیکی بی‌کیفیت یا تیشرتی با دوخت نامناسب، ناخودآگاه پیامی از جنس «کم‌ارزشی» و «عدم دقت به جزییات» را در ذهن مخاطب از برند شما حک می‌کند.',
      'در نقطه مقابل، استارتاپ‌های تراز اول جهان دریافته‌اند که مرچندایز (هدایای سفارشی) تمدید فیزیکی تجربه کاربری دیجیتال آن‌هاست. وقتی یک توسعه‌دهنده یا مشتری وفادار، هودی سنگین دورس با بندهای طلایی یا تقویمی با پایه مرمر سنگین صیقل‌خورده دریافت می‌کند، کیفیت فیزیکی آن محصول مستقیماً به کیفیت سرویس نرم‌افزاری شما تعمیم داده می‌شود.',
      'قانون تقابل (Reciprocity) در روانشناسی بیان می‌کند که انسان‌ها به طور طبیعی تمایل دارند مهربانی و ارزش ارایه‌شده را جبران کنند. هدیه دادن یک شاهکار فیزیکی اختصاصی، حس ارزشمندی عمیقی در مشتری یا کارمند ایجاد می‌کند که منجر به وفاداری طولانی‌مدت، به اشتراک‌گذاری ارگانیک در شبکه‌های اجتماعی و افزایش اعتبار عمومی برند می‌گردد.',
      'در استودیو رایز، ما به برندها کمک می‌کنیم تا این پل ارتباطی فیزیکی را با بالاترین استانداردهای دیزاین بنا کنند. تلفیق متریال طبیعی مانند چرم دباغی گیاهی، کتان سنگین ارگانیک و سنگ‌های تراش‌خورده با فناوری چاپ مدرن ما، این اطمینان را به شما می‌دهد که هدیه سازمان شما همواره جایگاهی ویژه روی میز کار مخاطبانتان خواهد داشت.'
    ],
    imagePrompt: 'Elegantly packaged premium gifts and accessories with golden foil branding',
    colorAccent: '#EFB11D'
  },
  {
    id: 'art-color-palette',
    title: 'تطبیق رنگ‌های جسورانه با هویت استارتاپی',
    subtitle: 'چگونه پالت رنگی گرم و طبیعی، پیام‌آور تخصص، قدرت و شفافیت است.',
    category: 'طراحی هویت و رنگ‌شناسی',
    readTime: 'خواندن در ۶ دقیقه',
    date: 'اردیبهشت ۱۴۰۶',
    summary: 'بررسی پالت رنگی خاص رایز: ترکیب نارنجی زنده (#E43D12) با رگه‌های صورتی تمشکی (#D6536D)، کرم کتان لوکس (#EBE9E1) و طلایی فویل سفارشی برای ایجاد یک اتمسفر مینی‌مال اما بسیار مجلل.',
    content: [
      'رنگ‌ها پیش از آنکه ذهن خودآگاه ما کلمات را پردازش کند، احساسات را تحریک می‌کنند. پالت رنگی انتخاب شده برای برند‌های مدرن فیزیکی و دیجیتال باید بتواند هم‌زمان حس گرما، تخصص مهندسی و پویایی خلاقانه را ساطع کند.',
      'رنگ نارنجی پرانرژی (#E43D12) نمادی از اشتیاق، خلاقیت بی‌پایان و روحیه جسور کارآفرینی است. این رنگ به عنوان نقطه کانونی (Accent)، توجه مخاطب انباشته را جلب کرده و حس حرکت به سمت جلو را تقویت می‌کند. با این حال، استفاده بی‌رویه از رنگ‌های تند ممکن است خسته‌کننده باشد؛ به همین دلیل، حضور رنگ مکمل صورتی تمشکی (#D6536D) تعادلی بی‌نظیر ایجاد می‌کند.',
      'صورتی تمشکی و رز عمیق حس اصالت، ثبات و بلوغ فکری را به برند اضافه می‌کند. این رنگ اتمسفر مدرنیته مینی‌مال را از حالت صنعتیِ سرد خارج کرده و به آن روحی گرم و دعوت‌کننده می‌بخشد که برای مخاطب امروزی بسیار جذاب است.',
      'ترکیب این دو رنگ با پس‌زمینه‌های کتان طبیعی و عاجی ملایم (#EBE9E1)، تضاد نوری فوق‌العاده‌ای ایجاد می‌کند که سبب می‌شود جزییات محصول و تایپوگرافی با نهایت شفافیت و خوانایی بدرخشند. این همان پالت رنگی است که اعتمادبه‌نفس و تخصص عالی یک مجموعه متعهد به کیفیت را فریاد می‌زند.'
    ],
    imagePrompt: 'Minimalist brand color swatch layout showcasing vibrant red-orange and deep rose tones',
    colorAccent: '#D6536D'
  },
  {
    id: 'art-sustainability',
    title: 'توسعه پایدار: چرا مواد اولیه ارگانیک آینده صنایع دستی سفارشی است؟',
    subtitle: 'گذری بر مزایای پنبه ۱۰۰٪ ارگانیک و دباغی گیاهی در کاهش آسیب‌های زیست‌محیطی.',
    category: 'طبیعت و پایداری',
    readTime: 'خواندن در ۷ دقیقه',
    date: 'فروردین ۱۴۰۶',
    summary: 'مشتریان نسل جدید تنها محصول خوب نمی‌خواهند، آن‌ها خواهان دانستن ریشه‌های محصول هستند. استفاده از کتان طبیعی سنگین و پنبه ارگانیک در رایز، گامی به سوی مد پایدار و حفظ سیاره ماست.',
    content: [
      'امروزه مفهوم لوکس بودن دستخوش تغییری شگرف شده است. لوکس بودن دیگر صرفاً به قیمت یا زرق‌وبرق ظاهری نیست، بلکه به «مسئولیت‌پذیری» در قبال فرآیند تولید و منشأ مواد اولیه بازمی‌گردد. خریداران مدرن به شدت به شفافیت زنجیره تأمین اهمیت می‌دهند.',
      'پنبه سنتی یکی از مخرب‌ترین محصولات کشاورزی از نظر مصرف سموم و آب است. در مقابل، پنبه ارگانیک با روش‌های طبیعی کشت می‌شود که خاک را تقویت کرده و سلامت کشاورزان را حفظ می‌کند. بافت این نوع پنبه به دلیل عدم تماس با مواد شیمیایی خشن، بسیار نرم‌تر، با دوام‌تر و کاملاً سازگار با پوست‌های حساس است.',
      'در کارگاه‌های تولیدی رایز، کتان‌های مومی و پنبه‌های سنگین سوپرکامپکت بر پایه اصول پایداری گزینش می‌شوند. ما بر این باوریم که یک محصول تبلیغاتی یا لباس شرکتی نباید پس از چند بار استفاده راهی زباله‌دان‌ها شود. طول عمر بالای محصولات ما، خود بزرگترین ادای احترام به محیط‌زیست و منابع محدود آن است.',
      'ما با ادغام مواد تجدیدپذیر مانند پایه‌های سنگی طبیعی مرمر، کاغذهای سوئدی بدون اسید بازیافتی و منسوجات کتان طبیعی، بستری را فراهم کرده‌ایم تا کسب‌وکارهای ایرانی بتوانند با افتخار و بدون دغدغه اخلاقی، هویت برند خود را در قالب زیباترین محصولات فیزیکی متبلور کنند.'
    ],
    imagePrompt: 'Raw cotton plants and heavy organic canvas fabric textures close-up',
    colorAccent: '#FFA2B6'
  }
];

export default function ArticlesSection() {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [filter, setFilter] = useState<string>('همه');
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  const categories = ['همه', 'هویت بصری و دیزاین', 'استراتژی برند و وفاداری', 'طراحی هویت و رنگ‌شناسی', 'طبیعت و پایداری'];

  const filteredArticles = filter === 'همه' 
    ? ARTICLES 
    : ARTICLES.filter(art => art.category === filter);

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSave = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSaved(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-6" dir="rtl">
      {/* Editorial Header */}
      <div className="relative z-10 text-center space-y-4 mb-14">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-luxury-maroon/10 border border-luxury-maroon/20 text-xs text-luxury-maroon font-bold font-mono tracking-widest uppercase">
          <BookOpen className="w-3.5 h-3.5 text-luxury-maroon" />
          <span>مجله اندیشه و خلاقیت رایز</span>
        </div>
        
        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
          دانستنی‌های هویت بصری، دیزاین و برندینگ
        </h1>
        
        <p className="text-sm text-zinc-400 max-w-2xl mx-auto leading-relaxed font-light">
          طراحی خلاق، هویت متمایز و نگرش عمیق به متریال؛ <span className="text-[#FF6D29] font-medium">مخصوص استارتاپ‌ها و محصولات دیجیتال</span>. تایپوگرافی و ساختاری که پیام برند شما را با شفافیت و اعتمادبه‌نفس عالی مخابره می‌کند.
        </p>
      </div>

      {/* Category Navigation Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-12 border-b border-luxury-border pb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 text-xs rounded-full border transition-all duration-300 cursor-pointer ${
              filter === cat 
                ? 'bg-luxury-maroon text-white border-luxury-maroon font-bold' 
                : 'bg-[#1E191E]/50 text-zinc-400 border-luxury-border hover:text-white hover:border-zinc-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredArticles.map((art) => {
          const isLiked = likes[art.id];
          const isSaved = saved[art.id];

          return (
            <motion.div
              layoutId={`art-container-${art.id}`}
              key={art.id}
              onClick={() => setSelectedArticle(art)}
              className="group bg-luxury-gray/30 border border-luxury-border p-6 md:p-8 rounded-2xl flex flex-col justify-between hover:border-luxury-maroon/30 transition-all duration-300 relative overflow-hidden cursor-pointer"
            >
              {/* Soft top-left ambient color glow matching the article accent */}
              <div 
                className="absolute top-[-10%] left-[-10%] w-32 h-32 rounded-full blur-[45px] pointer-events-none opacity-20 transition-opacity group-hover:opacity-35"
                style={{ backgroundColor: art.colorAccent }}
              />

              <div className="space-y-4">
                {/* Meta Row */}
                <div className="flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                  <div className="flex items-center gap-1">
                    <span className="text-luxury-maroon font-semibold">{art.category}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {art.readTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {art.date}
                    </span>
                  </div>
                </div>

                {/* Title & Sub */}
                <div className="space-y-2 text-right">
                  <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-luxury-maroon transition-colors line-clamp-2">
                    {art.title}
                  </h3>
                  <p className="text-xs text-zinc-400 font-light line-clamp-2 leading-relaxed">
                    {art.subtitle}
                  </p>
                </div>

                {/* Summary / abstract */}
                <div className="text-right p-4 bg-[#1E191E]/60 rounded-xl border border-luxury-border/30">
                  <p className="text-xs text-zinc-300 leading-relaxed font-light line-clamp-3">
                    {art.summary}
                  </p>
                </div>
              </div>

              {/* Action row at bottom */}
              <div className="mt-6 pt-4 border-t border-luxury-border flex items-center justify-between z-10">
                <span className="text-xs text-luxury-maroon font-bold flex items-center gap-1.5 group-hover:translate-x-[-4px] transition-transform">
                  ادامه مطلب و مطالعه مقاله
                  <ChevronLeft className="w-4 h-4" />
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => toggleLike(art.id, e)}
                    className={`p-2 rounded-lg border border-luxury-border transition-colors hover:text-red-500 hover:bg-red-500/5 ${isLiked ? 'text-red-500 bg-red-500/5' : 'text-zinc-500'}`}
                    title="علاقه‌مندی"
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500' : ''}`} />
                  </button>
                  <button
                    onClick={(e) => toggleSave(art.id, e)}
                    className={`p-2 rounded-lg border border-luxury-border transition-colors hover:text-luxury-maroon hover:bg-luxury-maroon/5 ${isSaved ? 'text-luxury-maroon bg-luxury-maroon/5' : 'text-zinc-500'}`}
                    title="نشان کردن"
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-luxury-maroon' : ''}`} />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* FULL ARTICLE OVERLAY READ-DRAWER */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedArticle(null)}
              className="fixed inset-0 bg-[#161316]/90 backdrop-blur-md"
            />

            {/* Content Body Card */}
            <motion.div
              layoutId={`art-container-${selectedArticle.id}`}
              transition={{ type: 'spring', duration: 0.5, bounce: 0.1 }}
              className="relative w-full max-w-3xl bg-luxury-gray border border-luxury-border rounded-2xl shadow-2xl p-6 md:p-10 z-10 overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Dynamic ambient background glow */}
              <div 
                className="absolute top-0 right-1/4 w-[500px] h-48 rounded-full blur-[90px] pointer-events-none opacity-20"
                style={{ backgroundColor: selectedArticle.colorAccent }}
              />

              {/* Floating Close button */}
              <button
                onClick={() => setSelectedArticle(null)}
                className="absolute top-4 left-4 p-2.5 rounded-full bg-luxury-gray-light/95 border border-luxury-border text-zinc-500 hover:text-luxury-maroon hover:bg-luxury-maroon/10 transition-all z-20"
                title="بازگشت"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Scrollable text container */}
              <div className="overflow-y-auto pr-1 pl-1 space-y-6 flex-1 py-4 text-right">
                
                {/* Meta details */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 font-mono mt-4">
                  <span className="text-luxury-maroon font-bold bg-luxury-maroon/10 px-3 py-1 rounded-full">
                    {selectedArticle.category}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-zinc-500" />
                    {selectedArticle.readTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-zinc-500" />
                    {selectedArticle.date}
                  </span>
                </div>

                {/* Main Titles */}
                <div className="space-y-3">
                  <h2 className="text-2xl md:text-4xl font-black text-white leading-tight">
                    {selectedArticle.title}
                  </h2>
                  <p className="text-sm text-zinc-400 leading-relaxed font-light">
                    {selectedArticle.subtitle}
                  </p>
                </div>

                <hr className="border-luxury-border" />

                {/* Visual Representation Mood Placeholder */}
                <div className="bg-luxury-gray-light border border-luxury-border rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-right relative overflow-hidden">
                  <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(var(--color-luxury-maroon)_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>
                  <div className="z-10 space-y-1 max-w-md">
                    <span className="text-[10px] text-luxury-maroon font-mono uppercase tracking-widest font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-luxury-maroon" /> Concept theme
                    </span>
                    <h4 className="text-xs font-bold text-zinc-300">مفهوم دیزاین و سناریوی هنری:</h4>
                    <p className="text-[11px] text-zinc-500 font-light italic leading-relaxed">
                      "{selectedArticle.imagePrompt}"
                    </p>
                  </div>
                  <div className="shrink-0 z-10 px-4 py-2 rounded-lg bg-luxury-gray border border-luxury-border/50 text-[10px] text-zinc-400 flex items-center gap-1 font-mono">
                    <Check className="w-3.5 h-3.5 text-luxury-maroon" /> Verified editorial piece
                  </div>
                </div>

                {/* Long detailed content paragraphs */}
                <div className="space-y-5 text-sm text-zinc-700 font-light leading-loose">
                  {selectedArticle.content.map((paragraph, index) => (
                    <p key={index} className="text-justify">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Startup visual identity highlight footer box */}
                <div className="p-5 bg-gradient-to-l from-luxury-maroon/5 to-transparent border-r-2 border-luxury-maroon rounded-l-xl my-8">
                  <p className="text-xs text-zinc-600 leading-relaxed font-light italic">
                    «این مقاله توسط بخش تحقیق و توسعه برند "رایز" تهیه شده است. ما با ترکیب دانش آکادمیک هنر، استانداردهای روز دیزاین مینی‌مال و بهترین متریال فیزیکی، تلاش می‌کنیم تا ارزش واقعی کسب‌وکار شما را تجلی دهیم.»
                  </p>
                </div>

              </div>

              {/* Overlay Footer buttons */}
              <div className="pt-4 mt-6 border-t border-luxury-border flex justify-end gap-3 shrink-0">
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="px-6 py-3 bg-luxury-maroon hover:bg-luxury-maroon-light text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-luxury-maroon/25 cursor-pointer"
                >
                  فهمیدم، بستن مقاله
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
