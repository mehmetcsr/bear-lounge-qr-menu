import { redirect } from "next/navigation";
import { getAdminUser } from "../admin-auth";
import { chatGPTSignOutPath, getChatGPTUser } from "../chatgpt-auth";
import AdminApp from "./admin-app";
import "./admin.css";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const signedIn = await getChatGPTUser();
  if (!signedIn) redirect("/admin/login");
  const admin = await getAdminUser();
  if (!admin) return <main className="admin-gate"><div><span>BEAR LOUNGE</span><h1>Erişim tanımlı değil</h1><p>{signedIn.email} hesabı yönetici listesinde bulunmuyor.</p><a href={chatGPTSignOutPath("/admin/login")} target="_top">Farklı hesapla giriş yap</a></div></main>;
  return <AdminApp user={{ name: admin.displayName, email: admin.email }} signOutPath={chatGPTSignOutPath("/admin/login")} />;
}
