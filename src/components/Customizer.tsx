import React, { useState, useRef, useEffect } from 'react';
import { Product, CustomizedDesign, ColorVariant, SizeVariant } from '../types';
import { productSVGs } from '../utils/productSVGs';
import { Upload, RotateCw, Move, Type, Plus, Minus, Check, ShoppingBag, Eye, HelpCircle } from 'lucide-react';
import { applyThemeFromProductColor, restoreDefaultTheme } from '../utils/themeHelper';

interface CustomizerProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number, color: ColorVariant, size: string, customDesign: CustomizedDesign) => void;
  onNavigateToCart: () => void;
}

export default function Customizer({ product, onAddToCart, onNavigateToCart }: CustomizerProps) {
  const [selectedColor, setSelectedColor] = useState<ColorVariant>(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0].size);
  const [quantity, setQuantity] = useState<number>(1);
  
  // Design Elements State
  const [logoImage, setLogoImage] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string>('');
  
  // Interactive Manipulation State (Percent of printable area)
  // Printable Area is relative to the product container
  const [logoX, setLogoX] = useState<number>(50); // center (0-100)
  const [logoY, setLogoY] = useState<number>(45); // middle-ish (0-100)
  const [logoScale, setLogoScale] = useState<number>(1.0);
  const [logoRotation, setLogoRotation] = useState<number>(0);
  
  // Custom Text State
  const [customText, setCustomText] = useState<string>('');
  const [textColor, setTextColor] = useState<string>('#064E3B'); // Default emerald green
  const [textX, setTextX] = useState<number>(50); // center (0-100)
  const [textY, setTextY] = useState<number>(75); // bottom of printable area (0-100)
  const [textScale, setTextScale] = useState<number>(1.0);
  const [textRotation, setTextRotation] = useState<number>(0);
  const [activeElement, setActiveElement] = useState<'logo' | 'text' | null>(null);

  // Drag and Drop Ref & Drag offset
  const containerRef = useRef<HTMLDivElement>(null);
  const printableZoneRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef<boolean>(false);
  const dragStart = useRef<{ x: number; y: number; initialX: number; initialY: number }>({ x: 0, y: 0, initialX: 0, initialY: 0 });

  // Size auto-proportional scaling logic
  const prevSizeRef = useRef<string>(selectedSize);
  useEffect(() => {
    const prevSize = prevSizeRef.current;
    if (prevSize !== selectedSize) {
      const prevRatio = product.sizes.find(s => s.size === prevSize)?.ratio || 1.0;
      const currentRatio = product.sizes.find(s => s.size === selectedSize)?.ratio || 1.0;
      const factor = currentRatio / prevRatio;
      
      // Auto adjust scales proportionally
      setLogoScale(prev => Math.min(Math.max(prev * factor, 0.4), 2.5));
      setTextScale(prev => Math.min(Math.max(prev * factor, 0.4), 2.5));
      prevSizeRef.current = selectedSize;
    }
  }, [selectedSize, product.sizes]);

  // Dynamic theme synchronization based on selected product color
  useEffect(() => {
    applyThemeFromProductColor(selectedColor.hex);
    return () => {
      restoreDefaultTheme();
    };
  }, [selectedColor]);

  // File Upload Handlers
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setLogoImage(event.target.result as string);
          setLogoName(file.name);
          setActiveElement('logo');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileUpload = () => {
    const input = document.getElementById('logo-file-input') as HTMLInputElement;
    if (input) input.click();
  };

  // Drag manipulation handlers
  const handleMouseDown = (e: React.MouseEvent, type: 'logo' | 'text') => {
    e.preventDefault();
    setActiveElement(type);
    isDragging.current = true;
    
    const clientX = e.clientX;
    const clientY = e.clientY;
    
    const currentX = type === 'logo' ? logoX : textX;
    const currentY = type === 'logo' ? logoY : textY;
    
    dragStart.current = {
      x: clientX,
      y: clientY,
      initialX: currentX,
      initialY: currentY
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !activeElement || !printableZoneRef.current) return;
    
    const rect = printableZoneRef.current.getBoundingClientRect();
    const deltaX = e.clientX - dragStart.current.x;
    const deltaY = e.clientY - dragStart.current.y;
    
    // Convert px movement to percentage of the printable area bounding box
    const percentDeltaX = (deltaX / rect.width) * 100;
    const percentDeltaY = (deltaY / rect.height) * 100;
    
    let newX = dragStart.current.initialX + percentDeltaX;
    let newY = dragStart.current.initialY + percentDeltaY;
    
    // Constrain to printable zone margins to look elegant
    newX = Math.min(Math.max(newX, 5), 95);
    newY = Math.min(Math.max(newY, 5), 95);
    
    if (activeElement === 'logo') {
      setLogoX(newX);
      setLogoY(newY);
    } else {
      setTextX(newX);
      setTextY(newY);
    }
  };

  const handleMouseUpOrLeave = () => {
    isDragging.current = false;
  };

  // Keyboard controls for micro-adjustments
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeElement || isDragging.current) return;
      // If typing in the text input, don't trigger movement shortcuts
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;

      const step = 2; // percent step
      if (activeElement === 'logo') {
        if (e.key === 'ArrowUp') setLogoY(y => Math.max(y - step, 0));
        if (e.key === 'ArrowDown') setLogoY(y => Math.min(y + step, 100));
        if (e.key === 'ArrowLeft') setLogoX(x => Math.max(x - step, 0));
        if (e.key === 'ArrowRight') setLogoX(x => Math.min(x + step, 100));
      } else {
        if (e.key === 'ArrowUp') setTextY(y => Math.max(y - step, 0));
        if (e.key === 'ArrowDown') setTextY(y => Math.min(y + step, 100));
        if (e.key === 'ArrowLeft') setTextX(x => Math.max(x - step, 0));
        if (e.key === 'ArrowRight') setTextX(x => Math.min(x + step, 100));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeElement, logoX, logoY, textX, textY]);

  // Handle addition to shopping cart
  const handleAddToCartClick = () => {
    // Generate simulated composite thumbnail to show custom prints
    // We will pass the full custom state
    const elements = [];
    if (logoImage) {
      elements.push({
        id: 'logo-' + Date.now(),
        type: 'image' as const,
        content: logoImage,
        x: logoX,
        y: logoY,
        scale: logoScale,
        rotation: logoRotation
      });
    }
    if (customText) {
      elements.push({
        id: 'text-' + Date.now(),
        type: 'text' as const,
        content: customText,
        x: textX,
        y: textY,
        scale: textScale,
        rotation: textRotation,
        color: textColor,
        fontSize: Math.round(16 * textScale)
      });
    }

    const customDesign: CustomizedDesign = {
      baseProductId: product.id,
      color: selectedColor,
      size: selectedSize,
      elements,
      previewUrl: '' // will be drawn dynamically in Cart or list
    };

    onAddToCart(product, quantity, selectedColor, selectedSize, customDesign);
  };

  // Get active printableArea configurations from product template
  const activeArea = product.printableArea;

  // Render base mock drawing
  const svgTemplate = productSVGs[product.baseImage as keyof typeof productSVGs] || productSVGs['t-shirt'];
  const renderedSvg = svgTemplate.draw(selectedColor.hex);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8 py-8" dir="rtl">
      {/* Back link */}
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-sm tracking-[0.2em] text-luxury-gold font-light">
          RISE LUXURY CUSTOMIZER — استودیو طراحی سفارشی رایز
        </h1>
        <button 
          onClick={onNavigateToCart}
          className="text-xs text-gray-400 hover:text-luxury-gold transition-colors flex items-center gap-1"
        >
          <span>سبد خرید من</span>
          <ShoppingBag className="w-4 h-4 text-luxury-maroon" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Interactive Preview Canvas Area (7 Cols on desktop) */}
        <div className="lg:col-span-7 bg-luxury-gray/40 border border-luxury-border p-6 rounded-xl relative overflow-hidden flex flex-col items-center justify-center min-h-[500px] lg:min-h-[640px]">
          {/* Grid Overlay Decoration for technical luxury vibes */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#064E3B 1.2px, transparent 1.2px)', backgroundSize: '32px 32px' }}></div>
          
          <div className="absolute top-4 right-4 bg-luxury-black/80 border border-luxury-border text-[10px] tracking-widest text-luxury-gold-light px-3 py-1.5 rounded uppercase font-mono">
            حالت پیش‌نمایش زنده و تعاملی
          </div>

          {/* Interactive Core Mockup */}
          <div 
            ref={containerRef}
            className="relative w-full max-w-md aspect-square flex items-center justify-center transition-all duration-300"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
          >
            {/* Base Product SVG Container */}
            <div 
              className="absolute inset-0 w-full h-full flex items-center justify-center select-none"
              dangerouslySetInnerHTML={{ __html: renderedSvg }}
            />

            {/* Interactive Printable Area Overlay */}
            <div 
              ref={printableZoneRef}
              className="absolute border border-dashed border-luxury-gold/30 bg-black/5 flex items-center justify-center"
              style={{
                top: `${activeArea.top}%`,
                left: `${activeArea.left}%`,
                width: `${activeArea.width}%`,
                height: `${activeArea.height}%`,
              }}
            >
              {/* Overlay Guideline Text */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 border border-luxury-maroon/20">
                <span className="text-[9px] text-luxury-gold tracking-[0.22em] uppercase font-mono">منطقه ایمن چاپ</span>
              </div>

              {/* Dynamic Logo Image Element */}
              {logoImage && (
                <div
                  id="logo-interactive-element"
                  className={`absolute cursor-move select-none transition-shadow ${activeElement === 'logo' ? 'ring-1 ring-luxury-gold ring-offset-2 ring-offset-black shadow-lg shadow-luxury-maroon/30 z-20' : 'z-10'}`}
                  style={{
                    left: `${logoX}%`,
                    top: `${logoY}%`,
                    transform: `translate(-50%, -50%) scale(${logoScale}) rotate(${logoRotation}deg)`,
                  }}
                  onMouseDown={(e) => handleMouseDown(e, 'logo')}
                >
                  <img 
                    src={logoImage} 
                    alt="Custom Print design" 
                    className="max-w-[70px] max-h-[70px] object-contain pointer-events-none" 
                  />
                  {activeElement === 'logo' && (
                    <div className="absolute -top-6 -right-6 bg-luxury-gold text-black rounded-full p-1 text-[8px] font-bold">
                      <Move className="w-3 h-3" />
                    </div>
                  )}
                </div>
              )}

              {/* Dynamic Custom Text Element */}
              {customText && (
                <div
                  id="text-interactive-element"
                  className={`absolute cursor-move select-none whitespace-nowrap px-2 py-1 ${activeElement === 'text' ? 'ring-1 ring-luxury-gold ring-offset-2 ring-offset-black shadow-lg shadow-luxury-maroon/30 z-20' : 'z-10'}`}
                  style={{
                    left: `${textX}%`,
                    top: `${textY}%`,
                    color: textColor,
                    transform: `translate(-50%, -50%) scale(${textScale}) rotate(${textRotation}deg)`,
                    fontSize: '15px',
                    fontWeight: 600,
                  }}
                  onMouseDown={(e) => handleMouseDown(e, 'text')}
                >
                  {customText}
                  {activeElement === 'text' && (
                    <div className="absolute -top-6 -left-6 bg-luxury-maroon text-white rounded-full p-1 text-[8px] font-bold">
                      <Type className="w-3 h-3" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Interaction Instruction Banner */}
          <div className="mt-8 flex flex-wrap gap-6 text-[11px] text-gray-500 uppercase tracking-widest font-mono text-center justify-center">
            <span className="flex items-center gap-1.5"><Move className="w-3.5 h-3.5 text-luxury-gold" /> جابجایی: کشیدن طرح روی لباس</span>
            <span className="flex items-center gap-1.5"><RotateCw className="w-3.5 h-3.5 text-luxury-maroon" /> چرخش: تنظیم زوایای دلخواه با اسلایدر</span>
            <span className="flex items-center gap-1.5"><HelpCircle className="w-3.5 h-3.5 text-luxury-gold-dark" /> کلیدهای جهت‌نما برای تنظیم دقیق</span>
          </div>
        </div>

        {/* Toolbar & Product Information (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6 text-right">
          
          {/* Core Info */}
          <div className="border-b border-luxury-border pb-6">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs uppercase tracking-widest text-luxury-gold font-mono">{product.nameEn}</span>
              {product.isPremium && (
                <span className="bg-luxury-maroon/30 text-luxury-gold-light border border-luxury-maroon text-[9px] px-2.5 py-1 rounded font-bold">
                  محصول اشرافی
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-3">{product.name}</h1>
            <p className="text-xs text-gray-400 leading-relaxed font-light mb-4">{product.description}</p>
            
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-luxury-gold font-mono">
                {product.price.toLocaleString('fa-IR')}
              </span>
              <span className="text-xs text-gray-400">تومان</span>
            </div>
          </div>

          {/* Color & Size Customization */}
          <div className="space-y-5">
            {/* Color Select */}
            <div>
              <span className="block text-xs uppercase text-gray-400 tracking-wider mb-2">رنگ پس‌زمینه محصول: {selectedColor.name}</span>
              <div className="flex gap-3">
                {product.colors.map((color) => (
                  <button
                    id={`color-btn-${color.hex}`}
                    key={color.hex}
                    onClick={() => setSelectedColor(color)}
                    className={`w-9 h-9 rounded-full border transition-all flex items-center justify-center relative ${
                      selectedColor.hex === color.hex 
                        ? 'border-luxury-gold scale-110 shadow-lg shadow-luxury-gold/20' 
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  >
                    {selectedColor.hex === color.hex && (
                      <Check className="w-4 h-4 text-white mix-blend-difference" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Select */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs uppercase text-gray-400 tracking-wider">سایز محصول (تنظیم خودکار تناسب طرح)</span>
                <span className="text-[10px] text-luxury-gold-light font-mono">سایز انتخابی: {selectedSize}</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((sz) => (
                  <button
                    id={`size-btn-${sz.size}`}
                    key={sz.size}
                    onClick={() => setSelectedSize(sz.size)}
                    className={`py-2 border text-xs font-bold transition-all ${
                      selectedSize === sz.size
                        ? 'border-luxury-gold bg-luxury-gold text-luxury-black font-extrabold shadow-md shadow-luxury-gold/10'
                        : 'border-luxury-border text-gray-300 hover:border-luxury-gold/50 hover:text-white'
                    }`}
                  >
                    {sz.size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Upload Custom Logo Section */}
          <div className="bg-luxury-gray/60 border border-luxury-border p-4 rounded-lg space-y-4">
            <span className="block text-xs uppercase text-luxury-gold-light tracking-wider font-semibold">۱. افزودن لوگو یا طرح اختصاصی</span>
            
            <div 
              onClick={triggerFileUpload}
              className="border border-dashed border-luxury-maroon/40 bg-luxury-black/50 hover:bg-luxury-black/80 hover:border-luxury-gold/50 transition-all cursor-pointer rounded p-5 flex flex-col items-center justify-center gap-2 group"
            >
              <input 
                type="file" 
                id="logo-file-input" 
                className="hidden" 
                accept="image/*" 
                onChange={handleLogoUpload}
              />
              <Upload className="w-6 h-6 text-luxury-gold group-hover:scale-110 transition-transform" />
              {logoName ? (
                <div className="text-center">
                  <span className="text-xs text-green-400 block font-mono truncate max-w-[220px]">{logoName}</span>
                  <span className="text-[9px] text-gray-500 block">برای تغییر، مجدد کلیک کنید</span>
                </div>
              ) : (
                <span className="text-xs text-gray-400">یک فایل تصویری (PNG با پس‌زمینه شفاف) آپلود کنید</span>
              )}
            </div>

            {logoImage && (
              <div className="space-y-2 pt-2 border-t border-luxury-border/50">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-gray-400">چرخش و ابعاد طرح آپلود شده:</span>
                  <button 
                    onClick={() => { setLogoScale(1); setLogoRotation(0); setLogoX(50); setLogoY(45); }}
                    className="text-luxury-maroon hover:text-luxury-gold transition-colors text-[9px]"
                  >
                    راه‌اندازی مجدد طرح
                  </button>
                </div>
                
                {/* Logo Scale Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-500">
                    <span>اندازه طرح: {Math.round(logoScale * 100)}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.3" 
                    max="2.5" 
                    step="0.05"
                    value={logoScale}
                    onChange={(e) => {
                      setLogoScale(parseFloat(e.target.value));
                      setActiveElement('logo');
                    }}
                    className="w-full accent-luxury-gold h-1 bg-luxury-border rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Logo Rotation Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-500">
                    <span>زاویه چرخش: {logoRotation}°</span>
                  </div>
                  <input 
                    type="range" 
                    min="-180" 
                    max="180" 
                    step="5"
                    value={logoRotation}
                    onChange={(e) => {
                      setLogoRotation(parseInt(e.target.value));
                      setActiveElement('logo');
                    }}
                    className="w-full accent-luxury-maroon h-1 bg-luxury-border rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Custom Text Section */}
          <div className="bg-luxury-gray/60 border border-luxury-border p-4 rounded-lg space-y-4">
            <span className="block text-xs uppercase text-luxury-gold-light tracking-wider font-semibold">۲. چاپ متن طلایی یا نقره‌ای دلخواه</span>
            
            <input 
              type="text" 
              placeholder="متن دلخواه خود را بنویسید (مثلا نام، تاریخ، شعار...)"
              value={customText}
              onChange={(e) => {
                setCustomText(e.target.value);
                if (e.target.value && !activeElement) {
                  setActiveElement('text');
                }
              }}
              className="w-full bg-luxury-black border border-luxury-border px-3 py-2.5 text-xs text-white focus:outline-none focus:border-luxury-gold transition-all"
            />

            {customText && (
              <div className="space-y-2 pt-2 border-t border-luxury-border/50">
                {/* Text Color Presets */}
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-gray-400">رنگ فویل متالیک متن:</span>
                  <div className="flex gap-2">
                    {[
                      { name: 'سبز زمردی', hex: '#064E3B' },
                      { name: 'نقره', hex: '#E6E8FA' },
                      { name: 'زمردی روشن', hex: '#0D9488' },
                      { name: 'تیتانیوم', hex: '#475569' },
                      { name: 'سفید صدفی', hex: '#FFFFFF' }
                    ].map((col) => (
                      <button
                        key={col.hex}
                        onClick={() => {
                          setTextColor(col.hex);
                          setActiveElement('text');
                        }}
                        className={`w-5 h-5 rounded-full border transition-all ${
                          textColor === col.hex ? 'border-white scale-110 ring-1 ring-luxury-gold' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Text Scale Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-500">
                    <span>اندازه قلم: {Math.round(textScale * 100)}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.4" 
                    max="2.5" 
                    step="0.05"
                    value={textScale}
                    onChange={(e) => {
                      setTextScale(parseFloat(e.target.value));
                      setActiveElement('text');
                    }}
                    className="w-full accent-luxury-gold h-1 bg-luxury-border rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Text Rotation Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-500">
                    <span>زاویه چرخش متن: {textRotation}°</span>
                  </div>
                  <input 
                    type="range" 
                    min="-180" 
                    max="180" 
                    step="5"
                    value={textRotation}
                    onChange={(e) => {
                      setTextRotation(parseInt(e.target.value));
                      setActiveElement('text');
                    }}
                    className="w-full accent-luxury-maroon h-1 bg-luxury-border rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Button Section */}
          <div className="pt-4 border-t border-luxury-border space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">تعداد سفارش:</span>
              <div className="flex items-center gap-3 bg-luxury-black border border-luxury-border px-3 py-1.5 rounded">
                <button 
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-bold text-white font-mono min-w-[20px] text-center">{quantity}</span>
                <button 
                  onClick={() => setQuantity(q => q + 1)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              id="add-to-cart-action-btn"
              onClick={handleAddToCartClick}
              className="w-full bg-luxury-maroon text-white font-bold py-4 text-sm tracking-widest uppercase hover:bg-luxury-maroon-light transition-all duration-300 shadow-[0_10px_30px_rgba(128,0,32,0.3)] flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4 text-luxury-gold" />
              افزودن طرح لوکس سفارشی به سبد خرید
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
