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
import { Textarea } from "@/components/ui/textarea";
import axios from "axios";
import { useState } from "react";

export function FormEdit({ dataMapel, onLoad, dataKelas, data }: any) {
  const [nip, setNip] = useState(data.nip || "");
  const [nama, setNama] = useState(data.nama_lengkap || "");
  const [gender, setGender] = useState(data.jenis_kelamin || "");
  const [mapel, setMapel] = useState(data.mapel || "");
  const [jabatan, setJabatan] = useState(data.jabatan || "");
  const [alamat, setAlamat] = useState(data.alamat || "");
  const [waliKelas, setWaliKelas] = useState(data.wali_kelas || "");
  const [selectedKelas, setSelectedKelas] = useState<string[]>(
    Array.isArray(data.kelas_yang_diajarkan)
      ? data.kelas_yang_diajarkan
      : data.kelas_yang_diajarkan
      ? data.kelas_yang_diajarkan.split(",")
      : []
  );

  const [open, setOpen] = useState(false);
  const [currentValue, setCurrentValue] = useState("");

  // Menangani perubahan pilihan kelas
  const handleSelectChange = (value: string) => {
    const kelas = dataKelas.find((k: { id: any }) => k.id.toString() === value);
    if (kelas && !selectedKelas.includes(kelas.kode_kelas)) {
      setSelectedKelas([...selectedKelas, kelas.kode_kelas]);
      setCurrentValue("");
    }
  };

  // Hapus kelas dari daftar terpilih
  const removeKelas = (kode: string) => {
    setSelectedKelas(selectedKelas.filter((k) => k !== kode));
  };

  // Filter kelas yang belum dipilih
  const availableKelas = dataKelas.filter(
    (kelas: any) => !selectedKelas.includes(kelas.kode_kelas)
  );

  // Submit perubahan data
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put(`/api/guru/${data.id}`, {
        nip,
        nama_lengkap: nama,
        jenis_kelamin: gender,
        mapel,
        kelas_yang_diajarkan: selectedKelas,
        wali_kelas: waliKelas,
        jabatan,
        alamat,
      });
      onLoad();
      setOpen(false);
      alert("Data berhasil diperbarui ✅");
    } catch (err) {
      alert("Gagal memperbarui data ❌");
      console.error(err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" className="w-fit sm:w-auto">
          Edit
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px] px-4 sm:px-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl">
              Edit Data Guru
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              Perbarui data guru sesuai kebutuhan.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* NIP */}
            <div className="grid gap-2">
              <Label htmlFor="nip">NIP/NUPTK</Label>
              <Input
                id="nip"
                type="text"
                value={nip}
                onChange={(e) => setNip(e.target.value)}
              />
            </div>

            {/* Nama Lengkap */}
            <div className="grid gap-2">
              <Label htmlFor="nama_lengkap">Nama Lengkap</Label>
              <Input
                id="nama_lengkap"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
              />
            </div>

            {/* Jenis Kelamin */}
            <div className="grid gap-2">
              <Label htmlFor="jenis_kelamin">Jenis Kelamin</Label>
              <Select
                value={gender}
                onValueChange={(value) => setGender(value)}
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

            {/* Mapel */}
            <div className="grid gap-2">
              <Label htmlFor="mapel">Mapel</Label>
              <Select value={mapel} onValueChange={(value) => setMapel(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="-- Pilih Mapel --" />
                </SelectTrigger>
                <SelectContent>
                  {dataMapel.map((d: any) => (
                    <SelectItem key={d.id} value={String(d.mapel ?? "")}>
                      {String(d.mapel ?? "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Kelas yang diajarkan */}
            <div className="grid col-span-1 sm:col-span-2 gap-2">
              <Label htmlFor="kelas">Kelas yang diajarkan</Label>
              <div className="border rounded-lg p-2 space-y-2">
                {selectedKelas.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedKelas.map((kode) => (
                      <div
                        key={kode}
                        className="flex items-center gap-2 bg-popover px-3 py-1 rounded-full text-sm"
                      >
                        <span className="font-medium">{kode}</span>
                        <button
                          type="button"
                          onClick={() => removeKelas(kode)}
                          className="text-gray-500 hover:text-red-500"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <Select
                  value={currentValue}
                  onValueChange={handleSelectChange}
                >
                  <SelectTrigger className="w-full border h-10">
                    <SelectValue placeholder="Pilih kelas..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableKelas.length > 0 ? (
                      availableKelas.map((kelas: any) => (
                        <SelectItem key={kelas.id} value={kelas.id.toString()}>
                          <div className="flex flex-col">
                            <span className="font-semibold">
                              {kelas.kode_kelas}
                            </span>
                            <span className="text-xs text-gray-500">
                              {kelas.jurusan}
                            </span>
                          </div>
                        </SelectItem>
                      ))
                    ) : (
                      <div className="px-2 py-6 text-center text-sm text-gray-500">
                        Semua kelas sudah dipilih
                      </div>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Wali Kelas */}
            <div className="grid col-span-1 sm:col-span-2 gap-2">
              <Label htmlFor="waliKelas">Wali Kelas</Label>
              <Select
                value={waliKelas}
                onValueChange={(value) => setWaliKelas(value)}
              >
                <SelectTrigger className="w-full sm:w-auto">
                  <SelectValue placeholder="-- Pilih Wali Kelas --" />
                </SelectTrigger>
                <SelectContent>
                  {dataKelas.map((d: any) => (
                    <SelectItem
                      key={d.id}
                      value={String(d.kode_kelas ?? "")}
                    >
                      {String(d.kode_kelas ?? "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Jabatan */}
            <div className="grid col-span-1 sm:col-span-2 gap-2">
              <Label htmlFor="jabatan">Jabatan</Label>
              <Input
                id="jabatan"
                type="text"
                value={jabatan}
                onChange={(e) => setJabatan(e.target.value)}
              />
            </div>

            {/* Alamat */}
            <div className="grid col-span-1 sm:col-span-2 gap-2">
              <Label htmlFor="alamat">Alamat</Label>
              <Textarea
                id="alamat"
                className="w-full min-h-[80px]"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2 pt-4">
            <DialogClose asChild>
              <Button variant="outline" className="w-full sm:w-auto">
                Batal
              </Button>
            </DialogClose>
            <Button type="submit" className="w-full sm:w-auto">
              Simpan Perubahan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
