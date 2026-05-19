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
import { useState } from "react";
import axios from "axios";

export function FormEdit({ onLoad, data}: any) {
  const [mapel, setMapel] = useState(data.mapel);
  const [open, setOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put(`/api/mapel/${data.id}`, {
        mapel,
      });
      setMapel(mapel);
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
          <Button>Edit</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Edit Data Mapel</DialogTitle>
              <DialogDescription>
                Pastikan tidak ada data duplikat
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-3">
                <Label htmlFor="Mapel">Mapel</Label>
                <Input
                  id="Mapel"
                  name="Mapel"
                  type="text"
                  placeholder="Contoh: Informatika"
                  value={mapel}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setMapel(e.target.value)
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
