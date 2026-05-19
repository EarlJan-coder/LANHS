"use server"

import { currentUser, clerkClient } from "@clerk/nextjs/server"
import { db } from "@/db"
import { profiles } from "@/db/schema"
import { revalidatePath } from "next/cache"
import { z } from "zod";
import { addUserLimiter } from "@/lib/ratelimit";
import crypto from "crypto";

function generateSecurePassword(length = 16) {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const digits = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  const allChars = uppercase + lowercase + digits + symbols;

  let password = '';
  password += uppercase[crypto.randomInt(0, uppercase.length)];
  password += lowercase[crypto.randomInt(0, lowercase.length)];
  password += digits[crypto.randomInt(0, digits.length)];
  password += symbols[crypto.randomInt(0, symbols.length)];

  for (let i = password.length; i < length; i++) {
    password += allChars[crypto.randomInt(0, allChars.length)];
  }

  // Shuffle the password securely
  const array = password.split('');
  for (let i = array.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array.join('');
}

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
    
    // Generate a secure random password
    const randomPassword = generateSecurePassword();

    const newUser = await client.users.createUser({
      emailAddress: [validated.email],
      firstName: validated.fullName.split(' ')[0],
      lastName: validated.fullName.split(' ').slice(1).join(' '),
      password: randomPassword,
      skipPasswordChecks: false,
    });

    try {
      await db.insert(profiles).values({
        clerkUserId: newUser.id,
        fullName: validated.fullName,
        email: validated.email,
        studentId: validated.studentId,
      });
    } catch (e: any) {
      if (e?.code === "23505") {
        return { success: true };
      }
      console.error("Failed to insert user into local DB, rolling back Clerk user:", e);
      try {
        await client.users.deleteUser(newUser.id);
      } catch (rollbackError) {
        console.error("Failed to rollback Clerk user:", rollbackError);
      }
      throw new Error("Failed to create student profile");
    }

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error: any) {
    console.error("Error creating user:", error);
    return { success: false, error: "Something went wrong" };
  }
}
