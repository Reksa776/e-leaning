"use client";
import "@/app/quill.css";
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
// import Materi from "@/components/card/Materi/Materi";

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
  const [modules, setModules] = useState<Module[]>([]);
  const [currentModule, setCurrentModule] = useState<Module | null>(null);
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const { id, moduleId } = params;
  // console.log(id);

  const convertYouTubeLinksToEmbeds = (html: string) => {
    const youtubeRegex = /<a href="(https:\/\/www\.youtube\.com\/embed\/[^"]+)">[^<]*<\/a>/g;
    return html.replace(youtubeRegex, (match, url) => {
      return `<iframe width="560" height="315" src="${url}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    });
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const dataMateri = await axios.get("/api/materi");
      const dataModule = await axios.get("/api/module");
      setMateri(dataMateri.data);
      const filteredModules = dataModule.data.filter((mod: any) => mod.materiId === Number(id));
      setModules(filteredModules);
      setCurrentModule(filteredModules.find((j: { id: number }) => j.id === Number(moduleId)));
    } catch (error) {
      console.error("Gagal load materi:", error);
    } finally {
      setLoading(false);
    }
  };
  // const handleSubmit = async () => {
  //   try {
  //     await axios.post("/api/module", {
  //       materiId: Number(params.id),
  //       title,
  //       content,
  //     });
  //     alert("Modul berhasil disimpan!");
  //     setTitle("");
  //     setContent("");
  //   } catch (error) {}
  // };

  useEffect(() => {
    fetchData();
  }, []);

  const currentIndex = modules.findIndex(m => m.id === Number(moduleId));
  const prevModule = currentIndex > 0 ? modules[currentIndex - 1] : null;
  const nextModule = currentIndex < modules.length - 1 ? modules[currentIndex + 1] : null;

  let subTitle = `Daftar Materi > ${
    materi.find((j: { id: number }) => j.id === Number(id))?.title
  } > `;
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
                <div className="border rounded p-4 mb-6 ">
                  <h2 className="text-xl font-semibold mb-2">{currentModule?.title}</h2>
                  <div
                    className="quill-preview max-w-none"
                    dangerouslySetInnerHTML={{ __html: convertYouTubeLinksToEmbeds(currentModule?.content as string) }}
                  />
                </div>
                <div className="flex justify-between">
                  {(() => {
                    const currentIndex = modules.findIndex(m => m.id === Number(moduleId));
                    const prevModule = currentIndex > 0 ? modules[currentIndex - 1] : null;
                    const nextModule = currentIndex < modules.length - 1 ? modules[currentIndex + 1] : null;
                    return (
                      <>
                        {prevModule ? (
                          <Link href={`/materi/${id}/read/${prevModule.id}`}>
                            <Button variant="outline">Sebelumnya</Button>
                          </Link>
                        ) : (
                          <div></div>
                        )}
                        {nextModule ? (
                          <Link href={`/materi/${id}/read/${nextModule.id}`}>
                            <Button>Selanjutnya</Button>
                          </Link>
                        ) : (
                          <div></div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
