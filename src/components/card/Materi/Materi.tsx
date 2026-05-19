import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ReactElement,
  JSXElementConstructor,
  ReactNode,
  ReactPortal,
  Key,
} from "react";
import { FormEdit } from "@/components/form/Materi/FormEdit";
import axios from "axios";
import Link from "next/link";
import { useSession } from "next-auth/react";
export default function Materi({ data, fetchMateri, dataKelas }: any) {
  const { data: session } = useSession();

  // Ambil role dari session
  const role = session?.user?.role || "guest";
  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus Materi ini?")) return;
    try {
      await axios.delete(`/api/materi/${id}`);
      alert("Materi berhasil dihapus ✅");
      fetchMateri(); // reload data setelah delete
    } catch (err) {
      alert("Gagal menghapus Materi ❌");
    }
  };
  if (role === "guru") {
    return (
      <>
        {data.map(
          (
            g: {
              id: Key | null | undefined;
              image: any;
              title:
              | string
              | number
              | bigint
              | boolean
              | ReactElement<unknown, string | JSXElementConstructor<any>>
              | Iterable<ReactNode>
              | ReactPortal
              | Promise<
                | string
                | number
                | bigint
                | boolean
                | ReactPortal
                | ReactElement<unknown, string | JSXElementConstructor<any>>
                | Iterable<ReactNode>
                | null
                | undefined
              >
              | null
              | undefined;
              description:
              | string
              | number
              | bigint
              | boolean
              | ReactElement<unknown, string | JSXElementConstructor<any>>
              | Iterable<ReactNode>
              | ReactPortal
              | Promise<
                | string
                | number
                | bigint
                | boolean
                | ReactPortal
                | ReactElement<unknown, string | JSXElementConstructor<any>>
                | Iterable<ReactNode>
                | null
                | undefined
              >
              | null
              | undefined;
              kelas: any;
            },
            index: any
          ) => (
            <Card key={g.id}>
              <CardHeader>
                <div className="w-full md:h-30 h-40 flex items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                  <img
                    src={`.${g.image}`}
                    alt={String(g.title)}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <CardTitle>{g.title}</CardTitle>
                <CardDescription>{g.description}</CardDescription>
              </CardHeader>
              <CardFooter className="flex justify-start flex-wrap md:justify-start gap-1 px-5 ">
                <Link href={`/materi/${g.id}`}>
                  <Button className="w-fit">Open</Button>
                </Link>
                <FormEdit onLoad={fetchMateri} data={g} dataKelas={dataKelas}></FormEdit>
                <Button
                  variant="destructive"
                  className="w-fit"
                  onClick={() => {
                    if (typeof g.id === "number") handleDelete(g.id);
                  }}
                >
                  Delete
                </Button>
              </CardFooter>
            </Card>
          )
        )}
      </>
    );
  } else if (role === "siswa") {
    return (
      <>
        {data.map(
          (
            g: {
              id: Key | null | undefined;
              image: any;
              title: ReactNode;
              description: ReactNode;
              kelas: string | string[];
            },
            index: any
          ) => (
            <Card key={g.id}>
              <CardHeader>
                <div className="w-full md:h-30 h-40 flex items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                  <img
                    src={`.${g.image}`}
                    alt={String(g.title)}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <CardTitle>{g.title}</CardTitle>
                <CardDescription>{g.description}</CardDescription>
                <div className="text-sm text-muted-foreground mt-2">
                  Kelas: {Array.isArray(g.kelas) ? g.kelas.join(', ') : g.kelas}
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {Array.isArray(g.kelas) && g.kelas.map((kelas: string, idx: number) => (
                    <Badge key={idx} variant="secondary">{kelas}</Badge>
                  ))}
                </div>
              </CardHeader>
              <CardFooter className="flex justify-start flex-wrap md:justify-start gap-1 px-5 ">
                <Link href={`/materi/${g.id}`}>
                  <Button className="w-fit">Open</Button>
                </Link>
              </CardFooter>
            </Card>
          )
        )}
      </>
    );
  }
}
