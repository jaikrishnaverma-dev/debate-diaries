import { CopilotRuntime, OpenAIAdapter } from '@copilotkit/runtime';
import { factCheckClaim, searchSources, getBustedMyths } from '@/actions/factCheck';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const runtimeInstance = new CopilotRuntime({
    actions: [
      {
        name: 'factCheckClaim',
        description: 'Fact-checks a claim made in a debate',
        parameters: [
          { name: 'claim', type: 'string', description: 'The claim to fact-check' },
          { name: 'messageId', type: 'string', description: 'Message ID' },
          { name: 'groupId', type: 'string', description: 'Group ID' },
        ],
        handler: async (args: any) => {
          return await factCheckClaim(args);
        },
      },
      {
        name: 'searchSources',
        description: 'Search for credible sources',
        parameters: [
          { name: 'query', type: 'string', description: 'Search query' },
        ],
        handler: async (args: any) => {
          return await searchSources(args);
        },
      },
      {
        name: 'getBustedMyths',
        description: 'Get frequently corrected myths',
        parameters: [
          { name: 'groupId', type: 'string', description: 'Group ID' },
        ],
        handler: async (args: any) => {
          return await getBustedMyths(args);
        },
      },
    ],
  });

  const adapter = new OpenAIAdapter();
  const response = await (runtimeInstance as any).handleRequest(req, adapter);
  return response;
}