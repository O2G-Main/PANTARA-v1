"use client";

import { MATCH_FACTORS } from "@/lib/recommendation-presentation";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, BellOff, CircleCheck, LogOut, ShieldAlert } from "lucide-react";
import { EmptyState, PageHeading, SectionTitle } from "@/components/app/parts";
import { Icon } from "@/components/ui";
import { MyProfile } from "@/components/saya/member-area";
import { api, ApiError, DATA_MODE, type NotifyPrefs } from "@/lib/api";
import { noticesFor } from "@/lib/demo/notifications";
import { useDemo } from "@/lib/demo/store";
import { clearSession, setSessionUser, useSession } from "@/lib/session";
import styles from "./account.module.css";

export function Account({ initialEdit = false }: { initialEdit?: boolean }) {
  const router = useRouter();
  const account = useSession();
  const demo = useDemo();
  const member = account?.memberId ? demo.memberById(account.memberId) : undefined;
  const [editing, setEditing] = useState(initialEdit);
  const [roleDraft, setRole] = useState<string | null>(null);
  const [nameDraft, setName] = useState<string | null>(null);
  const [emailDraft, setEmail] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [profileErr, setProfileErr] = useState("");
  const [pw, setPw] = useState({ current: "", next: "", again: "" });
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [prefsDraft, setPrefs] = useState<NotifyPrefs | null>(null);
  const [prefsMsg, setPrefsMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [logoutErr, setLogoutErr] = useState("");

  const name = nameDraft ?? member?.name ?? account?.name ?? "";
  const email = emailDraft ?? account?.email ?? "";
  const role = roleDraft ?? member?.role ?? account?.title ?? "";
  const prefs = prefsDraft ?? account?.notifyPrefs;

  const startEdit = () => {
    setSaved(false);
    setProfileErr("");
    setName(name);
    setEmail(email);
    setRole(role);
    setEditing(true);
  };

  const cancelEdit = () => {
    setName(null);
    setEmail(null);
    setRole(null);
    setProfileErr("");
    setEditing(false);
  };

  // Mode mock menyimpan nama dan jabatan ke data anggota; email dan peran akses diatur di luar halaman ini.
  const saveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (DATA_MODE === "api") return void saveProfile(e);
    if (!member) return setProfileErr("Data anggota tidak ditemukan di ruang kerja ini.");
    if (name.trim().length < 2) return setProfileErr("Nama wajib diisi.");
    if (role.trim().length < 2) return setProfileErr("Jabatan wajib diisi.");
    demo.dispatch({ type: "upsertMember", member: { ...member, name: name.trim(), role: role.trim() } });
    setName(null);
    setRole(null);
    setSaved(true);
    setEditing(false);
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setProfileErr("");
    if (name.trim().length < 2) return setProfileErr("Nama wajib diisi.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setProfileErr("Email belum valid.");
    setBusy(true);
    try {
      const res = await api.auth.updateProfile({ name: name.trim(), email: email.trim().toLowerCase() });
      setSessionUser(res.user);
      setSaved(true);
    } catch (err) {
      setProfileErr(err instanceof ApiError ? err.message : "Gagal menyimpan identitas akun.");
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!pw.current) return setPwMsg({ ok: false, text: "Isi sandi saat ini." });
    if (pw.next.length < 8) return setPwMsg({ ok: false, text: "Sandi baru minimal 8 karakter." });
    if (pw.next !== pw.again) return setPwMsg({ ok: false, text: "Konfirmasi sandi tidak sama." });
    setBusy(true);
    try {
      await api.auth.changePassword({ currentPassword: pw.current, newPassword: pw.next });
      setPwMsg({ ok: true, text: "Sandi berhasil diganti." });
      setPw({ current: "", next: "", again: "" });
    } catch (err) {
      setPwMsg({ ok: false, text: err instanceof ApiError ? err.message : "Gagal mengganti sandi." });
    } finally {
      setBusy(false);
    }
  };

  const togglePref = async (k: keyof NotifyPrefs) => {
    if (DATA_MODE !== "api" || !prefs || busy) return;
    const next = { ...prefs, [k]: !prefs[k] };
    setPrefsMsg("");
    setBusy(true);
    try {
      const res = await api.auth.updateNotifyPrefs(next);
      setPrefs(res.notifyPrefs);
      setPrefsMsg("Preferensi notifikasi diperbarui.");
    } catch (err) {
      setPrefsMsg(err instanceof ApiError ? err.message : "Gagal menyimpan preferensi.");
    } finally {
      setBusy(false);
    }
  };

  const revokeAll = async () => {
    if (busy) return;
    setLogoutErr("");
    setBusy(true);
    try {
      if (DATA_MODE === "api") await api.auth.logoutAll();
      clearSession();
      router.push("/masuk");
    } catch (err) {
      setLogoutErr(err instanceof ApiError ? err.message : "Gagal keluar dari semua perangkat. Coba lagi.");
      setBusy(false);
    }
  };

  return (
    <div className={`page-enter ${styles.account}`}>
      <PageHeading
        title="Akun"
        subtitle="Identitas, keahlian, keamanan, dan notifikasi akunmu."
      />
      <div className={styles.grid}>
        <section className={`card ${styles.identity}`}>
          <SectionTitle
            title="Identitas akun"
            subtitle="Data untuk masuk dan mengenali akunmu di ruang kerja."
            action={!editing && account?.memberId ? <button type="button" className="button secondary" onClick={startEdit}>Edit profil</button> : undefined}
          />
          <div className={styles.person}>
            <span className="avatar large" aria-hidden="true">{account?.initials}</span>
            <div><strong>{name}</strong><span>{role}</span></div>
          </div>
          {saved && !editing && (
            <div className="decision-banner" role="status">
              <Icon icon={CircleCheck} />
              <span><strong>Identitas tersimpan</strong><span>Nama dan jabatan baru langsung dipakai di ruang kerja.</span></span>
            </div>
          )}
          {!editing ? (
            <>
              <dl className={styles.facts}>
                <div><dt>Nama akun</dt><dd>{name}</dd></div>
                <div><dt>Email masuk</dt><dd>{email}</dd></div>
                <div><dt>Jabatan</dt><dd>{role}</dd></div>
              </dl>
              <p className={styles.note}>{DATA_MODE === "mock" ? (account?.memberId ? "Email dan peran akses diatur HR. Nama dan jabatan bisa diubah lewat Edit profil." : "Identitas akun ini dikelola HR ruang kerja.") : "Nama dan email akun dapat diperbarui dari form identitas."}</p>
            </>
          ) : <form noValidate onSubmit={(e) => void saveIdentity(e)}>
          {profileErr && <p className="field-error spaced" role="alert">{profileErr}</p>}
          <div className="form-grid">
            <label className="field full">
              <span className="field-label">Nama akun</span>
              <input
                className="input"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                  setProfileErr("");
                }}
              />
            </label>
            {DATA_MODE === "mock" ? <label className="field full">
              <span className="field-label">Jabatan</span>
              <input
                className="input"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setSaved(false);
                  setProfileErr("");
                }}
              />
            </label> : <label className="field full">
              <span className="field-label">Email masuk</span>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSaved(false);
                  setProfileErr("");
                }}
              />
            </label>}
          </div>
          <div className="form-actions">
            <button type="button" className="button secondary" onClick={cancelEdit}>Batal</button>
            <button className="button primary" type="submit" disabled={busy}>
              {busy ? "Menyimpan..." : "Simpan identitas"}
            </button>
          </div>
          </form>}
        </section>
        <section className={`card ${styles.security}`}>
          <SectionTitle title="Keamanan" subtitle="Kelola akses ke akunmu." />
          {DATA_MODE === "mock" ? <p className={styles.note}>Sandi akun pratinjau bersifat tetap. Penggantian sandi dan keluar dari semua perangkat belum tersedia tanpa server akun.</p> : <form noValidate onSubmit={(e) => void changePassword(e)}>
          <h3 className={styles.subheading}>Ganti sandi</h3>
          <div className="form-grid">
            <label className="field full">
              <span className="field-label">Sandi saat ini</span>
              <input className="input" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} />
            </label>
            <label className="field">
              <span className="field-label">Sandi baru</span>
              <input className="input" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} />
            </label>
            <label className="field">
              <span className="field-label">Ulangi sandi baru</span>
              <input className="input" type="password" autoComplete="new-password" value={pw.again} onChange={(e) => setPw((p) => ({ ...p, again: e.target.value }))} />
            </label>
          </div>
          {pwMsg && (
            <p className={`${pwMsg.ok ? "ok-text" : "field-error"} spaced`} role={pwMsg.ok ? "status" : "alert"}>
              {pwMsg.text}
            </p>
          )}
          <div className="form-actions">
            <button className="button primary" type="submit" disabled={busy}>
              {busy ? "Menyimpan..." : "Ganti sandi"}
            </button>
          </div>
        </form>}
          <div className={styles.sessionAction}>
            <p>{DATA_MODE === "mock" ? "Akhiri sesi di browser ini." : "Cabut semua sesi aktif dan masuk lagi dengan sandi terbaru."}</p>
            <button type="button" className="button secondary" disabled={busy} onClick={() => void revokeAll()}>
              <Icon icon={LogOut} size={16} />
              {DATA_MODE === "mock" ? "Keluar dari browser ini" : "Keluar semua perangkat"}
            </button>
            {logoutErr && <p className="field-error" role="alert">{logoutErr}</p>}
          </div>
        </section>
      {account?.memberId && <div className={styles.profile}><MyProfile /></div>}
      <section className={`card ${styles.notifications}`}>
        <SectionTitle title="Preferensi notifikasi" subtitle={DATA_MODE === "mock" ? "Dalam pratinjau ini, pengaturan belum dapat diubah. Notifikasi tetap muncul di halaman Notifikasi." : "Pilih pemberitahuan yang ingin kamu terima."} />
        {DATA_MODE === "api" && !prefs && <p className={styles.note} role="status">Preferensi belum tersedia. Muat ulang halaman untuk mencoba lagi.</p>}
        {(
          [
            ["assigned", "Jawaban penugasan", "Saat anggota menjawab penugasan atau meminta tambahan waktu."],
            ["rejected", "Penolakan penugasan", "Saat penugasan ditolak beserta alasannya."],
            ["reminder", "Pengingat kelengkapan data", "Pengingat bila data kerja belum lengkap."],
          ] as const
        ).map(([k, t, d]) => (
          DATA_MODE === "mock" ? <div key={k} className={styles.preference}><span><strong>{t}</strong><span>{d}</span></span><span className={styles.unavailable}>Belum dapat diatur</span></div> :
            <label key={k} className={styles.preference}>
              <span><strong>{t}</strong><span>{d}</span></span>
              <input type="checkbox" checked={prefs?.[k] ?? false} disabled={!prefs || busy} onChange={() => void togglePref(k)} />
            </label>
        ))}
        {prefsMsg && <p className={`spaced ${prefsMsg.startsWith("Preferensi") ? "ok-text" : "field-error"}`} role={prefsMsg.startsWith("Preferensi") ? "status" : "alert"}>{prefsMsg}</p>}
      </section>
      </div>
    </div>
  );
}

