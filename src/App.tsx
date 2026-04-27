/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { Book, Upload as UploadIcon, Home as HomeIcon, Settings } from "lucide-react";
import Home from "./pages/Home";
import Upload from "./pages/Upload";
import Reader from "./pages/Reader";
import { motion, AnimatePresence } from "motion/react";

function Navbar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-primary-950/90 backdrop-blur-md border-t border-primary-900/50 px-6 py-4 flex justify-between items-center md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <Link to="/" className="flex items-center gap-2 text-primary-500 font-display text-xl font-bold">
        <Book className="w-6 h-6" />
        <span>ChibiScan</span>
      </Link>
      <div className="flex gap-8 items-center">
        <Link to="/" className="flex flex-col items-center gap-1 text-gray-400 hover:text-primary-400 transition-colors md:flex-row md:gap-2">
          <HomeIcon className="w-5 h-5" />
          <span className="text-[10px] md:text-sm">Trang chủ</span>
        </Link>
        <Link to="/upload" className="flex flex-col items-center gap-1 text-gray-400 hover:text-primary-400 transition-colors md:flex-row md:gap-2">
          <UploadIcon className="w-5 h-5" />
          <span className="text-[10px] md:text-sm">Tải lên</span>
        </Link>
        <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-primary-400 transition-colors md:flex-row md:gap-2">
          <Settings className="w-5 h-5" />
          <span className="text-[10px] md:text-sm">Cài đặt</span>
        </button>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen pb-24 md:pb-0 md:pt-20">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/reader/:id" element={<Reader />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </BrowserRouter>
  );
}
