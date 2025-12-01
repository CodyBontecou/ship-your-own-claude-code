'use server'

import { Sandbox } from '@vercel/sandbox'
import { generateAgentScript } from './generateAgentScript'

export async function main(prompt: string) {
    const apiKey = process.env.ANTHROPIC_API_KEY
    const gitAccessToken = process.env.GIT_ACCESS_TOKEN

    if (!apiKey) {
        throw new Error('ANTHROPIC_API_KEY is not set')
    }

    if (!gitAccessToken) {
        throw new Error('GIT_ACCESS_TOKEN is not set')
    }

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

    await sandbox.runCommand({
        cmd: 'npm',
        args: ['install', '@anthropic-ai/claude-agent-sdk'],
        stderr: process.stderr,
        stdout: process.stdout,
    })

    const generatedScript = generateAgentScript(prompt, gitAccessToken)

    await sandbox.writeFiles([
        {
            path: '/vercel/sandbox/verify.mjs',
            content: Buffer.from(generatedScript),
        },
    ])

    await sandbox.runCommand({
        cmd: 'node',
        args: ['verify.mjs'],
        stderr: process.stderr,
        stdout: process.stdout,
        env: {
            ANTHROPIC_API_KEY: apiKey,
        },
    })
}
