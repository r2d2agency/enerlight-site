import "./admin.css";
import { AdminShell } from "./shell";

export const metadata = {
  title: "Painel administrativo | Enerlight",
  robots: { index: false, follow: false }
};

export default function AdminLayout({ children }) {
  return (
    <div className="admin-body">
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
