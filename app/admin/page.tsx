import { redirect } from "next/navigation";
import { adminSignOutPath, getAdminUser } from "../admin-auth";
import AdminApp from "./admin-app";
import "./admin.css";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  return <AdminApp user={{ name: admin.displayName, email: admin.email }} signOutPath={adminSignOutPath()} />;
}
