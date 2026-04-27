import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { motion } from "motion/react";
import { Upload as UploadIcon, X, FileText, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { cn } from "../lib/utils";
import { Manga } from "../types";

export default function Upload() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: true
  } as any);

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0 || !title) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      files.forEach((file) => formData.append("pages", file));

      const response = await fetch("/api/manga/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Upload failed");

      const data = await response.json();
      
      // Transform response to match Manga type
      const newManga: Manga = {
        id: data.id,
        title: data.title,
        uploadDate: data.uploadDate,
        coverUrl: data.pages[0],
        pages: data.pages.map((url: string) => ({ imageUrl: url })),
      };

      // Save to local storage for persistence in demo
      const saved = JSON.parse(localStorage.getItem("chibi_manga") || "[]");
      localStorage.setItem("chibi_manga", JSON.stringify([newManga, ...saved]));

      navigate(`/reader/${newManga.id}`);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Đã có lỗi xảy ra khi tải lên.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-3xl mx-auto"
    >
      <div className="bg-primary-950 border border-primary-900/50 rounded-3xl p-8 shadow-2xl space-y-8">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-primary-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary-500/30">
            <Sparkles className="w-8 h-8 text-primary-500" />
          </div>
          <h1 className="text-3xl font-display font-bold">Thêm Manga Mới</h1>
          <p className="text-gray-400">Tải ảnh truyện lên để AI ChibiScan bắt đầu xử lý</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-primary-400 ml-1">Tên truyện</label>
            <input
              type="text"
              placeholder="Nhập tiêu đề manga (ví dụ: Solo Leveling Ch.1)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-black/40 border border-primary-900/50 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary-500 transition-all font-medium"
            />
          </div>

          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-3xl p-12 transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-4",
              isDragActive ? "border-primary-500 bg-primary-500/10" : "border-primary-900/50 hover:border-primary-800 bg-black/20"
            )}
          >
            <input {...getInputProps()} />
            <div className="w-16 h-16 bg-primary-950 rounded-full flex items-center justify-center border border-primary-900/50">
              <UploadIcon className="w-8 h-8 text-primary-500" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-lg">Kéo và thả ảnh tại đây</p>
              <p className="text-gray-500 text-sm">Hỗ trợ JPG, PNG, WebP</p>
            </div>
          </div>

          {files.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-sm font-bold text-gray-400">{files.length} tệp đã chọn</span>
                <button onClick={() => setFiles([])} className="text-xs text-red-500 hover:underline">Xóa tất cả</button>
              </div>
              <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {files.map((file, idx) => (
                  <div key={idx} className="bg-black/40 border border-primary-900/30 rounded-xl p-3 flex items-center justify-between group">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-10 h-10 bg-primary-950 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-gray-500" />
                      </div>
                      <span className="text-sm truncate font-medium">{file.name}</span>
                    </div>
                    <button onClick={() => removeFile(idx)} className="p-1.5 hover:bg-red-500/20 hover:text-red-500 rounded-lg transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={files.length === 0 || !title || isUploading}
            className="w-full bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:hover:bg-primary-500 text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all transform hover:translate-y-[-2px] active:translate-y-0 shadow-lg shadow-primary-500/20"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Đang xử lý truyện...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Hoàn tất & Bắt đầu đọc</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
