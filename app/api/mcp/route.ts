import { createMcpHandler } from "mcp-handler";
import { z } from "zod";

const API_BASE = "https://tikneuron.com/api/mcp";

function getApiKey() {
  const key = process.env.TIKNEURON_MCP_API_KEY;

  if (!key) {
    throw new Error("TIKNEURON_MCP_API_KEY is not configured");
  }

  return key;
}

async function callTikNeuron(
  endpoint: string,
  params: Record<string, string | undefined>
) {
  const url = new URL(`${API_BASE}/${endpoint}`);

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      url.searchParams.set(key, value);
    }
  }

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "MCP-API-KEY": getApiKey()
    }
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(
      `TikNeuron API error ${response.status}: ${text}`
    );
  }

  return text;
}

const handler = createMcpHandler((server) => {
  server.registerTool(
    "tiktok_get_post_details",
    {
      title: "Get TikTok Post Details",
      description: "Get information and statistics for a TikTok video.",
      inputSchema: z.object({
        tiktok_url: z.string()
      })
    },
    async ({ tiktok_url }) => {
      const result = await callTikNeuron("post-detail", {
        tiktok_url
      });

      return {
        content: [{ type: "text", text: result }]
      };
    }
  );

  server.registerTool(
    "tiktok_get_subtitle",
    {
      title: "Get TikTok Subtitle",
      description: "Get subtitles or transcript content from a TikTok video.",
      inputSchema: z.object({
        tiktok_url: z.string(),
        language_code: z.string().optional()
      })
    },
    async ({ tiktok_url, language_code }) => {
      const result = await callTikNeuron("get-subtitles", {
        tiktok_url,
        language_code
      });

      return {
        content: [{ type: "text", text: result }]
      };
    }
  );

  server.registerTool(
    "tiktok_search",
    {
      title: "Search TikTok",
      description: "Search TikTok videos by keyword.",
      inputSchema: z.object({
        query: z.string(),
        cursor: z.string().optional(),
        search_uid: z.string().optional()
      })
    },
    async ({ query, cursor, search_uid }) => {
      const result = await callTikNeuron("search", {
        query,
        cursor,
        search_uid
      });

      return {
        content: [{ type: "text", text: result }]
      };
    }
  );
});

export { handler as GET, handler as POST };
