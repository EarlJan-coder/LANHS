"use server"

import { currentUser, clerkClient } from "@clerk/nextjs/server"
import { db } from "@/db"
import { profiles } from "@/db/schema"
import { revalidatePath } from "next/cache"
import { z } from "zod";
import { addUserLimiter } from "@/lib/ratelimit";

const userSchema = z.object({
  fullName: z.string().min(1).max(100),
  email: z.string().email(),
  studentId: z.string().min(1).max(20),
});

export async function createStudentAccount(formData: any) {
  const userAuth = await currentUser();
  if (userAuth?.publicMetadata?.role !== "admin") {
    return { success: false, error: "Unauthorized" };
  }

  const { success: limitSuccess } = await addUserLimiter.limit(userAuth.id);
  if (!limitSuccess) {
    return { success: false, error: "Rate limit exceeded." };
  }

  try {
    const validated = userSchema.parse(formData);
    const client = await clerkClient();
    
    // First generate a random password for them
    const randomPassword = Math.random().toString(36).slice(-8) + "A1!";

    const newUser = await client.users.createUser({
      emailAddress: [validated.email],
      firstName: validated.fullName.split(' ')[0],
      lastName: validated.fullName.split(' ').slice(1).join(' '),
      password: randomPassword,
      skipPasswordChecks: true,
    });

    try {
      await db.insert(profiles).values({
        clerkUserId: newUser.id,
        fullName: validated.fullName,
        email: validated.email,
        studentId: validated.studentId,
      });
    } catch (e) {
      // If webhook beat us to it, or other DB error, we catch it
    }

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    console.error("Error creating user:", error);
    return { success: false, error: "Something went wrong" };
  }
}
