import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AdminSidebar from "@/components/layout/AdminSidebar";
import AdminProtected from "@/components/auth/AdminProtected";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminProtected>
      <Header hide={["role"]} />
      <main className="mx-auto flex max-w-6xl flex-col px-4 py-6 sm:px-6 md:flex-row md:py-10">
        <AdminSidebar />
        <div className="min-w-0 flex-1 pt-6 md:pl-8 md:pt-0">{children}</div>
      </main>
      <Footer />
    </AdminProtected>
  );
}