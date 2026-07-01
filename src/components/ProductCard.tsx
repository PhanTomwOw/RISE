import React, { useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useMotionTemplate } from 'motion/react';
import { Product } from '../types';
import { productSVGs } from '../utils/productSVGs';
import { Heart, Sparkles, Info, X, Check, Shirt, Activity } from 'lucide-react';

interface ProductCardProps {
  key?: React.Key;
  product: Product;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  onCustomize: (id: string) => void;
}

export default function ProductCard({
  product,
  wishlist,
  toggleWishlist,
  onCustomize,
}: ProductCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // States & Motion Values for the premium product fabric zoom effect
  const [isZooming, setIsZooming] = useState(false);
  const zoomX = useMotionValue(50);
  const zoomY = useMotionValue(50);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  function handleZoomMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    zoomX.set(x);
    zoomY.set(y);
  }

  const svgTemplate = productSVGs[product.baseImage as keyof typeof productSVGs] || productSVGs['t-shirt'];
  const productMockMarkup = svgTemplate.draw(product.colors[0].hex);
  const isWishlisted = wishlist.includes(product.id);

  return (
    <>
      <div
        onMouseMove={handleMouseMove}
        className="group bg-luxury-gray/30 border border-luxury-border p-6 rounded-xl flex flex-col hover:border-luxury-maroon/20 transition-all duration-300 relative overflow-hidden"
      >
        {/* Background Radial Glow */}
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl z-0"
          style={{
            background: useMotionTemplate`radial-gradient(180px circle at ${mouseX}px ${mouseY}px, rgba(228, 61, 18, 0.12), transparent 85%)`,
          }}
        />

        {/* Border Radial Glow using composite mask */}
        <motion.div
          className="pointer-events-none absolute -inset-[1px] rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
          style={{
            padding: '1px',
            background: useMotionTemplate`radial-gradient(160px circle at ${mouseX}px ${mouseY}px, rgba(228, 61, 18, 0.45), transparent 80%)`,
            WebkitMaskImage: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
          }}
        />

        {/* Wishlist Heart Button - High z-index to stay clickable */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-4 left-4 z-20 p-2.5 rounded-full bg-white/95 border shadow-sm transition-all duration-300 cursor-pointer ${
            isWishlisted 
              ? 'border-red-500/30 text-red-500 shadow-red-500/10 shadow-lg' 
              : 'border-luxury-border text-zinc-400 hover:text-red-500 hover:scale-110'
          } active:scale-95`}
          title={isWishlisted ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
        >
          <motion.div
            animate={isWishlisted ? { scale: [1, 1.4, 1] } : { scale: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <Heart
              className={`w-4 h-4 transition-colors duration-200 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-zinc-400'}`}
            />
          </motion.div>
        </button>

        {/* Visual indicator for items added to wishlist */}
        <AnimatePresence>
          {isWishlisted && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="absolute top-16 left-4 z-20 bg-red-500/10 border border-red-500/25 text-red-500 text-[9px] px-2.5 py-1 rounded-md font-sans font-medium tracking-wide pointer-events-none flex items-center gap-1 shadow-sm backdrop-blur-sm"
            >
              <span className="w-1 h-1 rounded-full bg-red-500 animate-pulse" />
              <span>محبوب شما</span>
            </motion.div>
          )}
        </AnimatePresence>

        {product.isPremium && (
          <span className="absolute top-4 right-4 bg-luxury-maroon text-white text-[9px] tracking-widest px-2.5 py-1 rounded font-bold uppercase z-10 font-mono">
            PREMIUM
          </span>
        )}

        {/* Visual Mockup Base */}
        <div 
          onClick={() => setShowDetails(true)}
          onMouseEnter={() => setIsZooming(true)}
          onMouseLeave={() => setIsZooming(false)}
          onMouseMove={handleZoomMouseMove}
          className="aspect-square bg-luxury-gray/60 border border-luxury-border/50 rounded-lg p-6 mb-6 flex items-center justify-center relative overflow-hidden group-hover:bg-luxury-gray-light/60 transition-colors z-10 cursor-pointer"
        >
          {/* Subtle grid base pattern */}
          <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(var(--color-luxury-maroon)_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>
          
          {/* Framer motion zooming image container */}
          <motion.div 
            className="w-48 h-48 flex items-center justify-center"
            style={{
              transformOrigin: useMotionTemplate`${zoomX}% ${zoomY}%`,
            }}
            animate={{
              scale: isZooming ? 2.5 : 1,
            }}
            transition={{
              type: 'spring',
              stiffness: 120,
              damping: 22,
              mass: 0.5
            }}
            dangerouslySetInnerHTML={{ __html: productMockMarkup }} 
          />

          {/* Luxury fabric textile weave overlay (fades in as they zoom to inspect the luxurious fibers) */}
          <motion.div
            className="absolute inset-0 pointer-events-none z-25 mix-blend-overlay"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='8' height='8' viewBox='0 0 8 8' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 4h8M4 0v8' stroke='rgba(255,255,255,0.12)' stroke-width='0.4' fill='none'/%3E%3Cpath d='M-1 1 L1 -1 M0 8 L8 0 M7 9 L9 7' stroke='rgba(255,255,255,0.15)' stroke-width='0.4' fill='none'/%3E%3C/svg%3E")`,
              backgroundSize: '8px 8px',
            }}
            animate={{
              opacity: isZooming ? 0.35 : 0,
            }}
            transition={{ duration: 0.3 }}
          />

          {/* Luxury gold micro-particle sparkles overlay on zoom */}
          <motion.div
            className="absolute inset-0 pointer-events-none z-25"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='3' cy='3' r='0.4' fill='%23D4AF37' opacity='0.4'/%3E%3Ccircle cx='15' cy='18' r='0.5' fill='%23D4AF37' opacity='0.3'/%3E%3C/svg%3E")`,
              backgroundSize: '24px 24px',
            }}
            animate={{
              opacity: isZooming ? 0.4 : 0,
            }}
            transition={{ duration: 0.3 }}
          />

          {/* Quick info indicator overlay */}
          <div className="absolute bottom-3 left-3 bg-[#1E191E]/80 border border-luxury-border px-2.5 py-1 rounded-full flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
            <Info className="w-3 h-3 text-luxury-maroon" />
            <span className="text-[10px] text-zinc-300 font-sans">مشاهده جزئیات</span>
          </div>

          {/* Dynamic zoom texture indicator */}
          <div className="absolute bottom-3 right-3 bg-luxury-maroon/90 border border-luxury-maroon/20 px-2.5 py-1 rounded-full flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 shadow shadow-luxury-maroon/20">
            <Sparkles className="w-3 h-3 text-white animate-pulse" />
            <span className="text-[9px] text-white font-sans">بزرگ‌نمایی بافت پارچه (حرکت ماوس)</span>
          </div>
        </div>

        {/* Product details */}
        <div 
          onClick={() => setShowDetails(true)}
          className="space-y-2 text-right mb-6 z-10 cursor-pointer flex-1 group"
        >
          <span className="text-[10px] uppercase font-mono text-luxury-maroon tracking-widest block">{product.categoryFa}</span>
          <h3 className="text-lg font-bold text-zinc-900 group-hover:text-luxury-maroon transition-colors flex items-center justify-between">
            <span>{product.name}</span>
            <Info className="w-4 h-4 text-zinc-500 group-hover:text-luxury-maroon transition-colors shrink-0 mr-2 opacity-40 group-hover:opacity-100" />
          </h3>
          <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed font-light">{product.description}</p>
        </div>

        {/* Footer Actions */}
        <div className="mt-auto pt-4 border-t border-luxury-border flex justify-between items-center z-10">
          <div className="text-right">
            <span className="text-xs text-zinc-500 block mb-0.5">قیمت پایه:</span>
            <span className="text-md font-bold text-zinc-900 font-mono">{product.price.toLocaleString('fa-IR')} <span className="text-[10px] text-zinc-500 font-sans font-normal">تومان</span></span>
          </div>

          <button
            id={`customize-btn-${product.id}`}
            onClick={() => onCustomize(product.id)}
            className="bg-luxury-maroon text-white hover:bg-luxury-maroon-light font-semibold px-4 py-2.5 text-xs transition-colors shadow-lg shadow-luxury-maroon/20 flex items-center gap-1 rounded"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
            شخصی‌سازی و چاپ
          </button>
        </div>
      </div>

      {/* DETAILED SPECIFICATIONS MODAL */}
      <AnimatePresence>
        {showDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" dir="rtl">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDetails(false)}
              className="fixed inset-0 bg-[#1E1416]/40 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.5, bounce: 0.15 }}
              className="relative w-full max-w-2xl bg-white border border-luxury-border rounded-2xl shadow-2xl p-6 md:p-8 z-10 overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Top ambient orange glow */}
              <div className="absolute top-0 right-1/4 w-96 h-32 bg-luxury-maroon/10 rounded-full blur-[60px] pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={() => setShowDetails(false)}
                className="absolute top-4 left-4 p-2 rounded-full bg-luxury-gray-light/95 border border-luxury-border text-zinc-500 hover:text-luxury-maroon hover:bg-luxury-maroon/10 transition-colors z-20"
                title="بستن"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Scrollable Content Container */}
              <div className="overflow-y-auto pr-1 pl-1 space-y-6 flex-1 py-2">
                
                {/* Header */}
                <div className="text-right space-y-2 mt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-mono text-luxury-maroon bg-luxury-maroon/10 px-2.5 py-1 rounded font-bold tracking-widest">
                      {product.categoryFa}
                    </span>
                    {product.isPremium && (
                      <span className="text-[10px] uppercase font-mono text-luxury-gold-dark bg-luxury-gold-light/20 px-2.5 py-1 rounded font-bold tracking-widest border border-luxury-gold-light/30">
                        مجموعه سلطنتی رایز
                      </span>
                    )}
                  </div>
                  <h2 className="text-2xl font-black text-zinc-900">{product.name}</h2>
                  <p className="text-xs text-zinc-500 font-mono tracking-wider uppercase">{product.nameEn}</p>
                </div>

                {/* Main grid splitter: Mockup and summary descriptions */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-5 bg-luxury-gray-light border border-luxury-border/50 rounded-xl p-4 flex items-center justify-center relative overflow-hidden aspect-square">
                    <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(var(--color-luxury-maroon)_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
                    <div className="w-36 h-36" dangerouslySetInnerHTML={{ __html: productMockMarkup }} />
                  </div>

                  <div className="md:col-span-7 space-y-4 text-right">
                    <div className="p-4 bg-luxury-gray-light rounded-xl border border-luxury-border">
                      <p className="text-xs text-zinc-500 block mb-1 font-sans">قیمت پایه محصول:</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-luxury-maroon font-mono">{product.price.toLocaleString('fa-IR')}</span>
                        <span className="text-xs text-zinc-600">تومان</span>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1">بدون هزینه جانبی، شامل مالیات و بسته‌بندی نفیس رایز.</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-xs text-luxury-maroon font-semibold block">درباره محصول:</span>
                      <p className="text-xs text-zinc-700 leading-relaxed font-light">{product.description}</p>
                    </div>
                  </div>
                </div>

                {/* Detailed Description block (Detailed Text) */}
                {product.detailedDescription && (
                  <div className="p-5 bg-luxury-gray-light border border-luxury-border rounded-xl text-right space-y-2 relative">
                    <div className="flex items-center gap-2 mb-1">
                      <Shirt className="w-4 h-4 text-luxury-maroon" />
                      <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">مهندسی طراحی و جزییات ساخت</h4>
                    </div>
                    <p className="text-xs text-zinc-700 leading-relaxed font-light">
                      {product.detailedDescription}
                    </p>
                  </div>
                )}

                {/* Materials & Sourcing */}
                {product.materials && (
                  <div className="text-right space-y-1.5">
                    <h4 className="text-xs font-bold text-zinc-900 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-luxury-maroon"></span>
                      متریال و مواد اولیه:
                    </h4>
                    <p className="text-xs text-zinc-700 bg-luxury-gray-light px-4 py-2.5 rounded-lg border border-luxury-border font-light">
                      {product.materials}
                    </p>
                  </div>
                )}

                {/* Specifications List */}
                {product.specs && product.specs.length > 0 && (
                  <div className="text-right space-y-2">
                    <h4 className="text-xs font-bold text-zinc-900 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-luxury-maroon" />
                      مشخصات فنی و استانداردهای کیفی:
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {product.specs.map((spec, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-zinc-700 bg-luxury-gray-light border border-luxury-border p-2.5 rounded-lg">
                          <Check className="w-4 h-4 text-luxury-maroon shrink-0 mt-0.5" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Variants Preview inside Modal */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="text-right p-3.5 bg-luxury-gray-light rounded-xl border border-luxury-border">
                    <span className="text-[10px] text-zinc-500 font-mono block mb-1.5">رنگ‌های اصلی محصول</span>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((c, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 bg-white px-2 py-1 rounded border border-luxury-border">
                          <span className="w-2.5 h-2.5 rounded-full border border-zinc-200" style={{ backgroundColor: c.hex }} />
                          <span className="text-[10px] text-zinc-800">{c.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="text-right p-3.5 bg-luxury-gray-light rounded-xl border border-luxury-border">
                    <span className="text-[10px] text-zinc-500 font-mono block mb-1.5">قواره‌ها و سایزهای موجود</span>
                    <div className="flex flex-wrap gap-1.5">
                      {product.sizes.map((s, idx) => (
                        <span key={idx} className="bg-white px-2.5 py-1 rounded text-[10px] text-zinc-800 border border-luxury-border font-mono">
                          {s.size}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* Sticky Action Footer */}
              <div className="pt-4 mt-4 border-t border-luxury-border flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    setShowDetails(false);
                    onCustomize(product.id);
                  }}
                  className="flex-1 bg-luxury-maroon hover:bg-luxury-maroon-light text-white font-bold py-3 text-xs rounded-xl transition-all shadow-lg shadow-luxury-maroon/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-white animate-pulse" />
                  ورود به استودیو و شروع چاپ اختصاصی
                </button>
                <button
                  onClick={() => setShowDetails(false)}
                  className="px-6 py-3 border border-luxury-border text-zinc-600 hover:text-zinc-900 hover:bg-luxury-gray-light text-xs rounded-xl transition-colors cursor-pointer"
                >
                  بستن پنجره
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
