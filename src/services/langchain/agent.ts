
import { tool } from "@langchain/core/tools";
import { ChatGroq } from "@langchain/groq";
import { z } from "zod";
import { createReactAgent } from "@langchain/langgraph/prebuilt";

import { TavilySearch } from "@langchain/tavily";

const webSearch = new TavilySearch({
  maxResults: 3,
  topic: "general",
  // includeAnswer: false,
  // includeRawContent: false,
  // includeImages: false,
  // includeImageDescriptions: false,
  // searchDepth: "basic",
  // timeRange: "day",
  // includeDomains: [],
  // excludeDomains: [],
});

const calenderTool = tool(
  async (input: unknown) => {
    const { query } = input as { query: string };
    /* const events = await getCalendarEvents(query); */
    return "Yes ";
  },
  {
    name: "calenderTool",
    description: "useful for when you need to get information about calender events",
    schema: z.object({
      query: z.string().describe("the calender event query"),
    }),
  }
)
export async function agent() {
  const model = new ChatGroq({
    model: "openai/gpt-oss-120b",
    temperature: 0,
    maxTokens: undefined,
    maxRetries: 2,
  });

  const agent = createReactAgent({
    llm: model,
    tools: [webSearch,calenderTool],
  });

  const result = await agent.invoke({
    messages: [
      {
        role: "user",
        content: "Do I have any meetings tomorrow?",
      },
    ],
  });

  return result;
}