import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { fieldErrors } from "./validations";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function handleError(error: unknown) {
  if (error instanceof ZodError) {
    return fail("Verifique os campos enviados.", 400, { fields: fieldErrors(error) });
  }
  console.error(error);
  return fail("Erro interno. Tente novamente.", 500);
}

export function uniqueConstraint(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}
