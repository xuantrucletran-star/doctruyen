import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Play, Clock, Star } from "lucide-react";
import { Manga } from "../types";

export default function Home() {
  const [recentManga, setRecentManga] = useState<Manga[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("chibi_manga");
    if (saved) {
      setRecentManga(JSON.parse(saved));
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-12"
    >
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-primary-950 p-8 md:p-16 flex flex-col md:flex-row items-center gap-12 border border-primary-900/50 shadow-2xl">
        <div className="flex-1 space-y-6 text-center md:text-left z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-block px-4 py-1.5 bg-primary-500/20 text-primary-400 rounded-full text-sm font-medium border border-primary-500/30"
          >
            AI Manga Translator v1.0
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-display font-bold leading-tight">
            Đọc Manga Với <br />
            <span className="text-primary-500">Chất Lượng Scan</span> Phóng Tác
          </h1>
          <p className="text-gray-400 text-lg max-w-xl">
            Tất cả truyện tiếng Anh đều có thể dịch sang Tiếng Việt ngay lập tức.
            Tự nhiên như người dịch, giữ trọn cảm xúc nhân vật.
          </p>
          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
            <Link
              to="/upload"
              className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-primary-500/20"
            >
              <Play className="w-5 h-5 fill-current" />
              Bắt đầu dịch ngay
            </Link>
          </div>
        </div>
        <div className="relative w-full max-w-sm md:max-w-md aspect-square flex items-center justify-center">
          {/* Decorative elements instead of missing mascot image */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-transparent rounded-full blur-3xl animate-pulse" />
          <div className="relative bg-primary-900/40 border-4 border-primary-800 rounded-3xl p-8 flex flex-col items-center justify-center gap-4 text-center">
            <div className="w-24 h-24 bg-primary-500 rounded-full flex items-center justify-center text-4xl">✨</div>
            <p className="font-display text-xl font-bold italic text-primary-400">"Senpai, hãy để em dịch cho!"</p>
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold flex items-center gap-2">
            <Clock className="w-6 h-6 text-primary-500" />
            Vừa xem gần đây
          </h2>
          {recentManga.length > 0 && (
             <button 
              onClick={() => {
                localStorage.removeItem("chibi_manga");
                setRecentManga([]);
              }}
              className="text-sm text-gray-500 hover:text-red-400"
            >
              Xóa tất cả
            </button>
          )}
        </div>

        {recentManga.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {recentManga.map((manga) => (
              <Link
                key={manga.id}
                to={`/reader/${manga.id}`}
                className="group space-y-3"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-primary-900/30 bg-primary-950 transition-all group-hover:border-primary-500 group-hover:shadow-[0_0_20px_rgba(193,122,47,0.3)]">
                  <img
                    src={manga.coverUrl}
                    alt={manga.title}
                    className="h-full w-full object-cover transition-transform group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[10px] font-bold text-primary-400">
                    {manga.pages.length} PAGES
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold truncate group-hover:text-primary-400 transition-colors">
                    {manga.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                    <span>AI Translated</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-primary-950/30 rounded-3xl border border-dashed border-primary-900/50">
            <div className="text-6xl mb-4">📖</div>
            <p className="text-gray-500">Chưa có truyện nào trong thư viện.</p>
            <Link to="/upload" className="text-primary-500 font-bold hover:underline mt-2 inline-block">
              Tải lên truyện của bạn
            </Link>
          </div>
        )}
      </section>
    </motion.div>
  );
}
