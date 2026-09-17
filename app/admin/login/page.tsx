import { redirect } from "next/navigation";
import { Coffee, LockKeyhole } from "lucide-react";
import { chatGPTSignInPath, getChatGPTUser } from "../../chatgpt-auth";
import "../admin.css";

export const dynamic = "force-dynamic";

export default async function AdminLogin() {
  if (await getChatGPTUser()) redirect("/admin");
  return <main className="login-shell"><section className="login-card"><div className="login-mark"><Coffee size={28} /></div><span>BEAR LOUNGE</span><h1>Yönetim Paneli</h1><p>Menü, fiyat, stok ve şube bilgilerini güvenli alandan yönetin.</p><a href={chatGPTSignInPath("/admin")} target="_top"><LockKeyhole size={18} /> Güvenli giriş</a><small>Yetkili yönetici hesabınızla devam edin.</small></section></main>;
}
