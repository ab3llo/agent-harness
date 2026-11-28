import {randomUUID} from 'node:crypto';
import {Ollama} from 'ollama';
import type {
    ChatRequest,
    Message as OllamaMessage,
    Tool,
    ToolCall as OllamaToolCall,
} from 'ollama';


import type {AssistantMessage, Message, ToolCall, ToolSpec} from './types.ts';


export const MODEL = 'inkling-2-mini';


const ollama = new Ollama();

const toOllamaMessages = (messages: Message[]):OllamaMessage[] => {
    const toolNames = new Map<string,string>();
    return messages.map((message):OllamaMessage => {
        switch(message.role){
            case 'system':
            case 'user':
                return {role: message.role, content: message.content};
            case 'assistant':
                for (const call of message.tool_calls ??[]){
                    toolNames.set(call.id, call.function.name);
                }
                return {
                    role: 'assistant',
                    content: message.content ?? '',
                    tool_calls: message.tool_calls?.map( call => ({
                        function: {
                            name: call.function.name,
                            arguments: call.function.arguments 
                                ? JSON.parse(call.function.arguments)
                                : {},
                        },
                    })),
                };
            case 'tool':
                return {
                    role: 'tool',
                    content: message.content,
                    tool_name: toolNames.get(message.tool_call_id),
                }
        }
    })
}

// Ollama tool calls -> your tool calls (Ollama doesn't give ids, so make them)
const fromOllamaToolCalls = (
    calls: OllamaToolCall[] | undefined,
): ToolCall[] | undefined => {
    if (!calls || calls.length === 0) {
        return undefined;
    }

    return calls.map((call): ToolCall => ({
        id: randomUUID(),
        type: 'function',
        function: {
            name: call.function.name,
            arguments: JSON.stringify(call.function.arguments),
        },
    }));
};


const callModel = async (messages: Message[],
    tools: ToolSpec[],
): Promise<AssistantMessage> => {
    const body: ChatRequest & {stream:false} = {
        model: MODEL,
        messages: toOllamaMessages(messages),
        stream: false,
        tools: tools.length > 0 ? tools.map(tool => tool.definition as Tool): undefined,
    };

    const response = await ollama.chat(body);

    return {
        role: 'assistant',
        content: response.message.content || null,
        tool_calls: fromOllamaToolCalls(response.message.tool_calls),
    }
}