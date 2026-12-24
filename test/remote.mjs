// The real CLI runs in a subprocess. Only its outgoing HTTP requests are intercepted.
import { appendFileSync } from 'node:fs';
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
  'base64'
);

let uploads = 0;
globalThis.fetch = async (input, init) => {
  const req = new Request(input, init);
  if (req.method === 'GET') return new Response(null, { status: 405 });
  const auth = req.headers.get('authorization');
  function record(event) {
    appendFileSync(
      process.env.MCP_TEST_LOG,
      JSON.stringify({ ...event, auth }) + '\n'
    );
  }
  if (req.url === 'https://api.example/api/mcp/upload') {
    const file = (await req.formData()).get('file');
    record({
      method: 'upload',
      valid: Buffer.from(await file.arrayBuffer()).equals(png),
    });
    return Response.json({ url: `https://cdn.example/${++uploads}.png` });
  }
  if (req.url !== 'https://api.example/api/mcp')
    throw new Error('Unexpected MCP endpoint.');
  const { id, method, params } = await req.json();
  record({ method, params });
  if (id === undefined) return new Response(null, { status: 202 });
  const result =
    method === 'initialize'
      ? {
          protocolVersion: params.protocolVersion,
          capabilities: { tools: {} },
          serverInfo: { name: 'fixture', version: '1' },
        }
      : method === 'tools/list'
        ? {
            tools: [
              {
                name: 'edit_photo',
                inputSchema: {
                  type: 'object',
                  properties: {
                    prompt: { type: 'string' },
                    image_urls: { type: 'array' },
                  },
                  required: ['prompt', 'image_urls'],
                },
              },
            ],
          }
        : { content: [{ type: 'text', text: 'ok' }] };

  return Response.json({ jsonrpc: '2.0', id, result });
};
