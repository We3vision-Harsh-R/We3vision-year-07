import { CORS, siteOrigin } from "@/lib/ai-content/server/http";
import { SCOPES } from "@/lib/ai-content/server/tokens";
import { SERVER_INSTRUCTIONS, TOOLS } from "@/lib/ai-content/server/tools";

// MCP Server Card (SEP-1649): what the MCP server of this website is, where it is and how to connect, readable without connecting.
// Built from the real server (the tool list is the one the server answers with), so it cannot drift. The server is the content submission
// server of We3vision: every tool needs a login (a bearer token or OAuth, see /.well-known/oauth-protected-resource) and nothing it does
// publishes anything: submissions wait for approval in Admin > AI Submissions.
export const dynamic = "force-dynamic";

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export function GET(request: Request) {
  const origin = siteOrigin(request);
  const card = {
    $schema: "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
    version: "1.0",
    protocolVersion: "2025-06-18",
    serverInfo: { name: "we3vision-content", title: "We3vision content submissions", version: "1.0.0" },
    description: "Send blog articles, job posts and portfolio projects to We3vision Private Limited (Surat, India). Everything sent waits for a person to approve it; nothing goes live by itself.",
    documentationUrl: `${origin}/llms.txt`,
    iconUrl: `${origin}/icon.png`,
    transport: { type: "streamable-http", endpoint: `${origin}/api/mcp` },
    capabilities: { tools: { listChanged: false } },
    authentication: {
      required: true,
      schemes: ["bearer", "oauth2"],
      scopes: SCOPES,
      oauth: { protectedResourceMetadata: `${origin}/.well-known/oauth-protected-resource`, authorizationServerMetadata: `${origin}/.well-known/oauth-authorization-server` },
    },
    instructions: SERVER_INSTRUCTIONS,
    tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description })),
  };
  return Response.json(card, { headers: { ...CORS, "Cache-Control": "public, max-age=3600" } });
}
