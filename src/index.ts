import 'dotenv/config';

import {runTui} from './tui/index';

const respond = async (message: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return `You said ${message}`;
};

runTui(respond);