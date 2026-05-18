"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { getRequestByTrackingCode } from "@/actions/requests"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { Search, Clock, FileCheck, CheckCircle, XCircle } from "lucide-react"

export default function TrackPage() {
  const [trackingCode, setTrackingCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [requestData, setRequestData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const { user, isLoaded } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (isLoaded && user?.publicMetadata?.role === "admin") {
      router.push("/admin")
    }
  }, [isLoaded, user, router])


  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!trackingCode.trim()) return

    setIsLoading(true)
    setError(null)
    
    const data = await getRequestByTrackingCode(trackingCode.trim())
    
    if (data) {
      setRequestData(data)
    } else {
      setRequestData(null)
      setError("No request found with this tracking code. Please check and try again.")
    }
    
    setIsLoading(false)
  }

  const getStatusDisplay = (status: string) => {
    switch(status) {
      case "pending": return <Badge variant="warning" className="text-sm px-3 py-1">Submitted / Pending</Badge>
      case "under_review": return <Badge variant="secondary" className="text-sm px-3 py-1">Under Review</Badge>
      case "approved": return <Badge variant="success" className="text-sm px-3 py-1">Approved & Ready</Badge>
      case "declined": return <Badge variant="destructive" className="text-sm px-3 py-1">Declined</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Track Your Request</h1>
        <p className="text-gray-600">Enter your tracking code below to check the status of your document request.</p>
      </div>

      <Card className="mb-8">
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="flex gap-4">
            <Input 
              placeholder="Enter tracking code (UUID)" 
              value={trackingCode}
              onChange={(e) => setTrackingCode(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={isLoading} className="gap-2">
              <Search className="h-4 w-4" />
              {isLoading ? "Searching..." : "Track"}
            </Button>
          </form>
          {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
        </CardContent>
      </Card>

      {requestData && (
        <Card className="overflow-hidden border-t-4 border-t-primary shadow-md">
          <CardHeader className="bg-gray-50 border-b border-border">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-xl mb-1">{requestData.documentType}</CardTitle>
                <CardDescription>
                  Requested by <strong>{requestData.studentName}</strong> on {new Date(requestData.createdAt).toLocaleDateString()}
                </CardDescription>
              </div>
              <div>{getStatusDisplay(requestData.status)}</div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-8">
              
              <div className="relative">
                {/* Stepper implementation */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                
                <div className="space-y-6 relative">
                  <div className="flex gap-4 items-start relative z-10">
                    <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-white shrink-0 mt-0.5">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Request Submitted</h4>
                      <p className="text-sm text-gray-500">Your request has been received by the system.</p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start relative z-10">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      requestData.status !== "pending" ? "bg-primary text-white" : "bg-gray-200 text-gray-400"
                    }`}>
                      <FileCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className={`font-medium ${requestData.status !== "pending" ? "text-gray-900" : "text-gray-500"}`}>Under Review</h4>
                      <p className="text-sm text-gray-500">The registrar's office is processing your request.</p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start relative z-10">
                    {requestData.status === "declined" ? (
                      <div className="h-8 w-8 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <XCircle className="h-4 w-4" />
                      </div>
                    ) : (
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        requestData.status === "approved" ? "bg-green-500 text-white" : "bg-gray-200 text-gray-400"
                      }`}>
                        <CheckCircle className="h-4 w-4" />
                      </div>
                    )}
                    
                    <div>
                      <h4 className={`font-medium ${
                        requestData.status === "approved" || requestData.status === "declined" ? "text-gray-900" : "text-gray-500"
                      }`}>Decision Made</h4>
                      
                      {requestData.status === "approved" && (
                        <p className="text-sm text-green-600 mt-1">Your document is ready for pickup.</p>
                      )}
                      
                      {requestData.status === "declined" && (
                        <p className="text-sm text-red-600 mt-1">Your request was declined.</p>
                      )}
                      
                      {(requestData.status === "approved" || requestData.status === "declined") && requestData.adminNote && (
                        <div className="mt-3 bg-gray-50 p-3 rounded-md border border-gray-200 text-sm text-gray-700">
                          <strong>Note from Admin:</strong> {requestData.adminNote}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
