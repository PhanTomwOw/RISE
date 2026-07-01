import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useSpring } from 'motion/react';
import { 
  Sparkles, MousePointer, Sliders, Type, Grid, Move, 
  RotateCcw, Info, Settings, Eye, Check, RefreshCw, Layers
} from 'lucide-react';

// Define the available fonts for our Swiss Typographic simulator
const FONTS_LIST = [
  { id: 'outfit', name: 'Recto Sans (Outfit)', family: '"Outfit", sans-serif', description: 'Modern, balanced geometric Swiss-grotesque' },
  { id: 'syne', name: 'Recto Bold (Syne)', family: '"Syne", sans-serif', description: 'Extreme Brutalist width and weight variations' },
  { id: 'vazirmatn', name: 'Recto Mono (Vazirmatn)', family: '"Vazirmatn", sans-serif', description: 'Clean Neo-Grotesque with beautiful lines' },
  { id: 'space-grotesk', name: 'Recto Technical (Space Grotesk)', family: '"Space Grotesk", sans-serif', description: 'Structured, sharp engineering typography' }
];

const PRESET_TEXTS = [
  "RECTO TYPE",
  "FORM FOLLOWS FUNCTION",
  "LESS IS MORE",
  "INTERNATIONAL STYLE",
  "SWISS DESIGN 1957",
  "رایز : اصالت هنر چاپ"
];

const THEMES = [
  { id: 'dark', name: 'کتان لوکس (Linen)', bg: 'bg-[#EBE9E1]', text: 'text-[#1E1416]', border: 'border-[#1E1416]/10', accent: 'bg-[#E43D12]', accentText: 'text-[#E43D12]' },
  { id: 'swiss', name: 'رز تمشکی (Raspberry)', bg: 'bg-[#D6536D]', text: 'text-[#EBE9E1]', border: 'border-[#EBE9E1]/20', accent: 'bg-[#EFB11D]', accentText: 'text-[#EFB11D]' },
  { id: 'light', name: 'یاسمنی ملایم (Pastel Pink)', bg: 'bg-[#FFA2B6]', text: 'text-[#1E1416]', border: 'border-[#1E1416]/20', accent: 'bg-[#E43D12]', accentText: 'text-[#E43D12]' },
  { id: 'mono', name: 'کهربایی طلایی (Amber Gold)', bg: 'bg-[#EFB11D]', text: 'text-[#1E1416]', border: 'border-[#1E1416]/20', accent: 'bg-[#D6536D]', accentText: 'text-[#D6536D]' }
];

// Interactive individual character component to compute distance to mouse and adjust variable properties
interface InteractiveCharProps {
  key?: number | string;
  char: string;
  mousePos: { x: number; y: number };
  containerRef: React.RefObject<HTMLDivElement | null>;
  fontFamily: string;
  effectType: string;
  radius: number;
  strength: number;
}

