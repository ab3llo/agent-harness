import {useState} from 'react';
import {Box, Text, render} from 'ink';
import TextInput from 'ink-text-input';
import { AgentHooks } from '../types';
// Let TUI pass interface hooks into the harness boundary
export type Respond = (
    message: string,
    hooks: AgentHooks,
) => Promise<string>;

type TranscriptEntry = {
    role: 'user' | 'agent' | 'event' | 'approval' |'error';
    text: string;
};

type PendingApproval = {
    action: string;
    resolve: (approved: boolean) => void;
}

type AppProps = {
    respond: Respond
}


const labelFor = (role: TranscriptEntry['role']): string => {
    if(role === 'user') return 'You';
    if(role === 'agent') return 'Agent';
    if(role === 'event') return 'Event';
    if(role === 'approval') return 'Approval';
    return 'Error';
}

const colorFor = (role: TranscriptEntry['role']): string => {
    if(role === 'user') return 'cyan';
    if(role === 'agent') return 'green';
    if(role === 'event') return 'yellow';
    if(role === 'approval') return 'magenta';
    return 'red';
}

const App = ({respond}: AppProps) => {
    const [input, setInput] = useState('');
    const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
    const [isThinking, setIsThinking] = useState(false);
    const [approval, setApproval] = useState<PendingApproval|null>(null);

    const append = (entry: TranscriptEntry):void => {
        setTranscript(entries => [...entries, entry]);
    }

    const settleApproval = (message: string): boolean => {
        if(!approval) return false;

        //record the decision before releasing the waiting executor
        const pending = approval;
        const approved = /^y(es)?$/i.test(message);
        setInput('');
        setApproval(null);
        append({
            role: 'approval',
            text: `${approval ? 'Approved' : 'Denied'}:${pending.action}`
        });
        pending.resolve(approved);
        return true;
    }
    const submit = async (value: string) => {
        const message = value.trim();

        if(settleApproval(message)){
            return;
        }
        if(!message || isThinking){
            return
        }
        setInput('');
        setTranscript(entries => [...entries, {role: 'user', text: message}]);
        setIsThinking(true);

        const hooks: AgentHooks = {
            emit(text) {
                append({role:'event', text});
            },
            approve(action){
                return new Promise<boolean>(resolveApproval => {
                    setApproval({action, resolve: resolveApproval})
                })
            }
        }

        try {
            const response = await respond(message, hooks);
            setTranscript(entries => [...entries, {role: 'agent', text: response}]);
        } catch(error) {
            console.error('Agent failed to respond:', error);
            setTranscript(entries => [...entries, {role: 'error', text: 'Something went wrong try again'}]);

        } finally {
            setIsThinking(false);
        }
    }

      return (
        <Box flexDirection="column" padding={1}>
            <Box marginBottom={1}>
                <Text bold>J.A.R.V.I.S</Text>
            </Box>
            {transcript.map((entry, index)=> (
                <Box key={index}>
                    <Text bold color={colorFor(entry.role)}>
                        {labelFor(entry.role) }: {''}
                    </Text>
                    <Text color={entry.role === 'error' ? 'red' : undefined}>
                        {entry.text}
                    </Text>
                </Box>
            ))}
            {approval ? (
                <Text color={"magenta"}>
                    Approve "{approval.action} ? Type y to approve. Any other response denies approval."
                </Text>
                ):null}
            <Box marginTop={1}>
                {isThinking && !approval ? (
                    <Text color="cyan">Thinking...</Text>
                ): (
                    <Box>
                        <Text color="cyan">{approval ? 'Approve> ':'> '}</Text>
                        <TextInput
                            value={input}
                            onChange={setInput}
                            onSubmit={value => void submit(value)}
                            placeholder={approval ? 'y/N': 'Type a message'}
                            focus={!isThinking || approval != null}
                        />
                        {input.length === 0 && <Text> Type a message</Text>}
                    </Box>
                )}
            </Box>
            <Box marginTop={1}>
                <Text>
                    <Text color="cyan">Ctrl+C</Text> to exit
                </Text>
            </Box>
        </Box>
    );
}

export const runTui = (respond:Respond):void => {
    render(<App respond={respond}/>)
}