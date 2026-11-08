import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({
    success: true,
    message: "Đăng xuất thành công",
  });

  // Clear session cookie
  response.cookies.set("auth-user-id", "", {
    path: "/",
    maxAge: 0,
  });

  return response;
}

