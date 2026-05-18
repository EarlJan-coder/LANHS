"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { submitRequest } from "@/actions/requests"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Label } from "@/components/ui/Label"
import { Textarea } from "@/components/ui/Textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { FileText, CheckCircle2 } from "lucide-react"

const formSchema = z.object({
  studentName: z.string().min(2, "Name must be at least 2 characters"),
  studentId: z.string().min(3, "Student ID is required"),
  studentEmail: z.string().email("Invalid email address"),
  documentType: z.string().min(1, "Please select a document type"),
  purpose: z.string().min(5, "Please specify the purpose (min 5 chars)"),
  specialInstructions: z.string().optional(),
})

type FormData = z.infer<typeof formSchema>

export default function Home() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successCode, setSuccessCode] = useState<string | null>(null)
  
  const { user, isLoaded } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (isLoaded && user?.publicMetadata?.role === "admin") {
      router.push("/admin")
    }
  }, [isLoaded, user, router])
  
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  })

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    const result = await submitRequest(data)
    setIsSubmitting(false)
    
    if (result.success && result.trackingCode) {
      setSuccessCode(result.trackingCode)
    } else {
      alert("Something went wrong. Please try again.")
    }
  }

  if (successCode) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16">
        <Card className="text-center py-12">
          <CardContent className="flex flex-col items-center space-y-4">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
            <h2 className="text-2xl font-bold text-gray-900">Request Submitted Successfully!</h2>
            <p className="text-gray-600 mb-6">Your document request has been received.</p>
            <div className="bg-gray-100 p-6 rounded-lg w-full max-w-md">
              <p className="text-sm font-medium text-gray-500 mb-2">Your Tracking Code:</p>
              <p className="text-xl font-mono font-bold text-primary break-all">{successCode}</p>
            </div>
            <p className="text-sm text-gray-500 mt-4 max-w-md">
              Please save this code to track your request status. You will also receive an email update when your document is ready.
            </p>
            <div className="mt-8">
              <Button onClick={() => setSuccessCode(null)} variant="outline">
                Submit Another Request
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Online Document Request
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Request official documents from the Registrar's Office quickly and securely. 
          Fill out the form below to get started.
        </p>
      </div>

      <Card className="mx-auto max-w-2xl shadow-md border-t-4 border-t-primary">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <FileText className="text-primary" />
            Request Form
          </CardTitle>
          <CardDescription>
            All fields marked with an asterisk (*) are required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="studentName">Full Name *</Label>
                <Input id="studentName" placeholder="Juan Dela Cruz" {...register("studentName")} />
                {errors.studentName && <p className="text-sm text-red-500">{errors.studentName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="studentId">Student ID *</Label>
                <Input id="studentId" placeholder="2023-0001" {...register("studentId")} />
                {errors.studentId && <p className="text-sm text-red-500">{errors.studentId.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="studentEmail">Email Address *</Label>
              <Input id="studentEmail" type="email" placeholder="juan@example.com" {...register("studentEmail")} />
              {errors.studentEmail && <p className="text-sm text-red-500">{errors.studentEmail.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="documentType">Document Type *</Label>
              <select 
                id="documentType" 
                className="flex h-10 w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm focus-ring"
                {...register("documentType")}
              >
                <option value="">Select a document...</option>
                <option value="Transcript of Records">Transcript of Records</option>
                <option value="Certificate of Enrollment">Certificate of Enrollment</option>
                <option value="Diploma">Diploma</option>
                <option value="Good Moral Certificate">Good Moral Certificate</option>
                <option value="Other">Other</option>
              </select>
              {errors.documentType && <p className="text-sm text-red-500">{errors.documentType.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose of Request *</Label>
              <Textarea 
                id="purpose" 
                placeholder="e.g. For employment, scholarship, transfer" 
                {...register("purpose")} 
              />
              {errors.purpose && <p className="text-sm text-red-500">{errors.purpose.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialInstructions">Special Instructions (Optional)</Label>
              <Textarea 
                id="specialInstructions" 
                placeholder="Any specific details we need to know?" 
                {...register("specialInstructions")} 
              />
            </div>

            <Button type="submit" className="w-full text-lg h-12" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Request"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
