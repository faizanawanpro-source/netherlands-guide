import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function DELETE(request: Request) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    const accessToken = authorization.slice(7).trim();

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !publishableKey || !secretKey) {
      console.error("Account deletion: Supabase server configuration missing.");
      return NextResponse.json(
        { success: false, error: "Account deletion is temporarily unavailable." },
        { status: 500 }
      );
    }

    // Verify that the request belongs to the currently authenticated user.
    const userClient = createClient(supabaseUrl, publishableKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser(accessToken);

    if (userError || !user) {
      return NextResponse.json(
        { success: false, error: "Your session could not be verified." },
        { status: 401 }
      );
    }

    // Privileged client: server-side only. Never expose this key to the app.
    const admin = createClient(supabaseUrl, secretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });

    // Remove dependent records before their parent documents and Auth user.
    const tables = [
      "reminder_logs",
      "notifications",
      "appointments",
      "payments",
      "deadlines",
      "documents",
    ] as const;

    for (const table of tables) {
      const { error } = await admin
        .from(table)
        .delete()
        .eq("user_id", user.id);

      if (error) {
        console.error(`Account deletion failed for ${table}:`, error);
        return NextResponse.json(
          {
            success: false,
            error: "Some account data could not be deleted. Please try again.",
          },
          { status: 500 }
        );
      }
    }

    // Delete the authenticated (including anonymous) Supabase user last.
    const { error: deleteUserError } =
      await admin.auth.admin.deleteUser(user.id);

    if (deleteUserError) {
      console.error("Supabase Auth account deletion failed:", deleteUserError);
      return NextResponse.json(
        {
          success: false,
          error: "Your data was removed, but the account could not be deleted. Please try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Account deletion error:", error);
    return NextResponse.json(
      { success: false, error: "Account deletion failed. Please try again." },
      { status: 500 }
    );
  }
}
