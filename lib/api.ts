import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(status: number, error: string) {
  return NextResponse.json({ success: false, error }, { status });
}

export function handleZodError(error: unknown) {
  if (error instanceof ZodError) {
    return jsonError(422, "VALIDATION_ERROR");
  }
  throw error;
}
