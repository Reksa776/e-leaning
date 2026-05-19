import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "../ui/button";
import axios from "axios";
import {
  Key,
  ReactElement,
  JSXElementConstructor,
  ReactNode,
  ReactPortal,
} from "react";
import { Badge } from "@/components/ui/badge";
import { BadgeCheckIcon, BadgeQuestionMark } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";

export default function TabelModule({ data, fetchData }: any) {
  const { data: session } = useSession();

  // Ambil role dari session
  const role = session?.user?.role || "guest";
  const params = useParams();
  const id = params.id;
  const handleAktif = async (id: number) => {
    if (!confirm("Yakin ingin delete data ini?")) return;
    try {
      await axios.delete(`/api/module/${id}`);
      alert("Data berhasil aktivai ✅");
      fetchData(); // reload data setelah delete
    } catch (err) {
      alert("Gagal aktivai data ❌");
    }
  };
  if (role === "guru") {
    return (
      <Table>
        <TableHeader className="bg-muted sticky top-0 z-10">
          <TableRow>
            <TableHead className="w-[100px]">No</TableHead>
            <TableHead>Judul</TableHead>
            <TableHead>Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="**:data-[slot=table-cell]:first:w-8">
          {data.map(
            (
              g: {
                title: string;
                id: Key | null | undefined;
              },
              index: number
            ) => (
              <TableRow key={g.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{g.title}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Link href={`/materi/${id}/read/${g.id}`}>
                      <Button>Open</Button>
                    </Link>
                    <Link href={`/materi/${id}/edit/${g.id}`}>
                      <Button variant="outline">Edit</Button>
                    </Link>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (typeof g.id === "number") handleAktif(g.id);
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          )}
        </TableBody>
      </Table>
    );
  } else if (role === "siswa") {
    return (
      <Table>
        <TableHeader className="bg-muted sticky top-0 z-10">
          <TableRow>
            <TableHead className="w-[100px]">No</TableHead>
            <TableHead>Judul</TableHead>
            <TableHead>Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="**:data-[slot=table-cell]:first:w-8">
          {data.map(
            (
              g: {
                title: string;
                id: Key | null | undefined;
              },
              index: number
            ) => (
              <TableRow key={g.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{g.title}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Link href={`/materi/${id}/read/${g.id}`}>
                      <Button>Open</Button>
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            )
          )}
        </TableBody>
      </Table>
    );
  }
}
