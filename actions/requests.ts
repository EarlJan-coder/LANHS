"use server"

import { db } from "@/db"
import { requests } from "@/db/schema"
import { eq, desc } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { sendNewRequestNotification, sendApprovalEmail, sendDeclineEmail } from "@/lib/email"
import { currentUser } from "@clerk/nextjs/server"

export async function submitRequest(formData: any) {
  try {
    const inserted = await db.insert(requests).values({
      studentName: formData.studentName,
      studentId: formData.studentId,
      studentEmail: formData.studentEmail,
      documentType: formData.documentType,
      purpose: formData.purpose,
      specialInstructions: formData.specialInstructions,
    }).returning();

    const requestDetails = inserted[0];
    await sendNewRequestNotification(requestDetails);

    return { success: true, trackingCode: requestDetails.trackingCode };
  } catch (error) {
    console.error("Error submitting request:", error);
    return { success: false, error: "Failed to submit request" };
  }
}

export async function getRequestByTrackingCode(trackingCode: string) {
  try {
    const result = await db.select().from(requests).where(eq(requests.trackingCode, trackingCode));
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
    throw new Error("Unauthorized");
  }

  try {
    const updated = await db.update(requests)
      .set({ status, adminNote, updatedAt: new Date() })
      .where(eq(requests.id, id))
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
    return { success: false, error: "Failed to update status" };
  }
}
