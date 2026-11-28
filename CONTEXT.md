# Agent Harness TUI

A starter interface for learners to connect a conversation agent to a terminal user experience

### Language

**Message**: Text submitted by the user as one turn of a conversation. Avoid: Prompt, query, command

**Response**: Test returned by the agent for a message. Avoid: Answer, completion, output
**Agent**: The learner-provided conversational capability that receives a message and produces a response. Avoid: Bot, model, backend 
**Session**: The messages and responses exchanged during one run of the application. A starter session exists only until the process exits. Avoid: Chat,thread, history