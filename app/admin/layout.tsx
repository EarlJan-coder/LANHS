import { redirect } from "next/navigation"
import { currentUser } from "@clerk/nextjs/server"
import Link from "next/link"
import { LayoutDashboard, FileText, Users } from "lucide-react"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await currentUser()
  
  if (user?.publicMetadata?.role !== "admin") {
    redirect("/")
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Admin Sidebar */}
      <aside className="w-64 border-r border-border bg-surface hidden md:block">
        <div className="p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Admin Panel</h2>
          <nav className="space-y-2">
            <Link href="/admin" className="flex items-center gap-3 px-3 py-2 text-gray-700 rounded-md hover:bg-gray-100 transition-colors">
              <LayoutDashboard className="h-5 w-5" />
              Dashboard
            </Link>
            <Link href="/admin/requests" className="flex items-center gap-3 px-3 py-2 text-gray-700 rounded-md hover:bg-gray-100 transition-colors">
              <FileText className="h-5 w-5" />
              Requests
            </Link>
            <Link href="/admin/users" className="flex items-center gap-3 px-3 py-2 text-gray-700 rounded-md hover:bg-gray-100 transition-colors">
              <Users className="h-5 w-5" />
              Users
            </Link>
          </nav>
        </div>
      </aside>

      {/* Admin Content */}
      <main className="flex-1 p-6 md:p-8 bg-gray-50/50">
        {children}
      </main>
    </div>
  )
}
