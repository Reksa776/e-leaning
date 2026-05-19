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
import { useState, useEffect } from "react";
import axios from "axios";
import imageCompression from "browser-image-compression";

export function FormEdit({ onLoad, data, dataKelas }: any) {
  const [title, setTitle] = useState(data.title || "");
  const [deskripsi, setDeskripsi] = useState(data.description || "");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(data.image || null); // preview dari data awal
  const [open, setOpen] = useState(false);
  const [currentValue, setCurrentValue] = useState("");
  
  useEffect(() => {
    // update state saat data berubah
    setTitle(data.title || "");
    setDeskripsi(data.description || "");
    setPreview(data.image || null);
    setImage(null);
    setSelectedKelas(normalizeKelas(data.kelas));
  }, [data]);
  
  const normalizeKelas = (kelas: any) => {
    if (Array.isArray(kelas)) return kelas;
    if (typeof kelas === "string") return [kelas];
    return [];
  };
  
  const [selectedKelas, setSelectedKelas] = useState<string[]>(
    normalizeKelas(data.kelas),
  );
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImage(file);

    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSelectChange = (value: string) => {
    const kelas = dataKelas.find(
      (k: { id: { toString: () => string } }) => k.id.toString() === value,
    );
    if (kelas && !selectedKelas.includes(kelas.kode_kelas)) {
      setSelectedKelas([...selectedKelas, kelas.kode_kelas]);
      setCurrentValue("");
    }
  };

  const removeKelas = (kode: string) => {
    setSelectedKelas(selectedKelas.filter((k) => k !== kode));
  };

  const availableKelas = dataKelas
    ? dataKelas.filter(
        (kelas: any) => !selectedKelas.includes(kelas.kode_kelas),
      )
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let base64Image = null;

      if (image) {
        const compressedFile = await imageCompression(image, {
          maxSizeMB: 0.25,
          maxWidthOrHeight: 1024,
          useWebWorker: true,
        });

        base64Image = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(compressedFile);
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
        });
      }

      await axios.put(`/api/materi/${data.id}`, {
        title,
        deskripsi,
        kelas: selectedKelas,
        image: base64Image, // null jika tidak diganti
      });

      setImage(null);
      onLoad();
      setOpen(false);
      alert("Data berhasil diupdate ✅");
    } catch (err) {
      console.error(err);
      alert("Gagal mengupdate data ❌");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Edit</Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Edit Daftar Materi</DialogTitle>
            <DialogDescription>
              Pastikan tidak ada data duplikat
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="Title">Title</Label>
              <Input
                id="Title"
                type="text"
                placeholder="example: Web Developer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="grid gap-3">
              <Label htmlFor="Deskripsi">Deskripsi</Label>
              <Textarea
                id="Deskripsi"
                placeholder="example: Learning Web Developer"
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                className="min-h-[100px] resize-none"
              />
            </div>
            <div className="grid col-span-1 gap-2">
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
                <Select value={currentValue} onValueChange={handleSelectChange}>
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

            <div className="grid gap-3">
              <Label htmlFor="picture">Picture</Label>
              <Input
                id="picture"
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                onChange={handleFileChange}
              />
              {preview && (
                <img
                  src={preview}
                  alt="Preview"
                  className="mt-2 rounded-md border h-32 w-32 object-cover"
                />
              )}
            </div>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Update</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