function InteractiveChar({ 
  char, 
  mousePos, 
  containerRef, 
  fontFamily, 
  effectType, 
  radius, 
  strength 
}: InteractiveCharProps) {
  const charRef = useRef<HTMLSpanElement>(null);
  
  // Spring configurations for buttery-smooth Swiss motion transitions
  const fontWeightSpring = useSpring(400, { stiffness: 120, damping: 15, mass: 0.4 });
  const fontSkewSpring = useSpring(0, { stiffness: 100, damping: 12, mass: 0.5 });
  const scaleSpring = useSpring(1, { stiffness: 150, damping: 18, mass: 0.3 });
  const letterSpacingSpring = useSpring(0, { stiffness: 100, damping: 14 });

  const [currentWeight, setCurrentWeight] = useState(400);
  const [currentSkew, setCurrentSkew] = useState(0);

  useEffect(() => {
    if (!charRef.current || !containerRef.current) return;

    const charRect = charRef.current.getBoundingClientRect();
    
    // Character center coordinate in screen space
    const charX = charRect.left + charRect.width / 2;
    const charY = charRect.top + charRect.height / 2;

    const dx = mousePos.x - charX;
    const dy = mousePos.y - charY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Standard normalized proximity factor [0 to 1]
    const influence = Math.max(0, 1 - distance / radius);
    const easeInfluence = Math.pow(influence, 1.8); // elegant non-linear easing

    let targetWeight = 400;
    let targetSkew = 0;
    let targetScale = 1;
    let targetSpacing = 0;

    if (effectType === 'weight') {
      // Dynamic weight variation (100 to 900)
      targetWeight = 300 + easeInfluence * 600 * (strength / 100);
      targetScale = 1 + easeInfluence * 0.15 * (strength / 100);
    } else if (effectType === 'slant') {
      // Dynamic typographic slant/skew based on hover and mouse delta direction
      targetSkew = (dx > 0 ? -1 : 1) * easeInfluence * 24 * (strength / 100);
      targetWeight = 400 + easeInfluence * 300 * (strength / 100);
      targetScale = 1 + easeInfluence * 0.08 * (strength / 100);
    } else if (effectType === 'brutalist') {
      // Bold scale explosion with ultra light to ultra bold contrast
      targetWeight = 900 - (1 - easeInfluence) * 700 * (strength / 100);
      targetScale = 1 + easeInfluence * 0.4 * (strength / 100);
      targetSpacing = easeInfluence * 12 * (strength / 100);
    } else if (effectType === 'elastic') {
      // Inverse pull - thin when hovered, thick when far
      targetWeight = 900 - easeInfluence * 750 * (strength / 100);
      targetScale = 1 - easeInfluence * 0.15 * (strength / 100);
      targetSpacing = -easeInfluence * 6 * (strength / 100);
    }

    // Clip ranges safely
    targetWeight = Math.min(900, Math.max(100, targetWeight));
    targetScale = Math.min(2.5, Math.max(0.5, targetScale));

    fontWeightSpring.set(targetWeight);
    fontSkewSpring.set(targetSkew);
    scaleSpring.set(targetScale);
    letterSpacingSpring.set(targetSpacing);

    // Keep state values in sync for visual telemetry indicator
    const unsubscribeWeight = fontWeightSpring.on("change", (latest) => setCurrentWeight(Math.round(latest)));
    const unsubscribeSkew = fontSkewSpring.on("change", (latest) => setCurrentSkew(Math.round(latest)));

    return () => {
      unsubscribeWeight();
      unsubscribeSkew();
    };
  }, [mousePos, containerRef, effectType, radius, strength]);

  if (char === ' ') {
    return <span className="inline-block w-4 md:w-8">&nbsp;</span>;
  }

  return (
    <motion.span
      ref={charRef}
      className="inline-block transition-transform select-none"
      style={{
        fontFamily: fontFamily,
        fontWeight: currentWeight,
        transform: `skewX(${currentSkew}deg)`,
        scale: scaleSpring,
        marginRight: `${letterSpacingSpring.get()}px`,
        marginLeft: `${letterSpacingSpring.get()}px`,
        display: 'inline-block'
      }}
    >
      {char}
    </motion.span>
  );
}

