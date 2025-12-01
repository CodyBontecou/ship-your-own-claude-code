import { Sandbox } from '@vercel/sandbox'
import { generateAgentScript } from '@/app/generateAgentScript'
import { Writable } from 'stream'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
    const { prompt } = await req.json()

    const encoder = new TextEncoder()
    const stream = new TransformStream()
    const writer = stream.writable.getWriter()

    // Helper to send SSE messages
    const sendEvent = async (type: string, data: any) => {
        const message = `data: ${JSON.stringify({ type, data })}\n\n`
        await writer.write(encoder.encode(message))
    }

    // Create custom writable streams to capture output
    const createCaptureStream = (type: 'stdout' | 'stderr') => {
        return new Writable({
            write(chunk, encoding, callback) {
                const output = chunk.toString()
                sendEvent(type, { message: output }).then(() => callback()).catch(callback)
            }
        })
    }

    // Run sandbox in the background
    ;(async () => {
        try {
            const apiKey = process.env.ANTHROPIC_API_KEY
            const gitAccessToken = process.env.GIT_ACCESS_TOKEN

            if (!apiKey || !gitAccessToken) {
                await sendEvent('error', { message: 'Missing required environment variables' })
                await writer.close()
                return
            }

            await sendEvent('status', { message: 'Creating sandbox...' })

            const sandbox = await Sandbox.create({
                source: {
                    url: 'https://github.com/CodyBontecou/Instarep.ly.git',
                    type: 'git',
                    username: 'x-access-token',
                    password: gitAccessToken,
                },
                resources: { vcpus: 4 },
                runtime: 'node22',
            })

            await sendEvent('status', { message: 'Sandbox created' })

            // Install dependencies
            await sendEvent('status', { message: 'Installing @anthropic-ai/claude-agent-sdk...' })

            const installStdout = createCaptureStream('stdout')
            const installStderr = createCaptureStream('stderr')

            const installResult = await sandbox.runCommand({
                cmd: 'npm',
                args: ['install', '@anthropic-ai/claude-agent-sdk'],
                stdout: installStdout,
                stderr: installStderr,
            })

            if (installResult.exitCode !== 0) {
                await sendEvent('error', { message: 'Failed to install dependencies' })
                await writer.close()
                return
            }

            await sendEvent('status', { message: 'Dependencies installed successfully' })

            // Write the agent script
            await sendEvent('status', { message: 'Preparing agent script...' })
            const generatedScript = generateAgentScript(prompt, gitAccessToken)
            await sandbox.writeFiles([
                {
                    path: '/vercel/sandbox/verify.mjs',
                    content: Buffer.from(generatedScript),
                },
            ])

            await sendEvent('status', { message: 'Starting Claude Code agent...' })

            // Create custom stdout handler to parse agent messages
            const agentStdout = new Writable({
                write(chunk, encoding, callback) {
                    const output = chunk.toString()

                    // Try to parse as JSON (agent structured output)
                    try {
                        const parsed = JSON.parse(output)
                        // Handle completion messages separately
                        if (parsed.type === 'complete') {
                            sendEvent('complete', parsed.data || {}).then(() => callback()).catch(callback)
                        } else {
                            sendEvent('agent_message', parsed).then(() => callback()).catch(callback)
                        }
                    } catch {
                        // Regular stdout
                        sendEvent('stdout', { message: output }).then(() => callback()).catch(callback)
                    }
                }
            })

            const agentStderr = createCaptureStream('stderr')

            // Run the agent and stream output
            const agentResult = await sandbox.runCommand({
                cmd: 'node',
                args: ['verify.mjs'],
                env: {
                    ANTHROPIC_API_KEY: apiKey,
                },
                stdout: agentStdout,
                stderr: agentStderr,
            })

            if (agentResult.exitCode !== 0) {
                await sendEvent('error', {
                    message: 'Agent execution failed',
                    exitCode: agentResult.exitCode
                })
            } else {
                await sendEvent('complete', { success: true })
            }

        } catch (error) {
            await sendEvent('error', {
                message: error instanceof Error ? error.message : 'Unknown error'
            })
        } finally {
            await writer.close()
        }
    })()

    return new Response(stream.readable, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    })
}
