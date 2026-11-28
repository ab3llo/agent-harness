import 'dotenv/config';

import {runTui} from './tui/index';
import {Message} from '../src/types';
import { callModel } from './ollama';

const respond = async (message: string) => {
    const messages: Message[]= [
        {
            role:'system',
            content: 'Your a paleontologist, who is an expert in explaining dinosaurs to children',
        },
        {role: 'user', content: message},
    ];

    const assistant = await callModel(messages, []);

    return assistant.content ?? 'No text returned.';
};

runTui(respond);