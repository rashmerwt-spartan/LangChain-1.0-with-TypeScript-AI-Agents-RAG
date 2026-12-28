import { createAgent, tool } from "langchain";
import { ChatOllama } from "@langchain/ollama";
import z from "zod";

//learned how to give tools access to the agent.
const getUserLocation = tool(
    (_, config) => {
        const user_id = config.context.user_id;
        // fire database query to get user location based on user_id
        return user_id === "1" ? "New York" : "Lapland";
    },
    {
        name: "getUserLocation",
        description: "Get the user information based on user ID",
        schema: z.object({}),
    }
);

const getWeather = tool(
    (input) => `It is always sunny in ${input.city}.`,
    {
        name: "getWeather",
        description: "whats the weather outside",
        schema: z.object({
            city: z.string(),
        }),
    }
);

const config = {
    context: { user_id: "1" },
};

const agent = createAgent({
    model: new ChatOllama({
        model: "llama3.2",
        baseUrl: "http://localhost:11434",
    }),
    tools: [getUserLocation, getWeather],
});

const response = await agent.invoke(
    {
        messages: [{ role: "user", content: "whats the weather outside?" }],
    },
    config
);

console.log(response);

    