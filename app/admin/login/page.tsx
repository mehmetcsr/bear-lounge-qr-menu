import { redirect } from "next/navigation";
import { Coffee } from "lucide-react";
import { getAdminUser } from "../../admin-auth";
import LoginForm from "./login-form";
import "../admin.css";

export const dynamic = "force-dynamic";

export default async function AdminLogin() {
  if (await getAdminUser()) redirect("/admin");
  return <main className="login-shell"><section className="login-card"><div className="login-mark"><Coffee size={28} /></div><span>BEAR LOUNGE</span><h1>Yönetim Paneli</h1><p>Menü, fiyat, stok ve şube bilgilerini güvenli alandan yönetin.</p><LoginForm /><small>Yönetici şifrenizle devam edin.</small></section></main>;
}
