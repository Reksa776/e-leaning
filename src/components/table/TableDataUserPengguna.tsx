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
import { Key, ReactElement, JSXElementConstructor, ReactNode, ReactPortal } from "react";

export default function TabelDataUserPengguna({ data, fetchUser }: any) {
  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus data ini?")) return;
    try {
      await axios.delete(`/api/user-pengguna/${id}`);
      alert("Data berhasil dihapus ✅");
      fetchUser(); // reload data setelah delete
    } catch (err) {
      alert("Gagal menghapus data ❌");
    }
  };
  return (
    <Table>
      <TableHeader className="bg-muted sticky top-0 z-10">
        <TableRow>
          <TableHead className="w-[100px]">No</TableHead>
          <TableHead>Nama</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="**:data-[slot=table-cell]:first:w-8">
        {data.map((g: { id: Key | null | undefined; name: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; role: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; }, index: number) => (
          <TableRow key={g.id}>
            <TableCell>{index + 1}</TableCell>
            <TableCell>{g.name}</TableCell>
            <TableCell>{g.role}</TableCell>
            <TableCell>
              {g.role === "admin" ? (
                null
              ) : (
                <div className="flex gap-2">
                  <Button variant="destructive" onClick={() => {
                    if (typeof g.id === "number") handleDelete(g.id);
                  }}>Delete</Button>
                </div>
                
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
