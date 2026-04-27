import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronLeft, 
  ChevronRight, 
  Languages, 
  ZoomIn, 
  ZoomOut, 
  Loader2, 
  ArrowLeft, 
  Maximize2, 
  Sparkles,
  Columns,
  Rows,
  Settings2
} from "lucide-react";
import { Manga, MangaPage } from "../types";
import { translateMangaPage } from "../services/geminiService";
import { cn } from "../lib/utils";

type ReadingMode = "manga" | "webtoon";

export default function Reader() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [manga, setManga] = useState<Manga | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isAiOn, setIsAiOn] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [scale, setScale] = useState(1);
  const [readingMode, setReadingMode] = useState<ReadingMode>("manga");
  const [showSettings, setShowSettings] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("chibi_manga");
    if (saved) {
      const mangas: Manga[] = JSON.parse(saved);
      const found = mangas.find((m) => m.id === id);
      if (found) {
        setManga(found);
      } else {
        navigate("/");
      }
    }
  }, [id, navigate]);

  const saveMangaState = useCallback((updatedManga: Manga) => {
    setManga(updatedManga);
    const saved = localStorage.getItem("chibi_manga");
    if (saved) {
      const mangas: Manga[] = JSON.parse(saved);
      const index = mangas.findIndex((m) => m.id === updatedManga.id);
      if (index !== -1) {
        mangas[index] = updatedManga;
        localStorage.setItem("chibi_manga", JSON.stringify(mangas));
      }
    }
  }, []);

  const handleTranslate = async (pageIndex: number) => {
    if (!manga || isTranslating) return;
    const page = manga.pages[pageIndex];
    if (page.translations) return;

    setIsTranslating(true);
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = page.imageUrl;
      
      await new Promise((resolve) => {
        img.onload = resolve;
      });

      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context failed");
      ctx.drawImage(img, 0, 0);
      const base64 = canvas.toDataURL("image/png");

      const results = await translateMangaPage(base64);

      const updatedPages = [...manga.pages];
      updatedPages[pageIndex] = {
        ...page,
        translations: results,
      };

      saveMangaState({ ...manga, pages: updatedPages });
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.2, 3));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.5));
  const handleResetZoom = () => setScale(1);

  useEffect(() => {
    if (isAiOn && manga && readingMode === "manga" && !manga.pages[currentPage].translations && imageLoaded) {
      handleTranslate(currentPage);
    }
  }, [currentPage, isAiOn, manga, imageLoaded, readingMode]);

  useEffect(() => {
    setScale(1);
  }, [currentPage]);

  if (!manga) return null;

  const pageVariants = {
    initial: { x: readingMode === "manga" ? 300 : 0, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: readingMode === "manga" ? -300 : 0, opacity: 0 }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0c0c0c] flex flex-col overflow-hidden text-gray-100">
      {/* Top Navigation */}
      <header className="absolute top-0 left-0 right-0 z-40 bg-black/80 backdrop-blur-md px-4 h-16 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/")} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="hidden sm:block">
            <h1 className="font-bold truncate max-w-[240px] text-sm text-primary-400">{manga.title}</h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
              {readingMode === "manga" ? `TRANG ${currentPage + 1} / ${manga.pages.length}` : "CHẾ ĐỘ WEBTOON"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-4">
          <button
            onClick={() => setIsAiOn(!isAiOn)}
            className={cn(
              "px-3 py-1.5 rounded-full text-[10px] font-bold transition-all flex items-center gap-2",
              isAiOn ? "bg-primary-500 text-white" : "bg-white/10 text-gray-400"
            )}
          >
            <Languages className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">AI DỊCH</span>
          </button>

          <div className="flex bg-white/5 rounded-full p-1">
            <button 
              onClick={() => setReadingMode("manga")}
              className={cn("p-1.5 rounded-full transition-all", readingMode === "manga" ? "bg-primary-500 text-white" : "text-gray-500")}
              title="Manga Mode"
            >
              <Columns className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setReadingMode("webtoon")}
              className={cn("p-1.5 rounded-full transition-all", readingMode === "webtoon" ? "bg-primary-500 text-white" : "text-gray-500")}
              title="Webtoon Mode"
            >
              <Rows className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-1 bg-white/5 rounded-lg">
            <button onClick={handleZoomOut} className="p-2 text-gray-400 hover:text-white"><ZoomOut className="w-4 h-4" /></button>
            <button onClick={handleResetZoom} className="text-[10px] font-bold text-gray-400 w-10">{Math.round(scale * 100)}%</button>
            <button onClick={handleZoomIn} className="p-2 text-gray-400 hover:text-white"><ZoomIn className="w-4 h-4" /></button>
          </div>

          <button onClick={() => setShowSettings(!showSettings)} className="p-2 text-gray-400 hover:text-white sm:hidden">
            <Settings2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className={cn(
        "flex-1 relative overflow-auto custom-scrollbar md:pt-16",
        readingMode === "manga" ? "flex items-center justify-center p-4 bg-[#080808]" : "bg-black"
      )} ref={scrollRef}>
        
        {readingMode === "manga" ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative max-h-full flex items-center justify-center"
            >
              <motion.div 
                animate={{ scale }}
                className="relative inline-block border-[12px] border-primary-950 rounded shadow-2xl origin-center"
              >
                <img 
                  src={manga.pages[currentPage].imageUrl} 
                  className="max-h-[80vh] w-auto pointer-events-none select-none"
                  onLoad={() => setImageLoaded(true)}
                  referrerPolicy="no-referrer"
                />

                {/* AI Overlay inside motion container */}
                {isAiOn && manga.pages[currentPage].translations && (
                  <div className="absolute inset-0 pointer-events-none">
                    {manga.pages[currentPage].translations.map((t, idx) => {
                      const [ymin, xmin, ymax, xmax] = t.box_2d;
                      return (
                        <div key={idx} style={{
                          position: "absolute",
                          top: `${ymin / 10}%`,
                          left: `${xmin / 10}%`,
                          width: `${(xmax - xmin) / 10}%`,
                          height: `${(ymax - ymin) / 10}%`,
                          display: "flex", alignItems: "center", justifyContent: "center"
                        }}>
                          {/* Advanced Inpainting Mask: Multiple layers for seamless blending */}
                          <div className="absolute inset-[-15%] bg-white rounded-[50%] blur-[4px] z-0 opacity-40" />
                          <div className="absolute inset-[-5%] bg-white rounded-[45%] shadow-[0_0_15px_10px_white] z-0" />
                          <span className="relative z-10 text-black font-manga font-medium leading-[1] text-center px-2 antialiased" style={{ 
                            fontSize: `min(max(0.9vw, 11px), 24px)`,
                            width: "95%",
                            transform: "rotate(-1deg)" // Slight rotation for hand-drawn feel
                          }}>
                            {t.translated_text_vi}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        ) : (
          /* Webtoon Mode: Vertical Scroll */
          <div className="flex flex-col items-center w-full max-w-2xl mx-auto space-y-0">
            {manga.pages.map((page, idx) => (
              <div key={idx} className="relative w-full">
                <img src={page.imageUrl} className="w-full" referrerPolicy="no-referrer" />
                {isAiOn && page.translations && (
                  <div className="absolute inset-0 pointer-events-none">
                     {page.translations.map((t, tidx) => {
                      const [ymin, xmin, ymax, xmax] = t.box_2d;
                      return (
                        <div key={tidx} style={{
                          position: "absolute",
                          top: `${ymin / 10}%`,
                          left: `${xmin / 10}%`,
                          width: `${(xmax - xmin) / 10}%`,
                          height: `${(ymax - ymin) / 10}%`,
                          display: "flex", alignItems: "center", justifyContent: "center"
                        }}>
                          <div className="absolute inset-[-10%] bg-white rounded-[45%] shadow-[0_0_12px_8px_white] z-0" />
                          <span className="relative z-10 text-black font-manga font-medium text-center px-1" style={{ fontSize: "16px", leading: "1" }}>
                            {t.translated_text_vi}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Translation Loading (Global in Manga mode, per page in Webtoon is complex, so keep global for now) */}
        {isTranslating && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="bg-primary-950/80 backdrop-blur-xl p-10 rounded-[40px] border border-primary-500/20 flex flex-col items-center gap-6 shadow-2xl"
            >
              <div className="w-24 h-24 relative flex items-center justify-center">
                <div className="absolute inset-0 bg-primary-500/20 rounded-full animate-ping" />
                <div className="text-6xl animate-bounce">📚</div>
              </div>
              <div className="text-center space-y-1">
                <h3 className="font-display font-bold text-2xl text-primary-400">AI Chibi Đang Đọc...</h3>
                <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-gray-500">Processing Scanlation</p>
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {/* Navigation Overlays (Only horizontal) */}
      {readingMode === "manga" && (
        <>
          <button 
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            className="absolute left-0 top-16 bottom-0 w-[20%] z-20 group"
          >
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-14 h-14 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all border border-white/10 hover:bg-primary-500">
               <ChevronLeft className="w-8 h-8" />
            </div>
          </button>
          <button 
            onClick={() => setCurrentPage(Math.min(manga.pages.length - 1, currentPage + 1))}
            className="absolute right-0 top-16 bottom-0 w-[20%] z-20 group"
          >
            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-14 h-14 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all border border-white/10 hover:bg-primary-500">
               <ChevronRight className="w-8 h-8" />
            </div>
          </button>
        </>
      )}

      {/* Footer / Toolbar */}
      <footer className="absolute bottom-0 left-0 right-0 h-20 bg-black/80 backdrop-blur-lg border-t border-white/5 px-6 flex items-center justify-between z-40">
        <div className="flex-1 hidden md:flex items-center gap-4">
           {manga.pages.slice(Math.max(0, currentPage - 3), Math.min(manga.pages.length, currentPage + 4)).map((p, idx) => {
             const realIdx = manga.pages.indexOf(p);
             return (
               <button 
                 key={realIdx}
                 onClick={() => setCurrentPage(realIdx)}
                 className={cn(
                   "w-10 h-14 rounded-md overflow-hidden border transition-all",
                   realIdx === currentPage ? "border-primary-500 scale-110 ring-4 ring-primary-500/20" : "border-white/10 opacity-40 hover:opacity-100"
                 )}
               >
                 <img src={p.imageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
               </button>
             );
           })}
        </div>

        <div className="flex items-center gap-8 mx-auto md:mx-0">
           <div className="flex items-center gap-4 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
             <button 
              disabled={currentPage === 0}
              onClick={() => setCurrentPage(prev => prev - 1)} 
              className="p-1 hover:text-primary-500 disabled:opacity-30"
             >
               <ChevronLeft />
             </button>
             <span className="text-sm font-display font-medium min-w-[60px] text-center">
               {currentPage + 1} / {manga.pages.length}
             </span>
             <button 
              disabled={currentPage === manga.pages.length - 1}
              onClick={() => setCurrentPage(prev => prev + 1)} 
              className="p-1 hover:text-primary-500 disabled:opacity-30"
             >
               <ChevronRight />
             </button>
           </div>
        </div>

        <div className="flex-1 hidden md:flex justify-end gap-2">
          <button className="px-4 py-2 hover:bg-white/5 rounded-xl text-xs font-bold text-gray-500">AUTOPLAY</button>
          <button className="px-4 py-2 bg-primary-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-primary-500/40">FULLSCREEN</button>
        </div>
      </footer>
    </div>
  );
}
