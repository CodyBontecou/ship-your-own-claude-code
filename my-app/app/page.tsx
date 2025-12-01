'use client'

import { main } from './main'

export default function Home() {
    const handleClick = async () => await main()

    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
                <div className="mt-auto w-full">
                    <Example />
                </div>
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
    type PromptInputMessage,
    PromptInputProvider,
    PromptInputSpeechButton,
    PromptInputSubmit,
    PromptInputTextarea,
    PromptInputTools,
    usePromptInputController,
} from '@/components/ai-elements/prompt-input'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { CheckIcon, GlobeIcon } from 'lucide-react'
import { useRef, useState } from 'react'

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

const SUBMITTING_TIMEOUT = 200
const STREAMING_TIMEOUT = 2000

const Example = () => {
    const [model, setModel] = useState<string>(models[0].id)
    const [modelSelectorOpen, setModelSelectorOpen] = useState(false)
    const [status, setStatus] = useState<
        'submitted' | 'streaming' | 'ready' | 'error'
    >('ready')
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const selectedModelData = models.find(m => m.id === model)

    const handleSubmit = async (message: PromptInputMessage) => {
        const hasText = Boolean(message.text)
        const hasAttachments = Boolean(message.files?.length)

        if (!(hasText || hasAttachments)) {
            return
        }

        setStatus('submitted')

        // eslint-disable-next-line no-console
        console.log('Submitting message:', message)
        await main(message.text)

        setTimeout(() => {
            setStatus('streaming')
        }, SUBMITTING_TIMEOUT)

        setTimeout(() => {
            setStatus('ready')
        }, STREAMING_TIMEOUT)
    }

    return (
        <div className="size-full">
            <PromptInputProvider>
                <PromptInput globalDrop multiple onSubmit={handleSubmit}>
                    <PromptInputAttachments>
                        {attachment => (
                            <PromptInputAttachment data={attachment} />
                        )}
                    </PromptInputAttachments>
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
                            <PromptInputSpeechButton
                                textareaRef={textareaRef}
                            />
                            <PromptInputButton>
                                <GlobeIcon size={16} />
                                <span>Search</span>
                            </PromptInputButton>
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
            </PromptInputProvider>
        </div>
    )
}
