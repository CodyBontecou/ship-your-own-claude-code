export function generateAgentScript(gitAccessToken: string): string {
    return `
import { query } from '@anthropic-ai/claude-agent-sdk';

console.log('SDK imported successfully');
console.log('SDK is ready to use');

const result = query({
        prompt: "Update the onboarding button to be bright red. Once updated, create a pull request to github with these changes",
        options: {
            permissionMode: 'acceptEdits', // Auto-accept file edits
            maxTurns: 20, // Limit agent iterations
            allowedTools: [
                      'Read',
                      'Write',
                      'Edit',
                      'Bash',
                      'Glob',
                      'Grep',
                      // GitHub MCP tools - format is mcp__<server-name>__<tool-name>
                      'mcp__github__create_branch',
                      'mcp__github__create_pull_request',
                      'mcp__github__list_pull_requests',
                      'mcp__github__get_pull_request',
                      'mcp__github__create_issue',
                      'mcp__github__list_issues',
                      'mcp__github__get_issue',
                      'mcp__github__create_or_update_file',
                      'mcp__github__search_repositories',
                      'mcp__github__get_file_contents',
            ],
            systemPrompt: {
                type: 'preset',
                preset: 'claude_code',
                append: 'Focus on making minimal, targeted changes to fix the specific issue. Follow existing code patterns and style.',
            },
            mcpServers: {
              github: {
                  command: "npx",
                  args: ["-y", "@modelcontextprotocol/server-github"],
                  env: {
                      GITHUB_PERSONAL_ACCESS_TOKEN: "${gitAccessToken}"
                  }
              }
          },
        },
    })

    for await (const message of result) {
        console.log(JSON.stringify({ type: message.type, data: message }))

        if (message.type === 'result' && message.is_error) {
            console.error('Agent completed with errors')
            process.exit(1)
        }
    }

  console.log(JSON.stringify({ type: 'complete', data: { success: true } }))
  process.exit(0)
`
}
