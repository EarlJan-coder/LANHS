import { auth, currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { db } from "@/db"
import { profiles, requests } from "@/db/schema"
import { eq, desc } from "drizzle-orm"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { User, FileText, Calendar } from "lucide-react"

export default async function ProfilePage() {
  const { userId } = await auth()
  
  if (!userId) {
    redirect("/sign-in")
  }

  const user = await currentUser()
  
  if (user?.publicMetadata?.role === "admin") {
    redirect("/admin")
  }

  // Fetch synced profile
  const userProfile = await db.select().from(profiles).where(eq(profiles.clerkUserId, userId)).limit(1)
  const profile = userProfile[0]

  let userRequests: any[] = []
  if (profile) {
    userRequests = await db.select().from(requests)
      .where(eq(requests.studentEmail, profile.email))
      .orderBy(desc(requests.createdAt))
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>
      
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card>
            <CardHeader className="bg-gray-50 border-b border-border">
              <CardTitle className="flex items-center gap-2">
                <User className="text-primary h-5 w-5" />
                Student Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div>
                <p className="text-sm text-gray-500 font-medium">Full Name</p>
                <p className="text-lg font-medium text-gray-900">{profile?.fullName || `${user?.firstName} ${user?.lastName}`}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Student ID</p>
                <p className="text-lg font-medium text-gray-900">{profile?.studentId || "Not assigned"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Email Address</p>
                <p className="text-md text-gray-900 break-all">{profile?.email || user?.emailAddresses[0].emailAddress}</p>
              </div>
              {user?.publicMetadata?.role === "admin" && (
                <div className="pt-4 border-t border-border mt-4">
                  <Badge variant="primary" className="bg-primary text-white">Administrator</Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card>
            <CardHeader className="bg-gray-50 border-b border-border flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="text-primary h-5 w-5" />
                  Request History
                </CardTitle>
                <CardDescription>All document requests linked to your email</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-0 px-0">
              {userRequests.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <p>You haven't made any document requests yet.</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {userRequests.map((req) => (
                    <div key={req.id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-lg text-gray-900">{req.documentType}</h4>
                        <Badge 
                          variant={
                            req.status === "approved" ? "success" : 
                            req.status === "declined" ? "destructive" : 
                            req.status === "under_review" ? "secondary" : "warning"
                          }
                        >
                          {req.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                        <Calendar className="h-4 w-4" />
                        <span>Submitted on {new Date(req.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="bg-gray-100 rounded-md p-3 text-sm flex justify-between items-center">
                        <span className="text-gray-600">Tracking Code:</span>
                        <span className="font-mono font-medium">{req.trackingCode}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
