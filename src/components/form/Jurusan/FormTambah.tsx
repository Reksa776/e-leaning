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
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import axios from "axios";

export function FormTambah({ onLoad, }: any) {
  const [jurusan, setJurusan] = useState("");
  const [open, setOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post("/api/jurusan", {
        jurusan,
      });
      setJurusan("");
      onLoad();
      setOpen(false);
      alert("Data berhasil ditambahkan ✅");
    } catch (err) {
      alert("Gagal menambahkan data ❌");
    }
  };
  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>Tambah Data</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Tambah Data Jurusan</DialogTitle>
              <DialogDescription>
                Pastikan tidak ada data duplikat
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-3">
                <Label htmlFor="jurusan">Jurusan</Label>
                <Input
                  id="jurusan"
                  name="jurusan"
                  type="text"
                  placeholder="Contoh: Teknik Jaringan Komputer"
                  value={jurusan}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setJurusan(e.target.value)
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Tambah</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
