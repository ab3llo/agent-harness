import 'dotenv/config';
import {resolve} from 'node:path';
import {mkdir, realpath} from 'node:fs/promises';
import process from 'node:process';

import {runTui} from './tui/index';
import {runAgent} from './agent';
import {loadSession, saveSession} from './session';
import {AgentHooks, Message} from './types';
import {tools} from './tools';

const main = async (): Promise<void> => {
    const configuredRoot = resolve(process.cwd(), 'workspace');
    await mkdir(configuredRoot, {recursive: true});
    const workspaceRoot = await realpath(configuredRoot);
    let messages:Message[] = await loadSession();

    const respond = async (message: string, hooks?: AgentHooks):Promise<string> => {
        const activeHooks: AgentHooks = hooks ?? {
            emit(){},
            approve: ()=> Promise.resolve(false),
        };

        const result = await runAgent(
            message,
            {...activeHooks, workspaceRoot},
            messages,
            tools,
        )
        messages = result.messages;
        await saveSession(messages);
        return result.answer;
    };

    runTui(respond);
}

void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
});