"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Textarea } from "@/components/ui/Textarea"
import { updateRequestStatus } from "@/actions/requests"

export default function RequestsTable({ initialRequests }: { initialRequests: any[] }) {
  const [requests, setRequests] = useState(initialRequests)
  const [selectedReq, setSelectedReq] = useState<any>(null)
  const [adminNote, setAdminNote] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)
  const [search, setSearch] = useState("")

  const filteredRequests = requests.filter(r => 
    r.studentName.toLowerCase().includes(search.toLowerCase()) || 
    r.studentId.toLowerCase().includes(search.toLowerCase()) ||
    r.trackingCode.toLowerCase().includes(search.toLowerCase())
  )

  const handleUpdate = async (status: "approved" | "declined") => {
    if (!selectedReq) return
    setIsUpdating(true)
    const res = await updateRequestStatus(selectedReq.id, status, adminNote)
    if (res.success) {
      setRequests(requests.map(r => r.id === selectedReq.id ? { ...r, status, adminNote } : r))
      setSelectedReq(null)
      setAdminNote("")
    } else {
      alert("Failed to update status")
    }
    setIsUpdating(false)
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <Input 
          placeholder="Search by name, ID, or tracking code..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md bg-white"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-border">
            <tr>
              <th scope="col" className="px-6 py-4">Student Info</th>
              <th scope="col" className="px-6 py-4">Document</th>
              <th scope="col" className="px-6 py-4">Status</th>
              <th scope="col" className="px-6 py-4">Date</th>
              <th scope="col" className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRequests.map((req) => (
              <tr key={req.id} className="border-b border-border hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{req.studentName}</div>
                  <div className="text-xs text-gray-500">{req.studentId}</div>
                  <div className="text-xs text-gray-500">{req.studentEmail}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{req.documentType}</div>
                  <div className="text-xs text-gray-500 truncate max-w-[200px]" title={req.trackingCode}>
                    Code: {req.trackingCode}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Badge 
                    variant={
                      req.status === "approved" ? "success" : 
                      req.status === "declined" ? "destructive" : 
                      req.status === "under_review" ? "secondary" : "warning"
                    }
                  >
                    {req.status}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  {new Date(req.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <Button variant="outline" size="sm" onClick={() => {
                    setSelectedReq(req)
                    setAdminNote(req.adminNote || "")
                  }}>
                    Review
                  </Button>
                </td>
              </tr>
            ))}
            {filteredRequests.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                  No requests found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Overlay */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-lg w-full overflow-hidden">
            <div className="p-6 border-b border-border flex justify-between items-center">
              <h3 className="text-xl font-bold">Review Request</h3>
              <button onClick={() => setSelectedReq(null)} className="text-gray-400 hover:text-gray-600">&times;</button>
            </div>
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              <div>
                <p className="text-sm text-gray-500">Student</p>
                <p className="font-medium">{selectedReq.studentName} ({selectedReq.studentId})</p>
                <p className="text-sm">{selectedReq.studentEmail}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Document Type</p>
                <p className="font-medium">{selectedReq.documentType}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Purpose</p>
                <p className="bg-gray-50 p-3 rounded-md text-sm">{selectedReq.purpose}</p>
              </div>
              {selectedReq.specialInstructions && (
                <div>
                  <p className="text-sm text-gray-500">Special Instructions</p>
                  <p className="bg-yellow-50 p-3 rounded-md text-sm">{selectedReq.specialInstructions}</p>
                </div>
              )}
              
              <div className="pt-4 border-t border-border">
                <label className="block text-sm font-medium text-gray-700 mb-1">Admin Note (Sent to student)</label>
                <Textarea 
                  value={adminNote} 
                  onChange={(e) => setAdminNote(e.target.value)} 
                  placeholder="e.g., Please bring your old ID..."
                />
              </div>
            </div>
            <div className="p-6 bg-gray-50 border-t border-border flex justify-end gap-3">
              <Button variant="outline" onClick={() => setSelectedReq(null)} disabled={isUpdating}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={() => handleUpdate("declined")} disabled={isUpdating}>
                Decline
              </Button>
              <Button onClick={() => handleUpdate("approved")} disabled={isUpdating} className="bg-green-600 hover:bg-green-700">
                Approve
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
