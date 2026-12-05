import { redirect } from "next/navigation";

// Profil kerja sudah digabung ke halaman Akun; URL lama tetap diarahkan ke sana.
export default function ProfilSayaPage() {
  redirect("/akun");
}
