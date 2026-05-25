// =====================================================
// src/app/admin/layout.tsx — Admin Shell + Sidebar
// =====================================================
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import AdminSidebar from './_components/AdminSidebar';

// Middleware handles route protection; this is an extra server-side guard
async function getServerUser() {
  // In production, verify JWT from cookie or call /auth/me
  // For now, middleware already protects /admin/*
  return null;
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-stone-100 font-sans">
      <AdminSidebar />
      <main className="ml-60 flex-1 overflow-x-hidden">
        <div className="min-h-screen p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}