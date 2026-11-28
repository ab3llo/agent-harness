import 'dotenv/config';

import {runTui} from './tui/index';
import {resolve} from 'node:path';
import {mkdir, realpath} from 'node:fs/promises';
import process from 'node:process';
import {runAgent} from './agent';
import {AgentHooks, Message} from './types';

const main = async (): Promise<void> => {
    const configuredRoot = resolve(process.cwd(), 'workspace');
    await mkdir(configuredRoot, {recursive: true});
    const workspaceRoot = await realpath(configuredRoot);
    let messages:Message[] = [];

    const respond = async (message: string, hooks?: AgentHooks):Promise<string> => {
        const activeHooks: AgentHooks = hooks ?? {
            emit(){},
            approve: ()=> Promise.resolve(false),
        };

        const result = await runAgent(
            message,
            {...activeHooks, workspaceRoot},
            messages,
        )
        messages = result.messages;
        return result.answer;
    };

    runTui(respond);
}

void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
});