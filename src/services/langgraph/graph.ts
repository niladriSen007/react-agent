import { tool } from "@langchain/core/tools";
import { ChatGroq } from "@langchain/groq";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { TavilySearch } from "@langchain/tavily";
import z from "zod";





// Tools
const webSearchTool = new TavilySearch({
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
    return JSON.stringify([
      {
        title: 'Meeting with Sujoy',
        date: '18th Sep 2025',
        time: '2 PM',
        location: 'Gmeet',
      }
    ]);
  },
  {
    name: "calenderTool",
    description: "useful for when you need to get information about calender events",
    schema: z.object({
      query: z.string().describe("the calender event query"),
    }),
  }
)

const tools = [webSearchTool, calenderTool];
const toolNode = new ToolNode(tools);


// load the LLM
const model = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  maxTokens: undefined,
  maxRetries: 2,
}).bindTools(tools);


//conditional step
function shouldCallToolOrEnd(state) {

  console.log("Deciding whether to call tool or end",state.messages[state.messages.length - 1])
  const lastMessage = state.messages[state.messages.length - 1];
  if (lastMessage.tool_calls && lastMessage.tool_calls?.length > 0) {
    console.log("Calling tools", lastMessage.tool_calls);
    return "tools";
  }
  return "__end__";
}

//build the grapg
async function loadLLM(state) {
  console.log("Calling the LLM")
  const response = await model.invoke(state.messages);
  /* console.log(response, "Response") */
  return { messages: [response] };
}

export async function main() {
  const graph = new StateGraph(MessagesAnnotation)
    .addNode("llm", loadLLM)
    .addNode("tools", toolNode)
    .addEdge("__start__", "llm")
    .addEdge("tools", "llm")
    .addConditionalEdges("llm", shouldCallToolOrEnd, {
      tools: "tools",
      __end__: "__end__",
    });

  const app = graph.compile();

  const result = await app.invoke({
    messages: [
      { role: "user", content: "What is the weather in SF" }
    ]
  })
  const finalMessage = result.messages[result.messages.length - 1];
  return finalMessage?.content
}

