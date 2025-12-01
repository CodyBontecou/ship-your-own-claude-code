'use client'

export default function Home() {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <main className="flex h-full w-full max-w-5xl flex-col bg-white dark:bg-black">
                <Example />
            </main>
        </div>
    )
}

import {
    ModelSelector,
    ModelSelectorContent,
    ModelSelectorEmpty,
    ModelSelectorGroup,
    ModelSelectorInput,
    ModelSelectorItem,
    ModelSelectorList,
    ModelSelectorLogo,
    ModelSelectorLogoGroup,
    ModelSelectorName,
    ModelSelectorTrigger,
} from '@/components/ai-elements/model-selector'
import {
    PromptInput,
    PromptInputActionAddAttachments,
    PromptInputActionMenu,
    PromptInputActionMenuContent,
    PromptInputActionMenuTrigger,
    PromptInputAttachment,
    PromptInputAttachments,
    PromptInputBody,
    PromptInputButton,
    PromptInputFooter,
    PromptInputHeader,
    type PromptInputMessage,
    PromptInputProvider,
    PromptInputSubmit,
    PromptInputTextarea,
    PromptInputTools,
} from '@/components/ai-elements/prompt-input'
import {
    Conversation,
    ConversationContent,
    ConversationScrollButton,
} from '@/components/ai-elements/conversation'
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message'
import {
    Reasoning,
    ReasoningContent,
    ReasoningTrigger,
} from '@/components/ai-elements/reasoning'
import { Task, TaskContent, TaskItem, TaskTrigger } from '@/components/ai-elements/task'
import { Loader } from '@/components/ai-elements/loader'
import { usePromptInputController } from '@/components/ai-elements/prompt-input'
import { CheckIcon, GlobeIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { nanoid } from 'nanoid'

const models = [
    {
        id: 'gpt-4o',
        name: 'GPT-4o',
        chef: 'OpenAI',
        chefSlug: 'openai',
        providers: ['openai', 'azure'],
    },
    {
        id: 'gpt-4o-mini',
        name: 'GPT-4o Mini',
        chef: 'OpenAI',
        chefSlug: 'openai',
        providers: ['openai', 'azure'],
    },
    {
        id: 'claude-opus-4-20250514',
        name: 'Claude 4 Opus',
        chef: 'Anthropic',
        chefSlug: 'anthropic',
        providers: ['anthropic', 'azure', 'google', 'amazon-bedrock'],
    },
    {
        id: 'claude-sonnet-4-20250514',
        name: 'Claude 4 Sonnet',
        chef: 'Anthropic',
        chefSlug: 'anthropic',
        providers: ['anthropic', 'azure', 'google', 'amazon-bedrock'],
    },
    {
        id: 'gemini-2.0-flash-exp',
        name: 'Gemini 2.0 Flash',
        chef: 'Google',
        chefSlug: 'google',
        providers: ['google'],
    },
]

type MessageType = {
    key: string
    from: 'user' | 'assistant'
    versions: {
        id: string
        content: string
    }[]
    reasoning?: {
        content: string
        duration: number
    }
    tools?: {
        name: string
        description: string
        status: 'input-available' | 'in-progress' | 'complete' | 'error'
        parameters: Record<string, unknown>
        result: string | undefined
        error: string | undefined
    }[]
}

const PromptInputWrapper = ({ onSubmit, status }: { onSubmit: (message: PromptInputMessage) => void, status: 'submitted' | 'streaming' | 'ready' | 'error' }) => {
    const [model, setModel] = useState<string>(models[0].id)
    const [modelSelectorOpen, setModelSelectorOpen] = useState(false)
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const controller = usePromptInputController()
    const selectedModelData = models.find(m => m.id === model)

    const handleSubmitWithClear = async (message: PromptInputMessage) => {
        await onSubmit(message)
        // Clear the input after submission
        controller.textInput.clear()
        controller.attachments.clear()
    }

    return (
        <PromptInput globalDrop multiple onSubmit={handleSubmitWithClear}>
            <PromptInputHeader>
                <PromptInputAttachments>
                    {attachment => (
                        <PromptInputAttachment data={attachment} />
                    )}
                </PromptInputAttachments>
            </PromptInputHeader>
            <PromptInputBody>
                <PromptInputTextarea ref={textareaRef} />
            </PromptInputBody>
            <PromptInputFooter>
                <PromptInputTools>
                    <PromptInputActionMenu>
                        <PromptInputActionMenuTrigger />
                        <PromptInputActionMenuContent>
                            <PromptInputActionAddAttachments />
                        </PromptInputActionMenuContent>
                    </PromptInputActionMenu>
                    <ModelSelector
                        onOpenChange={setModelSelectorOpen}
                        open={modelSelectorOpen}
                    >
                        <ModelSelectorTrigger asChild>
                            <PromptInputButton>
                                {selectedModelData?.chefSlug && (
                                    <ModelSelectorLogo
                                        provider={
                                            selectedModelData.chefSlug
                                        }
                                    />
                                )}
                                {selectedModelData?.name && (
                                    <ModelSelectorName>
                                        {selectedModelData.name}
                                    </ModelSelectorName>
                                )}
                            </PromptInputButton>
                        </ModelSelectorTrigger>
                        <ModelSelectorContent>
                            <ModelSelectorInput placeholder="Search models..." />
                            <ModelSelectorList>
                                <ModelSelectorEmpty>
                                    No models found.
                                </ModelSelectorEmpty>
                                {['OpenAI', 'Anthropic', 'Google'].map(
                                    chef => (
                                        <ModelSelectorGroup
                                            heading={chef}
                                            key={chef}
                                        >
                                            {models
                                                .filter(
                                                    m => m.chef === chef
                                                )
                                                .map(m => (
                                                    <ModelSelectorItem
                                                        key={m.id}
                                                        onSelect={() => {
                                                            setModel(
                                                                m.id
                                                            )
                                                            setModelSelectorOpen(
                                                                false
                                                            )
                                                        }}
                                                        value={m.id}
                                                    >
                                                        <ModelSelectorLogo
                                                            provider={
                                                                m.chefSlug
                                                            }
                                                        />
                                                        <ModelSelectorName>
                                                            {m.name}
                                                        </ModelSelectorName>
                                                        <ModelSelectorLogoGroup>
                                                            {m.providers.map(
                                                                provider => (
                                                                    <ModelSelectorLogo
                                                                        key={
                                                                            provider
                                                                        }
                                                                        provider={
                                                                            provider
                                                                        }
                                                                    />
                                                                )
                                                            )}
                                                        </ModelSelectorLogoGroup>
                                                        {model ===
                                                        m.id ? (
                                                            <CheckIcon className="ml-auto size-4" />
                                                        ) : (
                                                            <div className="ml-auto size-4" />
                                                        )}
                                                    </ModelSelectorItem>
                                                ))}
                                        </ModelSelectorGroup>
                                    )
                                )}
                            </ModelSelectorList>
                        </ModelSelectorContent>
                    </ModelSelector>
                </PromptInputTools>
                <PromptInputSubmit status={status} />
            </PromptInputFooter>
        </PromptInput>
    )
}

const Example = () => {
    const [status, setStatus] = useState<
        'submitted' | 'streaming' | 'ready' | 'error'
    >('ready')
    const [messages, setMessages] = useState<MessageType[]>([])
    const [currentAssistantMessage, setCurrentAssistantMessage] = useState<MessageType | null>(null)
    const [statusMessages, setStatusMessages] = useState<string[]>([])

    const handleSubmit = async (message: PromptInputMessage) => {
        console.log('handleSubmit called with:', message)
        const hasText = Boolean(message.text)
        const hasAttachments = Boolean(message.files?.length)

        if (!(hasText || hasAttachments)) {
            console.log('No text or attachments, returning')
            return
        }

        setStatus('submitted')
        setStatusMessages([])

        // Add user message
        const userMessage: MessageType = {
            key: nanoid(),
            from: 'user',
            versions: [{
                id: nanoid(),
                content: message.text
            }]
        }
        console.log('Adding user message:', userMessage)
        setMessages(prev => {
            const newMessages = [...prev, userMessage]
            console.log('Updated messages:', newMessages)
            return newMessages
        })

        try {
            const response = await fetch('/api/sandbox', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt: message.text }),
            })

            if (!response.ok) {
                throw new Error('Failed to start sandbox')
            }

            setStatus('streaming')

            const reader = response.body?.getReader()
            const decoder = new TextDecoder()

            if (!reader) {
                throw new Error('No response body')
            }

            // Initialize assistant message
            const assistantMessageKey = nanoid()
            const assistantMessageId = nanoid()

            // Create initial assistant message
            setCurrentAssistantMessage({
                key: assistantMessageKey,
                from: 'assistant',
                versions: [{
                    id: assistantMessageId,
                    content: ''
                }],
                tools: [],
            })

            while (true) {
                const { done, value } = await reader.read()

                if (done) {
                    setStatus('ready')
                    // Finalize the assistant message
                    if (currentAssistantMessage) {
                        setMessages(prev => [...prev, currentAssistantMessage])
                        setCurrentAssistantMessage(null)
                    }
                    break
                }

                const chunk = decoder.decode(value, { stream: true })
                const lines = chunk.split('\n')

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const event = JSON.parse(line.slice(6))

                            if (event.type === 'agent_message') {
                                const agentData = event.data

                                // Clear status messages when agent starts responding
                                setStatusMessages([])

                                // Handle assistant text messages
                                if (agentData.type === 'assistant' && agentData.message?.content) {
                                    setCurrentAssistantMessage(prev => {
                                        if (!prev) return prev

                                        let newContent = prev.versions[0].content
                                        const newTools = [...(prev.tools || [])]

                                        for (const content of agentData.message.content) {
                                            if (content.type === 'text') {
                                                newContent += content.text
                                            } else if (content.type === 'tool_use') {
                                                // Track tool use with detailed description
                                                let description = `Using ${content.name}`
                                                const input = content.input || {}

                                                // Add tool-specific details
                                                if (content.name === 'Bash' && input.command) {
                                                    description = input.command
                                                } else if (content.name === 'Read' && input.file_path) {
                                                    description = `Reading ${input.file_path}`
                                                } else if (content.name === 'Write' && input.file_path) {
                                                    description = `Writing ${input.file_path}`
                                                } else if (content.name === 'Edit' && input.file_path) {
                                                    description = `Editing ${input.file_path}`
                                                } else if (content.name === 'Glob' && input.pattern) {
                                                    description = `Searching for ${input.pattern}`
                                                } else if (content.name === 'Grep' && input.pattern) {
                                                    description = `Grepping for "${input.pattern}"`
                                                }

                                                newTools.push({
                                                    name: content.name,
                                                    description,
                                                    status: 'in-progress',
                                                    parameters: input,
                                                    result: undefined,
                                                    error: undefined
                                                })
                                            }
                                        }

                                        return {
                                            ...prev,
                                            versions: [{
                                                ...prev.versions[0],
                                                content: newContent
                                            }],
                                            tools: newTools.length > 0 ? newTools : undefined
                                        }
                                    })
                                }

                                // Handle tool results
                                if (agentData.type === 'user' && agentData.message?.content) {
                                    for (const content of agentData.message.content) {
                                        if (content.type === 'tool_result') {
                                            // Update tool status
                                            setCurrentAssistantMessage(prev => {
                                                if (!prev || !prev.tools) return prev

                                                const newTools = [...prev.tools]
                                                const toolIndex = newTools.findIndex(t =>
                                                    t.status === 'in-progress'
                                                )
                                                if (toolIndex !== -1) {
                                                    newTools[toolIndex] = {
                                                        ...newTools[toolIndex],
                                                        status: content.is_error ? 'error' : 'complete',
                                                        result: typeof content.content === 'string'
                                                            ? content.content
                                                            : JSON.stringify(content.content),
                                                        error: content.is_error ? (typeof content.content === 'string' ? content.content : JSON.stringify(content.content)) : undefined
                                                    }
                                                }

                                                return {
                                                    ...prev,
                                                    tools: newTools
                                                }
                                            })
                                        }
                                    }
                                }
                            }

                            // Handle status updates
                            if (event.type === 'status') {
                                console.log('Status:', event.data.message)
                                setStatusMessages(prev => [...prev, event.data.message])
                            }

                            // Handle errors
                            if (event.type === 'error') {
                                setStatus('error')
                                setCurrentAssistantMessage(prev => {
                                    if (!prev) return prev
                                    return {
                                        ...prev,
                                        versions: [{
                                            ...prev.versions[0],
                                            content: prev.versions[0].content + `\n\n**Error:** ${event.data.message}`
                                        }]
                                    }
                                })
                            }

                            // Handle completion
                            if (event.type === 'complete') {
                                setStatus('ready')
                                setStatusMessages([])
                            }

                        } catch (e) {
                            console.error('Failed to parse event:', e)
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error:', error)
            setStatus('error')

            const errorMessage: MessageType = {
                key: nanoid(),
                from: 'assistant',
                versions: [{
                    id: nanoid(),
                    content: `**Error:** ${error instanceof Error ? error.message : 'Unknown error'}`
                }]
            }
            setMessages(prev => [...prev, errorMessage])
        }
    }

    // Combine finalized messages with current streaming message
    const allMessages = currentAssistantMessage
        ? [...messages, currentAssistantMessage]
        : messages

    console.log('Rendering with messages:', messages.length, 'currentAssistant:', currentAssistantMessage ? 'yes' : 'no')
    console.log('allMessages:', allMessages)

    return (
        <div className="relative flex size-full flex-col divide-y overflow-hidden">
            <Conversation>
                <ConversationContent>
                    {allMessages.length === 0 && statusMessages.length === 0 && <div className="p-4 text-center text-zinc-500">No messages yet. Send a message to get started!</div>}
                    {allMessages.length === 0 && statusMessages.length > 0 && (
                        <div className="flex items-center justify-center h-full">
                            <div className="w-full max-w-md">
                                <Task defaultOpen={true}>
                                    <TaskTrigger title="Setting up sandbox environment" />
                                    <TaskContent>
                                        {statusMessages.map((msg, idx) => (
                                            <TaskItem key={idx} className="flex items-center gap-2">
                                                <Loader size={12} />
                                                <span>{msg}</span>
                                            </TaskItem>
                                        ))}
                                    </TaskContent>
                                </Task>
                            </div>
                        </div>
                    )}
                    {allMessages.map((message) => {
                        console.log('Rendering message:', message)
                        return (
                        <Message from={message.from} key={message.key}>
                            <div>
                                {message.reasoning && (
                                    <Reasoning duration={message.reasoning.duration}>
                                        <ReasoningTrigger />
                                        <ReasoningContent>
                                            {message.reasoning.content}
                                        </ReasoningContent>
                                    </Reasoning>
                                )}
                                {message.tools && message.tools.length > 0 && (
                                    <div className="mb-2 space-y-1">
                                        {message.tools.map((tool, idx) => (
                                            <div
                                                key={idx}
                                                className="text-xs text-zinc-500 dark:text-zinc-400"
                                            >
                                                {tool.status === 'in-progress' && '🔄'}
                                                {tool.status === 'complete' && '✓'}
                                                {tool.status === 'error' && '✗'}{' '}
                                                <span className="font-mono">{tool.description}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <MessageContent>
                                    <MessageResponse>
                                        {message.versions[0].content}
                                    </MessageResponse>
                                </MessageContent>
                            </div>
                        </Message>
                        )
                    })}
                </ConversationContent>
                <ConversationScrollButton />
            </Conversation>

            <div className="w-full shrink-0 px-4 pb-4 pt-4">
                <PromptInputProvider>
                    <PromptInputWrapper onSubmit={handleSubmit} status={status} />
                </PromptInputProvider>
            </div>
        </div>
    )
}
