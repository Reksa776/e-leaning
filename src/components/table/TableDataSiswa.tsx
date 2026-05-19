	"use client"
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
import { FormEdit } from "../form/Siswa/formEdit";
import {
  Key,
  ReactElement,
  JSXElementConstructor,
  ReactNode,
  ReactPortal,
} from "react";

export default function TabelDataSiswa({ data, fetchData, dataKelas }: any) {
  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus data ini?")) return;
    try {
      await axios.delete(`/api/siswa/${id}`);
      alert("Data berhasil dihapus ✅");
      fetchData(); // reload data setelah delete
    } catch (err) {
      alert("Gagal menghapus data ❌");
    }
  };
  return (
    <Table>
      <TableHeader className="bg-muted sticky top-0 z-10">
        <TableRow>
          <TableHead className="w-[100px]">No</TableHead>
          <TableHead>NISN</TableHead>
          <TableHead>Nama Lengkap</TableHead>
          <TableHead>Jenis Kelamin</TableHead>
          <TableHead>Kelas</TableHead>
          <TableHead>Alamat</TableHead>
          <TableHead>Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="**:data-[slot=table-cell]:first:w-8">
        {data.map(
          (
            g: {
              kelas: ReactNode;
              id: Key | number | null | undefined;
              nisn:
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
              nama_lengkap:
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
              jenis_kelamin:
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
              alamat:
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
            },
            index: number
          ) => (
            <TableRow key={g.id}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{g.nisn}</TableCell>
              <TableCell>{g.nama_lengkap}</TableCell>
              <TableCell>{g.jenis_kelamin}</TableCell>
              <TableCell>{g.kelas}</TableCell>
              <TableCell>{g.alamat}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <FormEdit onLoad={fetchData} dataKelas={dataKelas} data={g}></FormEdit>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      if (typeof g.id === "number") handleDelete(g.id);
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
}
