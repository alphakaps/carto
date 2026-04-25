import jwt, { SignOptions } from "jsonwebtoken";

export interface JWTPayload {
  userId: number;
  email: string;
  role: string;
}

export function signAccessToken(payload: JWTPayload): string {
  const opts: SignOptions = { expiresIn: (process.env.JWT_EXPIRES_IN ?? "15m") as SignOptions["expiresIn"] };
  return jwt.sign(payload, process.env.JWT_SECRET as string, opts);
}

export function signRefreshToken(payload: JWTPayload): string {
  const opts: SignOptions = { expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN ?? "7d") as SignOptions["expiresIn"] };
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET as string, opts);
}

export function verifyAccessToken(token: string): JWTPayload {
  return jwt.verify(token, process.env.JWT_SECRET as string) as JWTPayload;
}

export function verifyRefreshToken(token: string): JWTPayload {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET as string) as JWTPayload;
}
