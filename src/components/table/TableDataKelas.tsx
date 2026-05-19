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
import { FormEdit } from "../form/Kelas/FormEdit";
import {
  Key,
  ReactElement,
  JSXElementConstructor,
  ReactNode,
  ReactPortal,
} from "react";

export default function TableDataKelas({
  dataJurusan,
  dataGuru,
  data,
  fetchData,
}: any) {
  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus data ini?")) return;
    try {
      await axios.delete(`/api/kelas/${id}`);
      alert("Data berhasil dihapus ✅");
      
      fetchData(); // reload data setelah delete
    } catch (err) {
      alert("Gagal menghapus data ❌");
      console.log(err);
      
    }
  };
  const getNamaJurusan = (jurusanId: number) => {
    const jurusan = dataJurusan.find((j: { id: number }) => j.id === jurusanId);
    return jurusan?.jurusan ?? "-";
  };
  return (
    <Table>
      <TableHeader className="bg-muted sticky top-0 z-10">
        <TableRow>
          <TableHead className="w-[100px]">No</TableHead>
          <TableHead>Kode Kelas</TableHead>
          <TableHead>Jurusan</TableHead>
          <TableHead>Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="**:data-[slot=table-cell]:first:w-8">
        {data.map(
          (
            g: {
              id: Key | null | undefined;
              kode_kelas:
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
              jurusanId:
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
              wali_kelas:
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
              <TableCell>{g.kode_kelas}</TableCell>
              <TableCell>
                {typeof g.jurusanId === "number"
                  ? getNamaJurusan(g.jurusanId)
                  : "-"}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <FormEdit
                    dataJurusan={dataJurusan}
                    dataGuru={dataGuru}
                    onLoad={fetchData}
                    data={g}
                  ></FormEdit>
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