export function Notifications() {
  const demo = useDemo();
  const account = useSession();
  const derived = account ? noticesFor(demo, account) : [];
  const notices = [
    ...demo.serverNotifications.map((n) => ({ id: n.id, title: n.title, subtitle: n.subtitle, href: n.href })),
    ...derived.filter((d) => !demo.serverNotifications.some((s) => s.id === d.id)),
  ];
  const unread = notices.filter((n) => !demo.readNotifications.includes(n.id));
  return (
    <div className="page-enter">
      <PageHeading
        title="Notifikasi"
        subtitle={`${unread.length} belum dibaca`}
        actions={
          <button
            className="button secondary"
            disabled={!unread.length}
            onClick={() => void demo.markAllNoticesRead(notices.map((n) => n.id))}
          >
            Tandai semua dibaca
          </button>
        }
      />
      <section className="card">
        {notices.length ? (
          <div className="notification-list">
            {notices.map((n) => (
              <Link key={n.id} href={n.href} onClick={() => void demo.markNoticeRead(n.id)}>
                <span>
                  <strong>
                    {n.title} {!demo.readNotifications.includes(n.id) && <span className="status-dot brand-text" aria-label="Belum dibaca" />}
                  </strong>
                  <span>{n.subtitle}</span>
                </span>
                <Icon icon={ArrowUpRight} />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState icon={BellOff} title="Tidak ada notifikasi" text="Penugasan baru, penolakan, dan pengingat akan muncul di sini." />
        )}
      </section>
    </div>
  );
}

export function Help() {
  return (
    <div className="page-enter">
      <PageHeading title="Bantuan" subtitle="Panduan singkat alur penugasan dan cara kandidat dihitung." />
      <div className="split-even">
        <section className="card">
          <SectionTitle title="Alur penugasan" />
          <ol className="steps-list">
            <li>
              <strong>Buat tugas</strong>
              <p>Tulis judul, deskripsi, tenggat, dan prioritas.</p>
            </li>
            <li>
              <strong>Periksa kebutuhan</strong>
              <p>Periksa keahlian, perkiraan jam, dan pekerjaan yang perlu ditunggu. Bagian bertanda Perlu dicek harus kamu tinjau.</p>
            </li>
            <li>
              <strong>Pilih penerima</strong>
              <p>Bandingkan anggota yang disarankan, alasan kecocokannya, dan sisa waktu mereka.</p>
            </li>
            <li>
              <strong>Cek dampak dan tetapkan</strong>
              <p>Periksa tambahan jam dan benturan tenggat. Kamu tetap bisa memilih orang lain dengan memberikan alasan.</p>
            </li>
            <li>
              <strong>Anggota menjawab</strong>
              <p>Karyawan menerima atau meminta tambahan waktu dengan alasan; freelancer bisa meminta perubahan. Kapasitas langsung diperbarui.</p>
            </li>
          </ol>
        </section>
        <section className="card">
          <SectionTitle title="Kenapa orang ini disarankan?" /><p>Sistem memeriksa keahlian, waktu tersedia, pengalaman terkait, dan potensi benturan. Gunakan alasan serta dampaknya untuk menentukan pilihan.</p><details className="disclosure spaced"><summary>Cara membaca persentase kecocokan</summary>
          <p>Kecocokan tugas ditampilkan dalam persen. Contoh: 68% adalah nilai gabungan untuk tugas tersebut, bukan peluang berhasil atau nilai kinerja seseorang.</p>
          <ul className="factor-list spaced">{MATCH_FACTORS.map(factor => <li key={factor.key}><div><h4>{factor.label}</h4><p>{factor.description}</p></div></li>)}</ul>
          <p className="small muted spaced">Setiap faktor dikalikan bobot sesuai prioritas penugasan. Empat faktor mendukung kecocokan; risiko benturan tenggat menguranginya. Buka “Mengapa disarankan?” pada kartu penerima untuk melihat rincian.</p>
          <p className="small muted spaced with-icon">
            <Icon icon={ShieldAlert} size={13} />
            AI tidak pernah memilih penerima tugas. Keputusan akhir selalu di manajer.
          </p>
          </details>
        </section>
      </div>
    </div>
  );
}

