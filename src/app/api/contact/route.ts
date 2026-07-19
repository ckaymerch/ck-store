import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Stub: log contact messages. Wire to Resend/SendGrid/Supabase later.
    console.info("[C&K Contact Form]", {
      name,
      email,
      subject,
      message,
      at: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Message received",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
