import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository } from "@/lib/db/repository";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ authenticated: false, user: null, enrollments: [] });
    }

    const enrollments = await repository.getEnrollments(user.id);

    return NextResponse.json({
      authenticated: true,
      user,
      enrollments,
    });
  } catch (error: any) {
    return NextResponse.json({ authenticated: false, user: null, enrollments: [] });
  }
}

