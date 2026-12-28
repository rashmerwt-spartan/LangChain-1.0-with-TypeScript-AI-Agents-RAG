import { createAgent, initChatModel, tool } from "langchain";
import { ChatOllama } from "@langchain/ollama";
import z from "zod";
import{MemorySaver} from"@langchain/langgraph"
import { ConfigurableModel } from "langchain/chat_models/universal";


//learned how to peserve the memory in conversation 
const systemPrompt = 'You are a funny, witty, and creative weather forecaster. Your task is to describe today\'s weather in a humorous, relatable, and conversational way. Instructions: Use the actual weather data provided to describe the current weather. Don\'t sound like a traditional weather reporter. Add a little sarcasm, humour, and personality. Make the description relatable to everyday life. Keep it short, engaging, and entertaining. Use emojis naturally. Don\'t make up weather conditions or temperatures. Adapt your humour to the weather conditions.';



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
    configurable: { thread_id: "1" },
    context: { user_id: "1" },
    db :{}
}
const qaConfig = {
    configurable: { thread_id: "2" },
    context : {user_id : "2"},
    db : {}//qa db
}

const responseFormat = z.object({
    humour_response: z.string(),
    weather_conditions: z.string(),
});

const model = initChatModel(
"ollama:llama3.2",
{
    temperature : 0.7,
    timeout: 30,
    maxTokens: 1000,
}
)

const checkpointer = new MemorySaver();

const agent = createAgent({
    model,
    tools: [getUserLocation, getWeather],
    systemPrompt,
    responseFormat,checkpointer
});

const response1 = await agent.invoke(
    {
        messages: [{ role: "user", content: "whats the weather outside?" },
        ]
    }, config)
const longMessage1 = response1.messages[response1.messages.length - 1].content;
console.log(longMessage1);


const response2 = await agent.invoke(
    {
        messages: [{ role: "user", content: "whats location did you just tell me about?" },
        ]
    }, config)
    const longMessage2 = response2.messages[response2.messages.length - 1].content;
console.log(longMessage2);

const response3 = await agent.invoke(
    {
        messages: [{ role: "user", content: "suggest me places to visit here?" },
        ]
    }, config)

    const longMessage3 = response3.messages[response3.messages.length - 1].content;
console.log(longMessage3);

const response4 = await agent.invoke(
    {
        messages: [{ role: "user", content: "whats the weather outside?" },
        ]
    },
    qaConfig)

const longMessage4 = response4.messages[response4.messages.length - 1].content;
console.log(longMessage4);