"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

export default function Editor({ value, onChange }: any) {
  const [modules, setModules] = useState<any>(null);

  useEffect(() => {
    // Pastikan kode ini hanya jalan di browser
    (async () => {
      const Quill = (await import("react-quill-new")).default;
      const ImageResize = (await import("quill-image-resize-module-react")).default;

      // ✅ Register hanya sekali
      if ((window as any)._quillImageResizeRegistered !== true) {
        (Quill as any).Quill.register("modules/imageResize", ImageResize);
        (window as any)._quillImageResizeRegistered = true;
      }

      setModules({
        toolbar: [
          [{ font: [] }, { size: [] }],
          ["bold", "italic", "underline", "strike"],
          [{ color: [] }, { background: [] }],
          [{ align: [] }],
          ["blockquote", "code-block"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["link", "image", "video"],
          ["clean"],
        ],
        imageResize: {
          parchment: (Quill as any).Quill.import("parchment"),
          modules: ["Resize", "DisplaySize", "Toolbar"],
        },
      });
    })();
  }, []);

  if (!modules) return null;

  return (
    <div
      className={`rounded-md border transition-colors ${
        typeof window !== "undefined" &&
        document.documentElement.classList.contains("dark")
          ? "border-gray-700 bg-black text-gray-100"
          : "border-gray-200 bg-white text-gray-800"
      }`}
    >
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        placeholder="Tulis sesuatu di sini..."
      />
    </div>
  );
}
