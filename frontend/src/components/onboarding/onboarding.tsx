"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, Users } from "lucide-react";
import { PageHeading, SectionTitle } from "@/components/app/parts";
import { Icon } from "@/components/ui";
import { useDemo } from "@/lib/demo/store";

/** Penyiapan Manager memakai direktori HR yang sama, tanpa membuat karyawan baru. */
export function Onboarding() {
  const { members, period } = useDemo();
  return <div className="page-enter">
    <PageHeading title="Siapkan ruang kerja" subtitle="Periksa periode penugasan dan data anggota yang dikelola HR." />
    <section className="card form-card">
      <SectionTitle title="Periode penugasan" subtitle={period?.label ?? "Periksa periode aktif sebelum membagikan tugas."} />
      <p className="muted">Manager mengatur periode pekerjaan. Jam kerja dan data kepegawaian dikelola HR.</p>
      <div className="form-actions"><Link className="button secondary" href="/pengaturan"><Icon icon={CalendarDays} />Atur periode</Link></div>
    </section>
    <section className="card form-card spaced">
      <SectionTitle title="Direktori anggota dari HR" subtitle={`${members.length} anggota terdaftar`} />
      <p className="muted">HR menambah atau mengimpor karyawan dan freelance. Data yang tersimpan digunakan bersama oleh Tim, Beban kerja, dan pemilihan penerima tugas.</p>
      <div className="form-actions"><Link className="button secondary" href="/tim"><Icon icon={Users} />Lihat anggota</Link><Link className="button primary" href="/dashboard">Ke Dashboard<Icon icon={ArrowRight} /></Link></div>
    </section>
  </div>;
}
