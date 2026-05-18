import { db } from "@/db"
import { requests } from "@/db/schema"
import { desc } from "drizzle-orm"
import RequestsTable from "./RequestsTable"

export const dynamic = "force-dynamic"

export default async function AdminRequestsPage() {
  const allRequests = await db.select().from(requests).orderBy(desc(requests.createdAt))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Manage Requests</h1>
        <p className="text-gray-600 mt-1">Review and process student document requests.</p>
      </div>

      <RequestsTable initialRequests={allRequests} />
    </div>
  )
}
