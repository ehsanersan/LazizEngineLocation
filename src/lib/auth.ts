import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./jwt";
import type { JwtPayload } from "./types";

export interface AuthenticatedRequest extends NextRequest {
  user?: JwtPayload;
}

export function getAuthUser(request: NextRequest): JwtPayload | null {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }
  
  const token = authHeader.split(" ")[1];
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

export function requireAuth(request: NextRequest): JwtPayload | NextResponse {
  const user = getAuthUser(request);
  if (!user) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }
  return user;
}

export function requireRoles(
  request: NextRequest, 
  allowedRoles: string[]
): JwtPayload | NextResponse {
  const result = requireAuth(request);
  if (result instanceof NextResponse) {
    return result;
  }
  
  if (!allowedRoles.includes(result.role)) {
    return NextResponse.json(
      { success: false, message: "Forbidden" },
      { status: 403 }
    );
  }
  
  return result;
}
