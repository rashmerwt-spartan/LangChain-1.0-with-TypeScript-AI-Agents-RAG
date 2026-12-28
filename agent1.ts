import { createAgent, tool } from "langchain";
import { ChatOllama } from "@langchain/ollama";
import z from "zod";

//learned how to create a simple agent which can answer questions about the weather and time for a given city.

const getWeather = tool(
    (input) => `It is always sunny in ${input.city}.`,
    {
        name: "getWeather",
        description: "Get the weather of a city",
        schema: z.object({
            city: z.string(),
        }),
    }
);

const getTime = tool(
    (input) => `The current time in ${input.city} is 3:00 PM.`,
    {
        name: "get_time",
        description : "Get current time for a given city",
        schema : z.object({
            city: z.string(),
        }),
    }
);

const agent = createAgent({
    model: new ChatOllama({
        model: "llama3.2",
        baseUrl: "http://localhost:11434",
    }),
    tools: [getWeather, getTime],
});

const response = await agent.invoke({
    messages: [{ role: "user", content: "What is the weather in New York?" }],
});

const longMessage = response.messages[response.messages.length - 1].content;
console.log(longMessage);