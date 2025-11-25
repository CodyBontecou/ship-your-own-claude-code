import { Sandbox } from '@vercel/sandbox'

async function main() {
    const sandbox = await Sandbox.create({
        resources: { vcpus: 4 },
        runtime: 'node22',
    })

    await sandbox.runCommand({
        cmd: 'echo',
        args: ['This is a log message'],
        stderr: process.stderr,
        stdout: process.stdout,
    })
}

await main()
