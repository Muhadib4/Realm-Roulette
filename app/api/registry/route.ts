import { getPublicRegistry } from "@/src/server/services/registry.service";

export async function GET() {
  return Response.json(getPublicRegistry());
}
