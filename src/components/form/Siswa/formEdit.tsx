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

export function FormEdit({ onLoad, data, dataKelas }: any) {
  const [nisn, setNisn] = useState(data.nisn);
  const [nama, setNama] = useState(data.nama_lengkap);
  const [gender, setGender] = useState(data.jenis_kelamin);
  const [kelas, setKelas] = useState(data.kelas);
  const [alamat, setAlamat] = useState(data.alamat);
  const [open, setOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put(`/api/siswa/${data.id}`, {
        nisn,
        nama_lengkap: nama,
        jenis_kelamin: gender,
        kelas,
        alamat,
      });
      setNisn(nisn);
      setNama(nama);
      setGender(gender);
      setAlamat(alamat);
      setKelas(kelas)
      onLoad();
      setOpen(false);
      alert("Data berhasil diedit ✅");
    } catch (err) {
      alert("Gagal menambahkan data ❌");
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
              <DialogTitle>Edit Data Siswa</DialogTitle>
              <DialogDescription>
                Pastikan data sesuai dengan yang asli
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-3">
                <Label htmlFor="nisn">NISN</Label>
                <Input
                  id="nisn"
                  name="nisn"
                  type="text"
                  placeholder="NISN"
                  value={nisn}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNisn(e.target.value)
                  }
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="nama_lengkap">Nama Lengkap</Label>
                <Input
                  id="nama_lengkap"
                  name="nama_lengkap"
                  type="text"
                  placeholder="Nama Lengkap"
                  value={nama}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNama(e.target.value)
                  }
                />
              </div>
              <div className="grid w-full gap-3">
                <Label htmlFor="jenis_kelamin">Jenis Kelamin</Label>
                <Select
                  name="jenis_kelamin"
                  onValueChange={(value) => setGender(value)}
                  defaultValue={gender}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="-- Pilih Jenis Kelamin --" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Laki Laki">Laki Laki</SelectItem>
                    <SelectItem value="Perempuan">Perempuan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid w-full gap-3">
                <Label htmlFor="Kelas">Kelas</Label>
                <Select
                  name="Kelas"
                  onValueChange={(value) => setKelas(value)}
                  defaultValue={kelas}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="-- Pilih Kelas --" />
                  </SelectTrigger>
                  <SelectContent>
                    {dataKelas.map(
                      (d: { id: Key | null | undefined; kode_kelas: any }) => (
                        <SelectItem key={d.id} value={String(d.kode_kelas ?? "")}>
                          {String(d.kode_kelas ?? "")}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="alamat">Alamat</Label>
                <Textarea
                  id="alamat"
                  name="alamat"
                  placeholder="Alamat"
                  value={alamat}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setAlamat(e.target.value)
                  }
                />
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
