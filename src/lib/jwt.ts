import jwt from "jsonwebtoken";
import type { JwtPayload } from "./types";

const JWT_SECRET = process.env.JWT_SECRET || "laziz-secret-key-change-in-production";

export function signToken(payload: { sub: string; email: string; role: string }): string {
  // Use 7 days in seconds for expiration
  return jwt.sign(payload, JWT_SECRET, { expiresIn: 60 * 60 * 24 * 7 });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

export function decodeToken(token: string): JwtPayload | null {
  try {
    return jwt.decode(token) as JwtPayload;
  } catch {
    return null;
  }
}
