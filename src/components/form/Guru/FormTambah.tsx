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
import { Key, useState } from "react";

export function FormTambah({ dataMapel, onLoad, dataKelas }: any) {
  const [nip, setNip] = useState("");
  const [nama, setNama] = useState("");
  const [gender, setGender] = useState("");
  const [mapel, setMapel] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [alamat, setAlamat] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedKelas, setSelectedKelas] = useState<any[]>([]);
  const [currentValue, setCurrentValue] = useState("");
  const [kodeKelas, setKodeKelas] = useState("");

  const handleSelectChange = (value: string) => {
    const kelas = dataKelas.find((k: { id: { toString: () => string; }; }) => k.id.toString() === value);
    if (kelas && !selectedKelas.includes(kelas.kode_kelas)) {
      setSelectedKelas([...selectedKelas, kelas.kode_kelas]);
      setCurrentValue("");
    }
  };

  const removeKelas = (kode: string) => {
    setSelectedKelas(selectedKelas.filter((k) => k !== kode));
  };

  const availableKelas = dataKelas.filter(
    (kelas: any) => !selectedKelas.find((k) => k.id === kelas.id)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post("/api/guru", {
        nip,
        nama_lengkap: nama,
        jenis_kelamin: gender,
        mapel,
        kelas_yang_diajarkan: selectedKelas,
        wali_kelas: kodeKelas,
        jabatan,
        alamat,
      });
      setNip("");
      setNama("");
      setGender("");
      setMapel("");
      setSelectedKelas([]);
      setKodeKelas("")
      setJabatan("");
      setAlamat("");
      onLoad();
      setOpen(false);
      alert("Data berhasil ditambahkan ✅");
    } catch (err) {
      alert("Gagal menambahkan data ❌");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-fit sm:w-auto">Tambah Data</Button>
      </DialogTrigger>

      {/* Konten dialog dibuat bisa scroll dan nyaman di layar kecil */}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px] px-4 sm:px-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl">
              Tambah Data Guru
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              Pastikan data sesuai dengan yang asli
            </DialogDescription>
          </DialogHeader>

          {/* FORM GRID RESPONSIF */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* NIP */}
            <div className="grid gap-2">
              <Label htmlFor="nip">NIP/NUPTK</Label>
              <Input
                id="nip"
                type="text"
                placeholder="NIP/NUPTK"
                className="w-full sm:w-auto"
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
                placeholder="Nama Lengkap"
                className="w-full sm:w-auto"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
              />
            </div>

            {/* Jenis Kelamin */}
            <div className="grid gap-2">
              <Label htmlFor="jenis_kelamin">Jenis Kelamin</Label>
              <Select
                onValueChange={(value) => setGender(value)}
                defaultValue={gender}
              >
                <SelectTrigger className="w-full sm:w-auto">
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
              <Select
                onValueChange={(value) => setMapel(value)}
                defaultValue={mapel}
              >
                <SelectTrigger className="w-full sm:w-auto">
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

            {/* Kelas */}
            <div className="grid col-span-1 sm:col-span-2 gap-2">
              <Label htmlFor="kelas">Kelas</Label>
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
            <div className="grid col-span-1 sm:col-span-2 gap-2">
              <Label htmlFor="waliKelas">Wali Kelas</Label>
              <Select
                name="waliKelas"
                onValueChange={(value) => setKodeKelas(value)}
                defaultValue={kodeKelas}
              >
                <SelectTrigger className="w-full sm:w-auto">
                  <SelectValue placeholder="-- Pilih Wali Kelas --" />
                </SelectTrigger>
                <SelectContent>
                  {dataKelas.map((d: { id: Key | null | undefined; kode_kelas: any }) => (
                    <SelectItem key={d.id} value={String(d.kode_kelas ?? '')}>
                      {String(d.kode_kelas ?? '')}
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
                placeholder="Jabatan"
                className="w-full"
                value={jabatan}
                onChange={(e) => setJabatan(e.target.value)}
              />
            </div>

            {/* Alamat */}
            <div className="grid col-span-1 sm:col-span-2 gap-2">
              <Label htmlFor="alamat">Alamat</Label>
              <Textarea
                id="alamat"
                placeholder="Alamat lengkap..."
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
              Tambah
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
