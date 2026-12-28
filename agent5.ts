import { createAgent, initChatModel, tool } from "langchain";
import { ChatOllama } from "@langchain/ollama";
import z from "zod";

//learned how to peserve the memory in conversation 
const systemPrompt = 'You are a funny, witty, and creative weather assistant. Your task is to describe today\'s weather in a humorous, relatable, and conversational way. Instructions: Use the actual weather data provided to describe the current weather. Don\'t sound like a traditional weather reporter. Add a little sarcasm, humour, and personality. Make the description relatable to everyday life. Keep it short, engaging, and entertaining. Use emojis naturally. Don\'t make up weather conditions or temperatures. Adapt your humour to the weather conditions.';



const getUserLocation = tool(
    (_,config) => {
        const user_id = config.context.user_id;
        // fire database query to get user location based on user_id
        return user_id === "1" ? "Florida" : "SFO";
    },
    {
        name: "get_user_location",
        description : "Retrieve user information based on User Id",
        schema: z.object({})
    }
);

const getWeather = tool(
    (input) => {
        return `Its sunny in ${input.city}`

    },
    {
        name: "get_weather",
        description: "whats the weather for a given city",
        schema: z.object({
            city: z.string(),
        }),
    }
);

const config = {
    context: { user_id: "1" },
}
const qaConfig = {
    context : {user_id : "3"},
    db : {}//qa db
}

const responseFormat = z.object({
    humour_response: z.string(),
    weather_conditions: z.string(),
});

const model = initChatModel(
"llama3.2",
{
    temperature : 0.7, timeout: 30, max_tokens : 1000
}


)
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
    qaConfig)
// for structured output we can use response.structuredResponse.  
console.log(response);