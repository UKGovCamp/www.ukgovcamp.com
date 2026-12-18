import { readFileSync } from "node:fs";

export function GET() {
  return new Response(readFileSync("src/images/ukgc27-logo.png"), {
    headers: { "Content-Type": "image/png" },
  });
}
