import { NextResponse } from "next/server";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { lte, eq, and } from "drizzle-orm";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(request: Request) {
  // Simple auth check to ensure only our cron hits this (using a Bearer token or custom header)
  // In production, Vercel Cron adds a CRON_SECRET header we would verify here.
  const authHeader = request.headers.get("authorization");
  if (process.env.NODE_ENV === "production" && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    // Find users who are trialing and their trial ended before exactly right now
    const now = new Date();
    
    const expiredUsers = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.subscriptionStatus, "trialing"),
          lte(users.trialEndsAt, now)
        )
      );

    const emailsSent = [];

    for (const user of expiredUsers) {
      // 1. Send the email via Resend
      if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== "re_your_resend_api_key_here") {
        await resend.emails.send({
          from: "Dashboard Team <noreply@yourdomain.com>", // Update with your actual verified domain
          to: user.email,
          subject: "Your free trial has expired",
          html: `
            <p>Hi ${user.name},</p>
            <p>Your 3-day free trial of KPim (AI KPI Dashboard) has expired.</p>
            <p>Your dashboard is currently locked. To continue generating insights and managing your KPIs, please log in and select a payment plan.</p>
            <p>Thanks,<br/>The Team</p>
          `,
        });
      }
      
      // 2. Mark them as past_due so we don't email them again tomorrow
      await db
        .update(users)
        .set({ subscriptionStatus: "past_due" })
        .where(eq(users.id, user.id));
        
      emailsSent.push(user.email);
    }

    return NextResponse.json({ success: true, processed: expiredUsers.length, emailsSent });
  } catch (error) {
    console.error("Trial expiry cron failed:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
