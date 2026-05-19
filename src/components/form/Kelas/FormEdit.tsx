"use client";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Key, useState } from "react";
import axios from "axios";
import { Textarea } from "@/components/ui/textarea";

export function FormEdit({ dataJurusan, dataGuru, onLoad, data}: any) {
  const [kodeKelas, setKodeKelas] = useState(data.kode_kelas);
  const [jurusanId, setJurusanId] = useState(data.jurusan);
  const [open, setOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put(`/api/kelas/${data.id}`, {
        kode_kelas: kodeKelas,
        jurusanId: Number(jurusanId),
      });
      setKodeKelas(kodeKelas);
      setJurusanId(jurusanId);
      onLoad();
      setOpen(false);
      alert("Data berhasil diedit ✅");
    } catch (err) {
      alert("Gagal menambahkan data ❌");
      console.log(err);
      
    }
  };
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="secondary">Edit</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Edit Data Guru</DialogTitle>
              <DialogDescription>
                Pastikan data sesuai dengan yang asli
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-3">
                <Label htmlFor="kodeKelas">Kode Kelas</Label>
                <Input
                  id="kodeKelas"
                  name="kodeKelas"
                  type="text"
                  placeholder="contoh: TKJ-1"
                  value={kodeKelas}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setKodeKelas(e.target.value)
                  }
                />
              </div>
              <div className="grid w-full gap-3">
                <Label htmlFor="jurusan">Jurusan</Label>
                <Select
                  name="jurusan"
                  onValueChange={(value) => setJurusanId(value)}
                  defaultValue={jurusanId}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="-- Pilih Jurusan --" />
                  </SelectTrigger>
                  <SelectContent>
                    {dataJurusan.map((d: { id: Key | null | undefined; jurusan: any }) => (
                      <SelectItem key={d.id} value={String(d.id ?? '')}>
                        {String(d.jurusan ?? '')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Edit</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
