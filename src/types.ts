export interface ToolCall {
    id: string;
    type: 'function';
    function: {
        name: string;
        arguments: string;
    };
}


export interface SystemMessage {
    role: 'system';
     content: string;
}

export interface UserMessage {
    role: 'user';
     content: string;
}

export interface AssistantMessage {
    role: 'assistant';
    content:  string | null;
    tool_calls?: ToolCall[];
}

export interface ToolMessage {
    role: 'tool';
    tool_call_id: string;
    content: string;
}


// unifies system instructions, user input, assistant output and correlated tool results
export type Message = SystemMessage | UserMessage | AssistantMessage | ToolMessage

// Describes the tool arguments
export interface ObjectSchema  {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
    additionalProperties?: boolean;
}

// gives model a tool name , purpose and accepted shape
export interface ToolDefinition  {
    type: 'function';
    function: {
        name: string;
        description: string;
        parameters: ObjectSchema;
    }
}

// lets caller observe events or decided a proposed action is approved.
export interface AgentHooks {
    emit(text: string) :void;
    approve(action:string): Promise<boolean>;
}

// combines the caller hooks within the bounded workspace location
export interface ToolContext extends AgentHooks {
    workspaceRoot: string;
}

// pairs each mode facing definition with a local executer
export interface ToolSpec {
    definition: ToolDefinition;
    execute(
        args: Record<string, unknown>,
        context: ToolContext
    ): Promise<unknown>;
}

// gives every tool a call structured success or failure shape
export type ToolExecutionResult = {ok: true; data: unknown} | {ok:false; error: string};

// keeps the provider response shape at the adapter boundary
export interface ChatCompletionResponse {
    choices: Array<{
        message: AssistantMessage;
    }>;
}

//returns complete message trace plus final answer
export interface AgentRunResult {
    messages: Message[];
    answer: string;
}