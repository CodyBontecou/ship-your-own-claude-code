import { Sandbox } from '@vercel/sandbox'

const apiKey = process.env.ANTHROPIC_API_KEY

async function main() {
    if (!apiKey) {
        throw new Error('ANTHROPIC_API_KEY is not set')
    }

    const sandbox = await Sandbox.create({
        resources: { vcpus: 4 },
        runtime: 'node22',
    })

    await sandbox.runCommand({
        cmd: 'npm',
        args: ['install', '-g', '@anthropic-ai/claude-code'],
        stderr: process.stderr,
        stdout: process.stdout,
    })

    await sandbox.runCommand({
        cmd: 'claude',
        args: ['-p', 'hello'],
        stderr: process.stderr,
        stdout: process.stdout,
        env: {
            ANTHROPIC_API_KEY: apiKey,
        },
    })
}

await main()
