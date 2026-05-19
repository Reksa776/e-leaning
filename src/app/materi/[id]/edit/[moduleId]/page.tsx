"use client";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import axios from "axios";
import { useEffect, useState } from "react";
import { ArrowLeftIcon } from "lucide-react";
import Editor from "@/components/Editor";
import { Input } from "@/components/ui/input";

interface Materi {
  id: number;
  title: string;
  description: string;
  image: string;
}
interface Module {
  id: number;
  title: string;
  content: string;
}

export default function Page() {
  const [materi, setMateri] = useState<Materi[]>([]);
  const [module, setModule] = useState<Module | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const router = useRouter();
  const { id, moduleId } = params;

  const convertYouTubeLinksToEmbeds = (html: string) => {
    const youtubeRegex = /<a href="(https:\/\/www\.youtube\.com\/embed\/[^"]+)">[^<]*<\/a>/g;
    return html.replace(youtubeRegex, (match, url) => {
      return `<iframe width="560" height="315" src="${url}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    });
  };

  const reverseConvertYouTubeEmbedsToLinks = (html: string) => {
    const iframeRegex = /<iframe[^>]*src="(https:\/\/www\.youtube\.com\/embed\/[^"]+)"[^>]*><\/iframe>/g;
    return html.replace(iframeRegex, (match, url) => {
      return `<a href="${url}">${url}</a>`;
    });
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const dataMateri = await axios.get("/api/materi");
      const dataModule = await axios.get(`/api/module/${moduleId}`);
      setMateri(dataMateri.data);
      setModule(dataModule.data);
      setTitle(dataModule.data.title);
      setContent(convertYouTubeLinksToEmbeds(dataModule.data.content));
    } catch (error) {
      console.error("Gagal load data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      await axios.put(`/api/module/${moduleId}`, {
        title,
        content: reverseConvertYouTubeEmbedsToLinks(content),
      });
      alert("Modul berhasil diperbarui!");
      router.push(`/materi/${id}`);
    } catch (error) {
      console.error("Gagal update modul:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  let subTitle = `Daftar Materi > ${
    materi.find((j: { id: number }) => j.id === Number(id))?.title
  } > Edit Modul`;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Memuat data materi...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <Link href={`/materi/${id}`}>
                  <Button variant="link" className="w-fit sm:w-auto">
                    <ArrowLeftIcon />
                    Kembali
                  </Button>
                </Link>
                <div className="font-semibold text-2xl">{subTitle}</div>
              </div>
              <div className="px-4 lg:px-6">
                <div className="w-full flex flex-col gap-2">
                  <h1 className="text-2xl font-bold mb-4">✏️ Edit Modul</h1>
                  <Input
                    type="text"
                    placeholder="Judul Modul"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                  <Editor value={content} onChange={setContent} />
                  <button
                    onClick={handleSubmit}
                    className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
                  >
                    Perbarui
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
