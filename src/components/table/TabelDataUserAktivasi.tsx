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
import { Badge } from "@/components/ui/badge"
import { BadgeCheckIcon, BadgeQuestionMark } from "lucide-react";

export default function TabelDataUserAktivasi({ data, fetchUser }: any) {
  const handleAktif = async (id: number) => {
    if (!confirm("Yakin ingin aktivai data ini?")) return;
    try {
      await axios.put(`/api/user-pengguna/${id}`);
      alert("Data berhasil aktivai ✅");
      fetchUser(); // reload data setelah delete
    } catch (err) {
      alert("Gagal aktivai data ❌");
    }
  };
  return (
    <Table>
      <TableHeader className="bg-muted sticky top-0 z-10">
        <TableRow>
          <TableHead className="w-[100px]">No</TableHead>
          <TableHead>Username</TableHead>
          <TableHead>Nama</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="**:data-[slot=table-cell]:first:w-8">
        {data.map((g: {
          username: ReactNode; id: Key | null | undefined; name: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; status: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; role: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined;
        }, index: number) => (
          <TableRow key={g.id}>
            <TableCell>{index + 1}</TableCell>
            <TableCell>{g.username}</TableCell>
            <TableCell>{g.name}</TableCell>
            <TableCell>{g.role}</TableCell>
            <TableCell>
              {g.status === "pending" ? (
                <Badge variant="outline">
                  <BadgeQuestionMark />
                  {g.status}
                </Badge>
              ) : (
                <Badge
                  variant="secondary"
                  className="bg-blue-500 text-white dark:bg-blue-600"
                >
                  <BadgeCheckIcon />
                  {g.status}
                </Badge>

              )}
            </TableCell>
            <TableCell>
              <div className="flex gap-2">
                <Button onClick={() => {
                  if (typeof g.id === "number") handleAktif(g.id);
                }}>Aktivasi</Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
