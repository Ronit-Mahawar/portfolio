import { toMarkdown } from "@/lib/knowledge";

export function GET() {
  return new Response(toMarkdown(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
