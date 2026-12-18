import { DurableObject } from "cloudflare:workers";
import { page, form, topics, thanks } from "./view.js";

export class CampFeedback extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS responses (
      id TEXT PRIMARY KEY, recommendation INTEGER,
      ${Object.keys(topics).map(key => key + " INTEGER").join(", ")},
      keep TEXT, change TEXT)`);
  }

  save(id, score, ratings, keep, change) {
    const values = [id, score, ...ratings, keep, change];
    this.sql.exec(`INSERT OR IGNORE INTO responses VALUES
      (${values.map(() => "?").join(",")})`, ...values);
  }
}

const validId = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
export async function survey(request, env, now = Date.now()) {
  const url = new URL(request.url);
  const open = now >= Date.parse("2027-01-16T00:00:00Z");
  if (url.pathname === "/feedback/thanks" && request.method === "GET" && open)
    return page("Feedback received", thanks);
  if (!["/feedback", "/feedback/"].includes(url.pathname))
    return env.ASSETS.fetch(request);
  if (request.method === "GET" || request.method === "HEAD")
    return form(open);
  if (request.method !== "POST") return new Response(null, {status:405});
  if (!open || request.headers.get("Origin") !== url.origin)
    return new Response("Submissions unavailable", {status:403});
  if (!request.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded"))
    return new Response(null, {status:415});
  if (Number(request.headers.get("Content-Length") ?? Infinity) > 32000)
    return new Response("Form too large", {status:413});
  const data = new URLSearchParams(await request.text());
  const score = data.get("recommendation");
  const ratings = Object.keys(topics).map(key => data.get(key) || null);
  const [keep, change] = ["keep","change"].map(k => (data.get(k) || "").trim());
  const id = data.get("id");
  if (!validId.test(id) || ratings.some(x => x && !/^[1-5]$/.test(x)))
    return new Response("Invalid form. Reload the survey and try again.", {status:400});
  if (!/^(?:[0-9]|10)$/.test(score))
    return form(true, data, "Select how likely you are to recommend UKGovCamp", "recommendation-0");
  if (keep.length > 1000 || change.length > 1000)
    return form(true, data, "Enter 1,000 characters or fewer", keep.length > 1000 ? "keep" : "change");
  try {
    await env.FEEDBACK.get(env.FEEDBACK.idFromName("manchester-2027")).save(id, Number(score), ratings, keep, change);
  } catch {
    return form(true, data, "We could not save your feedback. Please try again.", "send", 503);
  }
  return Response.redirect(new URL("/feedback/thanks", url), 303);
}

export default {fetch(request, env) { return survey(request, env); }};
