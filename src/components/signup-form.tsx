"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    role: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ✅ Fungsi handleChange untuk semua input biasa
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Fungsi handleRegister
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (formData.password !== formData.confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    try {
      const res = await axios.post("/api/auth/register", {
        username: formData.username,
        password: formData.password,
        role: formData.role,
      });
      setMessage(res.data.message);
      setTimeout(() => router.push("/signin"), 2500);
    } catch (err: any) {
      setError(err.response?.data?.error || "Registrasi gagal.");
      console.log(err);
      
    }
  };

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleRegister}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Registrasi Akun</h1>
        </div>

        {/* NIP/NUPTK / NISN */}
        <Field>
          <FieldLabel htmlFor="username">NIP/NUPTK atau NISN</FieldLabel>
          <Input
            id="username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            placeholder="NIP/NUPTK atau NISN"
            required
          />
        </Field>

        {/* ROLE */}
        <Field>
          <FieldLabel htmlFor="role">Daftar Sebagai</FieldLabel>
          <Select
            value={formData.role}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, role: value }))
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Pilih peran" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="guru">Guru</SelectItem>
              <SelectItem value="siswa">Siswa</SelectItem>
            </SelectContent>
          </Select>
        </Field>

        {/* PASSWORD */}
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Masukkan password"
            required
          />
        </Field>

        {/* KONFIRMASI PASSWORD */}
        <Field>
          <FieldLabel htmlFor="confirmPassword">Konfirmasi Password</FieldLabel>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Masukkan ulang password"
            required
          />
        </Field>

        <Field>
          <Button type="submit">Buat Akun</Button>
        </Field>

        {/* ✅ Pesan Sukses / Error */}
        {message && (
          <p className="text-green-600 text-center font-medium">{message}</p>
        )}
        {error && <p className="text-red-600 text-center font-medium">{error}</p>}

        <Field>
          <FieldDescription className="px-6 text-center">
            Sudah Mempunyai Akun? <a href="/signin">Login</a>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
