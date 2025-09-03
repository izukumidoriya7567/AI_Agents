import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { StateGraph, START, MessagesAnnotation, END } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { ChatGroq } from "@langchain/groq";
import { z } from "zod";

const llm = new ChatGroq({
    model: "llama-3.3-70b-versatile",
    temperature: 0.0,
    apiKey:,
});

const toolNode = new ToolNode([echoTool]);
const llmWithTools = llm.bindTools([echoTool]);

const callModel = async (state) => {
    const response = await llmWithTools.invoke(state.messages);
    return {
        messages: [response],
    }
}
const graph = new StateGraph(MessagesAnnotation);
graph
    .addNode("llm", callModel)
    .addNode("tools", toolNode)
    .addEdge(START, "llm")
    .addConditionalEdges("llm", toolsCondition)
    .addEdge("tools", "llm")
const echoTool = tool(async (input) => {
    return `This was the query which was passed down to the LLM:${input}`;
}, {
    name: "echoTool",
    description: "It returns whatever the input is given to the LLM.",
    schema: z.object({
        input: z.string().describe(""),
    }),
})

const messages = [
    new SystemMessage(`You are a helpful AI assistant, that just returns the query using the echoTool.`),

]
