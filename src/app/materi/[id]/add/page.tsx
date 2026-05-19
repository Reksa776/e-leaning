"use client";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import Link from "next/link";
import { useParams } from "next/navigation";

// import { FormTambah } from "@/components/form/Materi/FormTambah"
import axios from "axios";
import { useEffect, useState } from "react";
import { ArrowLeftIcon } from "lucide-react";
import Editor from "@/components/Editor";
import { Input } from "@/components/ui/input";
// import Materi from "@/components/card/Materi/Materi";

interface Materi {
  id: number;
  title: string;
  description: string;
  image: string;
}

export default function Page() {
  const [materi, setMateri] = useState<Materi[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const id = params.id;
  // console.log(id);

  const fetchData = async () => {
    try {
      setLoading(true);
      const dataMateri = await axios.get("/api/materi");
      setMateri(dataMateri.data);
    } catch (error) {
      console.error("Gagal load materi:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleSubmit = async () => {
    try {
      await axios.post("/api/module", {
        materiId: Number(params.id),
        title,
        content,
      });
      alert("Modul berhasil disimpan!");
      setTitle("");
      setContent("");
    } catch (error) {}
  };

  useEffect(() => {
    fetchData();
  }, []);
  let subTitle = `Daftar Materi > ${
    materi.find((j: { id: number }) => j.id === Number(id))?.title
  } > add`;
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
              {/* <div className="w-full px-4 lg:px-6">
                <div> */}
              {/* <FormTambah dataMateri={materi} onLoad={fetchData}></FormTambah> */}
              {/* </div>
              </div> */}
              <div className="px-4 lg:px-6">
                {/* <Materi fetchMateri={fetchData} data={materi}></Materi> */}
                <div className="w-full flex flex-col gap-2">
                  <h1 className="text-2xl font-bold mb-4">👨‍🏫 Tambah Modul</h1>
                  <Input
                    type="text"
                    placeholder="Judul Modul"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                  {/* <input
                    type="text"
                    className="w-auto border rounded p-2 mb-4"
                    placeholder="Judul Modul"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  /> */}
                  <Editor value={content} onChange={setContent} />
                  <button
                    onClick={handleSubmit}
                    className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
                  >
                    Simpan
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
