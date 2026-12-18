import { readFileSync } from "node:fs";

export function GET() {
  const govuk = readFileSync("node_modules/govuk-frontend/dist/govuk/govuk-frontend.min.css","utf8");
  const camp = readFileSync("feedback/camp.css","utf8");
  return new Response(govuk + "\n" + camp, {
    headers: { "Content-Type": "text/css" },
  });
}