export default function RectoTypeStudio() {
  const [selectedFont, setSelectedFont] = useState(FONTS_LIST[0]);
  const [inputText, setInputText] = useState("RECTO");
  const [effectType, setEffectType] = useState<'weight' | 'slant' | 'brutalist' | 'elastic'>('weight');
  const [theme, setTheme] = useState(THEMES[0]);
  const [radius, setRadius] = useState(180);
  const [strength, setStrength] = useState(100);
  const [showWireframe, setShowWireframe] = useState(false);
  const [autoAnimate, setAutoAnimate] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: -999, y: -999 });
  const [localCoords, setLocalCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Track global coordinates for individual letter distance calculations
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    setMousePos({ x: e.clientX, y: e.clientY });

    // Track local coordinates relative to the poster grid
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setLocalCoords({
        x: Math.round(e.clientX - rect.left),
        y: Math.round(e.clientY - rect.top)
      });
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    // Send coordinates away to trigger beautiful spring reset to baseline
    setMousePos({ x: -999, y: -999 });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  // Simulates cursor movement in a sine wave for interactive demo when autoAnimate is on
  useEffect(() => {
    if (!autoAnimate || isHovered) return;

    let frameId: number;
    let angle = 0;

    const animate = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Trace a beautiful infinity Lissajous figure over the letters
        const x = centerX + Math.cos(angle) * (rect.width * 0.35);
        const y = centerY + Math.sin(angle * 2) * (rect.height * 0.25);

        setMousePos({ x, y });
        setLocalCoords({
          x: Math.round(x - rect.left),
          y: Math.round(y - rect.top)
        });

        angle += 0.02;
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [autoAnimate, isHovered]);

  // Split string into characters for individual rendering
  const textChars = inputText.split('');

  return (
    <div className="py-12 max-w-7xl mx-auto px-6 text-right" dir="rtl">
      
      {/* Header Block */}
      <div className="relative z-10 text-center space-y-4 mb-14">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-luxury-maroon/10 border border-luxury-maroon/20 text-xs text-luxury-maroon font-bold uppercase tracking-widest font-sans">
          <Sparkles className="w-3.5 h-3.5" />
          <span>استودیو تعاملی قلم‌های متغیر «رایز»</span>
        </div>
        
        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
          تایپوگرافی تعاملی سوئیسی (Recto Variable Style)
        </h1>
        
        <p className="text-sm text-zinc-400 max-w-3xl mx-auto leading-relaxed font-light">
          یک تجربه تعاملی هنری الهام گرفته از سبک بین‌المللی تایپوگرافی سوئیسی (International Typographic Style). ماوس خود را روی حروف حرکت دهید تا بافت، ضخامت، زاویه و فاصله کاراکترها را به طور پویا دگرگون کنید.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* RIGHT COLUMN: Interactive Control Panel */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Section 1: Font and Style selection */}
          <div className="bg-white border border-luxury-border p-6 rounded-2xl space-y-5">
            <h3 className="text-md font-bold text-zinc-900 flex items-center gap-2 border-b border-luxury-border pb-3">
              <Sliders className="w-4.5 h-4.5 text-luxury-maroon" />
              پارامترهای متغیر قلم (Axes)
            </h3>

            {/* Input Text Box */}
            <div className="space-y-2">
              <label className="block text-xs text-zinc-500 font-medium">کلمه یا عبارت نمایشی</label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={25}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value.toUpperCase())}
                  placeholder="مثال: RECTO"
                  className="w-full bg-luxury-gray-light border border-luxury-border text-zinc-900 text-md px-4 py-3 rounded-xl focus:border-luxury-maroon transition-all font-sans text-left tracking-widest font-bold"
                />
                <Type className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-400 pointer-events-none" />
              </div>
              
              {/* Presets Grid */}
              <div className="flex flex-wrap gap-1.5 pt-1.5">
                {PRESET_TEXTS.map((t, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInputText(t)}
                    className="text-[10px] bg-luxury-gray-light hover:bg-luxury-maroon/10 hover:text-luxury-maroon border border-luxury-border text-zinc-600 px-2.5 py-1 rounded-md transition-all cursor-pointer"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Choose Font */}
            <div className="space-y-2">
              <label className="block text-xs text-zinc-500 font-medium">انتخاب وزن پایه قلم متغیر</label>
              <div className="space-y-2">
                {FONTS_LIST.map((font) => (
                  <button
                    key={font.id}
                    onClick={() => setSelectedFont(font)}
                    className={`w-full text-right p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                      selectedFont.id === font.id 
                        ? 'bg-luxury-maroon/10 border-luxury-maroon text-zinc-900 font-bold' 
                        : 'bg-luxury-gray-light border-luxury-border text-zinc-600 hover:border-luxury-maroon/20'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold block">{font.name}</span>
                      <span className="text-[10px] text-zinc-500 block font-light">{font.description}</span>
                    </div>
                    {selectedFont.id === font.id && <Check className="w-4 h-4 text-luxury-maroon" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Choose Interaction Effect */}
            <div className="space-y-2">
              <label className="block text-xs text-zinc-500 font-medium">پروتکل دگرگونی حروف با مکان‌نما</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setEffectType('weight')}
                  className={`p-2.5 text-xs rounded-xl border font-medium text-center transition-all cursor-pointer ${
                    effectType === 'weight' 
                      ? 'bg-luxury-maroon/10 border-luxury-maroon text-luxury-maroon font-bold' 
                      : 'bg-luxury-gray-light border-luxury-border text-zinc-600 hover:text-luxury-maroon'
                  }`}
                >
                  ضخامت پویا (Weight)
                </button>
                <button
                  onClick={() => setEffectType('slant')}
                  className={`p-2.5 text-xs rounded-xl border font-medium text-center transition-all cursor-pointer ${
                    effectType === 'slant' 
                      ? 'bg-luxury-maroon/10 border-luxury-maroon text-luxury-maroon font-bold' 
                      : 'bg-luxury-gray-light border-luxury-border text-zinc-600 hover:text-luxury-maroon'
                  }`}
                >
                  خمش جهت‌دار (Slant)
                </button>
                <button
                  onClick={() => setEffectType('brutalist')}
                  className={`p-2.5 text-xs rounded-xl border font-medium text-center transition-all cursor-pointer ${
                    effectType === 'brutalist' 
                      ? 'bg-luxury-maroon/10 border-luxury-maroon text-luxury-maroon font-bold' 
                      : 'bg-luxury-gray-light border-luxury-border text-zinc-600 hover:text-luxury-maroon'
                  }`}
                >
                  انبساط خشن (Brutalist)
                </button>
                <button
                  onClick={() => setEffectType('elastic')}
                  className={`p-2.5 text-xs rounded-xl border font-medium text-center transition-all cursor-pointer ${
                    effectType === 'elastic' 
                      ? 'bg-luxury-maroon/10 border-luxury-maroon text-luxury-maroon font-bold' 
                      : 'bg-luxury-gray-light border-luxury-border text-zinc-600 hover:text-luxury-maroon'
                  }`}
                >
                  انقباض کشسان (Elastic)
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Fine Tuning Sliders */}
          <div className="bg-white border border-luxury-border p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <Move className="w-4 h-4 text-luxury-maroon" />
              کالیبراسیون جاذبه و شدت
            </h3>

            {/* Slider 1: Radius of proximity */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500">شعاع اثر (Proximity Radius)</span>
                <span className="font-mono text-zinc-800 text-[11px] bg-luxury-gray-light px-1.5 py-0.5 rounded">{radius}px</span>
              </div>
              <input 
                type="range" 
                min="60" 
                max="400" 
                value={radius} 
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-luxury-maroon"
              />
            </div>

            {/* Slider 2: Strength of warp */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500">شدت دگرگونی (Strength)</span>
                <span className="font-mono text-zinc-800 text-[11px] bg-luxury-gray-light px-1.5 py-0.5 rounded">{strength}%</span>
              </div>
              <input 
                type="range" 
                min="30" 
                max="150" 
                value={strength} 
                onChange={(e) => setStrength(Number(e.target.value))}
                className="w-full accent-luxury-maroon"
              />
            </div>

            {/* Visual helpers */}
            <div className="pt-2 border-t border-luxury-border flex items-center justify-between">
              <span className="text-xs text-zinc-500">شبیه‌ساز اتوماتیک حرکت ماوس</span>
              <button
                onClick={() => setAutoAnimate(!autoAnimate)}
                className={`text-[10px] px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  autoAnimate 
                    ? 'bg-luxury-maroon/20 border-luxury-maroon text-luxury-maroon font-bold' 
                    : 'bg-luxury-gray-light border-luxury-border text-zinc-600 hover:text-luxury-maroon'
                }`}
              >
                {autoAnimate ? 'غیرفعال‌سازی' : 'فعال‌سازی دمو'}
              </button>
            </div>
          </div>

          {/* Section 3: Studio Theme Selector */}
          <div className="bg-white border border-luxury-border p-6 rounded-2xl space-y-3">
            <h4 className="text-xs font-bold text-zinc-500">پوسته رنگی پوستر</h4>
            <div className="grid grid-cols-2 gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t)}
                  className={`text-xs p-2.5 rounded-xl border text-center font-medium transition-all cursor-pointer ${
                    theme.id === t.id 
                      ? 'bg-luxury-maroon/15 border-luxury-maroon text-luxury-maroon font-bold' 
                      : 'bg-luxury-gray-light border-luxury-border text-zinc-600 hover:text-luxury-maroon'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
            
            <div className="pt-2 flex items-center justify-between border-t border-luxury-border">
              <span className="text-xs text-zinc-500">نمایش شبکه راهنما (Wireframe Grid)</span>
              <button
                onClick={() => setShowWireframe(!showWireframe)}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                  showWireframe ? 'bg-luxury-maroon/20 text-luxury-maroon border-luxury-maroon font-bold' : 'text-zinc-400 border-luxury-border hover:text-luxury-maroon'
                }`}
                title="مشاهده ساختار لایه‌های حروف"
              >
                <Layers className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        {/* LEFT COLUMN: Large-scale Swiss Typographic Poster */}
        <div className="lg:col-span-8 flex flex-col h-full">
          
          {/* Main Interactive Poster Container */}
          <div 
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={`relative flex-1 min-h-[580px] rounded-3xl ${theme.bg} ${theme.text} border ${theme.border} p-8 md:p-14 overflow-hidden flex flex-col justify-between transition-colors duration-500 shadow-2xl select-none group`}
          >
            {/* Swiss Grid Overlay */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
              {/* Asymmetric Swiss Lines */}
              <div className="absolute left-1/4 top-0 bottom-0 w-[1px] border-l border-current opacity-40"></div>
              <div className="absolute left-2/3 top-0 bottom-0 w-[1px] border-l border-current opacity-30"></div>
              <div className="absolute left-0 right-0 top-1/3 h-[1px] border-t border-current opacity-20"></div>
              <div className="absolute left-0 right-0 top-3/4 h-[1px] border-t border-current opacity-30"></div>
            </div>

            {/* Wireframe Proximity Visualizer circles (fades in as mouse hovers over elements) */}
            {showWireframe && isHovered && mousePos.x !== -999 && (
              <div 
                className="absolute rounded-full border border-dashed border-luxury-maroon/40 pointer-events-none animate-pulse -translate-x-1/2 -translate-y-1/2 z-20"
                style={{
                  left: `${localCoords.x}px`,
                  top: `${localCoords.y}px`,
                  width: `${radius * 2}px`,
                  height: `${radius * 2}px`,
                }}
              />
            )}

            {/* TOP HEADER: Meta parameters and technical data layout in Swiss Style */}
            <div className="relative z-10 flex justify-between items-start font-mono text-[10px] tracking-wider opacity-80 select-none">
              <div className="text-right space-y-1">
                <span className="font-bold uppercase block text-luxury-maroon">RISE SWISS DESIGN SYSTEM v1.0</span>
                <span className="block font-light">AXIS 1: WEIGHT [100..900]</span>
                <span className="block font-light">AXIS 2: SKEW [-25°..25°]</span>
              </div>
              <div className="text-left space-y-1">
                <span className="font-bold block">GRID: ISO-TYPE-A1</span>
                <span className="block font-light text-right">
                  {isHovered ? `CURSOR: X [${localCoords.x}px] Y [${localCoords.y}px]` : "CURSOR: IDLE"}
                </span>
                <span className="block font-light text-right text-luxury-maroon">
                  {selectedFont.name.toUpperCase()}
                </span>
              </div>
            </div>

            {/* MIDDLE: HUGE INTERACTIVE CHARACTER BLOCK */}
            <div className="relative z-10 my-auto py-12 flex flex-col justify-center items-center select-none">
              
              {/* Swiss Bold Display Text Wrapper */}
              <div className="w-full text-center tracking-normal leading-none break-all whitespace-pre-wrap select-none">
                <div className="text-[3.5rem] sm:text-[6rem] md:text-[8rem] lg:text-[9.5rem] font-bold tracking-tight select-none select-all-none">
                  {textChars.map((char, charIdx) => (
                    <InteractiveChar
                      key={charIdx}
                      char={char}
                      mousePos={mousePos}
                      containerRef={containerRef}
                      fontFamily={selectedFont.family}
                      effectType={effectType}
                      radius={radius}
                      strength={strength}
                    />
                  ))}
                </div>
              </div>

              {/* Swiss Sub-Header Block aligning with character baseline */}
              <div className="mt-8 flex flex-col md:flex-row gap-6 md:gap-14 w-full justify-between border-t border-current/15 pt-6 text-right font-light text-xs md:text-sm">
                <div className="max-w-xs space-y-2">
                  <p className="leading-relaxed opacity-90">
                    طرح حروف Recto بر پایه هندسه محض و ساختار مینیمالیسم آوانگارد طراحی شده است. تغییرات ضخامت خطوط با الهام از آتلیه چاپ فیزیکی رایز بازآفرینی شده است.
                  </p>
                </div>
                <div className="max-w-xs space-y-2 mr-auto text-left font-mono text-[11px] opacity-80">
                  <span className="block text-luxury-maroon font-bold">TYPE PROPERTIES:</span>
                  <span className="block">FONT-STYLE: VARIABLE SANS</span>
                  <span className="block">WEIGHTS: STRETCH-CAPABLE</span>
                  <span className="block">DYNAMICS: REAL-TIME INFLUENCE</span>
                </div>
              </div>
            </div>

            {/* FOOTER: System credits and trademark blocks in Swiss international style */}
            <div className="relative z-10 flex flex-col sm:flex-row justify-between items-center pt-4 border-t border-current/10 font-mono text-[10px] tracking-wider opacity-60">
              <span className="uppercase mb-2 sm:mb-0 text-luxury-maroon font-bold">CRAFTED FOR RISE LUXURY PRODUCTS &copy; 2026</span>
              <div className="flex gap-4">
                <span>REMINISCENT OF HELVETICA &amp; RECTO</span>
                <span>ZURICH &bull; TEHRAN &bull; MUNICH</span>
              </div>
            </div>

          </div>

          {/* Interactive Guide / Alert Bubble */}
          <div className="mt-4 bg-white/60 border border-luxury-border p-4 rounded-xl flex items-start gap-3">
            <Info className="w-5 h-5 text-luxury-maroon shrink-0 mt-0.5" />
            <div className="text-right space-y-1">
              <h4 className="text-xs font-bold text-zinc-900">نکته آموزشی شبیه‌ساز قلم متغیر:</h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-light">
                قلم‌های متغیر (Variable Fonts) به طراحان اجازه می‌دهند تا با دانلود تنها یک فایل فونت منفرد، بی‌نهایت وزن (Weight)، خمش (Slant)، پهنا (Width) و ویژگی‌های بصری دیگر را بدون کندی لود وب‌سایت کنترل کنند. این تکنولوژی پایه اصلی طراحی نسل آینده وب است.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
