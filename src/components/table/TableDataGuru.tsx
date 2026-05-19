import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "../ui/button";
import axios from "axios";
import { FormEdit } from "../form/Guru/FormEdit";
import { Key, ReactElement, JSXElementConstructor, ReactNode, ReactPortal } from "react";

export default function TabelDataGuru({ dataMapel, data, fetchGuru, dataKelas }: any) {
  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus data ini?")) return;
    try {
      await axios.delete(`/api/guru/${id}`);
      alert("Data berhasil dihapus ✅");
      fetchGuru(); // reload data setelah delete
    } catch (err) {
      alert("Gagal menghapus data ❌");
    }
  };
  return (
    <Table>
      <TableHeader className="bg-muted sticky top-0 z-10">
        <TableRow>
          <TableHead className="w-[50px]">No</TableHead>
          <TableHead>NIP/NUPTK</TableHead>
          <TableHead>Nama Lengkap</TableHead>
          <TableHead>Jenis Kelamin</TableHead>
          <TableHead>Mapel</TableHead>
          <TableHead>Jabatan</TableHead>
          <TableHead>Wali Kelas</TableHead>
          <TableHead>Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="**:data-[slot=table-cell]:first:w-8">
        {data.map((g: {
          wali_kelas: ReactNode;
          mapel: ReactNode; id: Key | number | null | undefined; nip: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; nama_lengkap: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; jenis_kelamin: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; jabatan: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; alamat: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined;
        }, index: number) => (
          <TableRow key={g.id}>
            <TableCell>{index + 1}</TableCell>
            <TableCell>{g.nip}</TableCell>
            <TableCell>{g.nama_lengkap}</TableCell>
            <TableCell>{g.jenis_kelamin}</TableCell>
            <TableCell>{g.mapel}</TableCell>
            <TableCell>{g.jabatan}</TableCell>
            <TableCell>{g.wali_kelas}</TableCell>
            <TableCell>
              <div className="flex gap-2">
                <FormEdit dataMapel={dataMapel} dataKelas={dataKelas} onLoad={fetchGuru} data={g}></FormEdit>
                <Button variant="destructive" onClick={() => {
                  if (typeof g.id === "number") handleDelete(g.id);
                }}>Delete</Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
