"use server"

import { db } from "@/db"
import { requests } from "@/db/schema"
import { eq, desc } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { sendNewRequestNotification, sendApprovalEmail, sendDeclineEmail } from "@/lib/email"
import { currentUser } from "@clerk/nextjs/server"
import { z } from "zod";
import { sanitize } from "@/lib/sanitize";
import { requestFormLimiter, trackingLookupLimiter, adminActionLimiter } from "@/lib/ratelimit";
import { headers } from "next/headers";

const requestSchema = z.object({
  studentName: z.string().min(1).max(100),
  studentId: z.string().min(1).max(20),
  studentEmail: z.string().email(),
  documentType: z.enum(["Transcript of Records", "Diploma", "Certification", "Honorable Dismissal"]),
  purpose: z.string().min(1).max(500),
  specialInstructions: z.string().max(1000).optional(),
});

function getClientIp(headerPayload: Headers): string {
    return (
        headerPayload.get("x-forwarded-for")?.split(",")[0]?.trim() ||
       headerPayload.get("x-real-ip") ||
        "127.0.0.1"
    );
}

export async function submitRequest(formData: any) {
  const headerPayload = await headers();
    const ip = getClientIp(headerPayload);
  
  const { success } = await requestFormLimiter.limit(ip);
  if (!success) {
    return { success: false, error: "Rate limit exceeded. Please try again later." };
  }

  try {
    const validated = requestSchema.parse(formData);
    
    const inserted = await db.insert(requests).values({
      studentName: sanitize(validated.studentName),
      studentId: sanitize(validated.studentId),
      studentEmail: validated.studentEmail,
      documentType: validated.documentType,
      purpose: sanitize(validated.purpose),
      specialInstructions: validated.specialInstructions ? sanitize(validated.specialInstructions) : null,
    }).returning();

    const requestDetails = inserted[0];
    await sendNewRequestNotification(requestDetails);

    return { success: true, trackingCode: requestDetails.trackingCode };
  } catch (error) {
    console.error("Error submitting request:", error);
    return { success: false, error: "Something went wrong" };
  }
}

export async function getRequestByTrackingCode(trackingCode: string) {
  const headerPayload = await headers();
  const ip = getClientIp(headerPayload);

  const { success } = await trackingLookupLimiter.limit(ip);
  if (!success) {
    return null;
  }

  try {
    const validatedTrackingCode = z.string().uuid().parse(trackingCode);
    const result = await db.select().from(requests).where(eq(requests.trackingCode, validatedTrackingCode));
    if (result.length === 0) return null;
    return result[0];
  } catch (error) {
    console.error("Error fetching request:", error);
    return null;
  }
}

export async function updateRequestStatus(id: string, status: "approved" | "declined", adminNote?: string) {
  const userAuth = await currentUser();
  if (userAuth?.publicMetadata?.role !== "admin") {
    return { success: false, error: "Unauthorized" };
  }

  const { success: limitSuccess } = await adminActionLimiter.limit(userAuth.id);
  if (!limitSuccess) {
    return { success: false, error: "Rate limit exceeded." };
  }

  try {
    const validatedId = z.string().uuid().parse(id);
    const validatedStatus = z.enum(["approved", "declined"]).parse(status);
    const validatedNote = adminNote ? sanitize(z.string().max(500).parse(adminNote)) : null;

    const updated = await db.update(requests)
      .set({ status: validatedStatus, adminNote: validatedNote, updatedAt: new Date() })
      .where(eq(requests.id, validatedId))
      .returning();
      
    if (updated.length > 0) {
      const req = updated[0];
      if (status === "approved") {
        await sendApprovalEmail(req.studentEmail, req);
      } else if (status === "declined") {
        await sendDeclineEmail(req.studentEmail, req);
      }
    }

    revalidatePath("/admin/requests");
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Error updating status:", error);
    return { success: false, error: "Something went wrong" };
  }
}
