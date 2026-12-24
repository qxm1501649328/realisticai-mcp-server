# Realistic AI MCP server

Generate and edit images from an MCP client with [Realistic AI](https://realisticai.net). Tasks use the same credits, moderation and history as the web editor.

[Create an API key](https://realisticai.net/settings/api-keys) with a paid account. Administrators also have access. The secret appears once. Store it in your client's private settings and keep it out of source control. Discovery works without a key. Every tool call requires one.

## Choose a connection

- **Streamable HTTP** works with direct public HTTPS image URLs. Connect to `https://realisticai.net/api/mcp` with `Authorization: Bearer <YOUR_API_KEY>`. The service also accepts `X-API-Key`.
- **Local stdio** supports local images as well as URLs. Install Node.js 22 or later and run `npx -y @realisticai/mcp-server` with `REALISTICAI_API_KEY` set. The process uploads selected files to Realistic AI before editing. Review tool calls that reference local paths.

Replace `<YOUR_API_KEY>` in the examples and restart your client after changing its configuration. Choose one connection per client.

### Claude Desktop

Add this entry to `claude_desktop_config.json`. Merge it into an existing `mcpServers` object if needed.

```json
{
  "mcpServers": {
    "realisticai": {
      "command": "npx",
      "args": ["-y", "@realisticai/mcp-server"],
      "env": { "REALISTICAI_API_KEY": "<YOUR_API_KEY>" }
    }
  }
}
```

### Claude Code

Use one of these commands in a private shell.

```sh
claude mcp add --transport http realisticai https://realisticai.net/api/mcp --header "Authorization: Bearer <YOUR_API_KEY>"
```

```sh
claude mcp add --env REALISTICAI_API_KEY="<YOUR_API_KEY>" --transport stdio realisticai -- npx -y @realisticai/mcp-server
```

### Codex

Use one of these commands in a private shell. For Streamable HTTP, Codex reads your key from the `REALISTICAI_API_KEY` environment variable.

```sh
export REALISTICAI_API_KEY="<YOUR_API_KEY>"
codex mcp add realisticai --url https://realisticai.net/api/mcp --bearer-token-env-var REALISTICAI_API_KEY
```

```sh
codex mcp add realisticai --env REALISTICAI_API_KEY="<YOUR_API_KEY>" -- npx -y @realisticai/mcp-server
```

### Gemini CLI

Merge this into `~/.gemini/settings.json` (use `httpUrl` for Streamable HTTP). The Claude Desktop stdio configuration also works here.

```json
{
  "mcpServers": {
    "realisticai": {
      "httpUrl": "https://realisticai.net/api/mcp",
      "headers": { "Authorization": "Bearer <YOUR_API_KEY>" }
    }
  }
}
```

### DeepSeek

Add this entry to your DeepSeek Harness (`dsh`) profile patch file (`$DSH_HOME/profiles/web/cordis.patch.yml`).

```yaml
- insert:
    - id: mcp-realisticai
      name: '@deepseek-ai/dsh-mcp-client'
      config:
        serverName: realisticai
        transport: streamable-http
        url: https://realisticai.net/api/mcp
        headers:
          Authorization: 'Bearer <YOUR_API_KEY>'
```

### Cursor

Add the following to `~/.cursor/mcp.json`. For local files, use the Claude Desktop example in the same file.

```json
{
  "mcpServers": {
    "realisticai": {
      "url": "https://realisticai.net/api/mcp",
      "headers": { "Authorization": "Bearer <YOUR_API_KEY>" }
    }
  }
}
```

### VS Code

Open **MCP: Open User Configuration** and add the following. VS Code prompts for your key.

```json
{
  "inputs": [
    { "id": "realisticai-key", "type": "promptString", "description": "Realistic AI API key", "password": true }
  ],
  "servers": {
    "realisticai": {
      "type": "http",
      "url": "https://realisticai.net/api/mcp",
      "headers": { "Authorization": "Bearer ${input:realisticai-key}" }
    }
  }
}
```

### Antigravity

Open the MCP configuration editor and merge this into `mcp_config.json`. The Claude Desktop stdio configuration also works here.

```json
{
  "mcpServers": {
    "realisticai": {
      "serverUrl": "https://realisticai.net/api/mcp",
      "headers": { "Authorization": "Bearer <YOUR_API_KEY>" }
    }
  }
}
```

## Tools

| Tool | Usage |
| --- | --- |
| `list_models` | Find recommended image models, supported aspect ratios, sizes and credit costs. |
| `get_account_credits` | Check your balance and API access. |
| `generate_photo` | Supply a `prompt` and optionally a `model`, `aspect_ratio` and `resolution` from the catalog. |
| `edit_photo` | Supply a `prompt` and `image_urls`. The local server also accepts `image_paths` and local paths inside `image_urls`. |
| `get_task_status` | Supply your `task_id` to check progress and retrieve approved image URLs. |

For example, call `edit_photo` through stdio with the following arguments.

```json
{
  "prompt": "Restore natural skin tones and keep the original film grain.",
  "style": "portrait",
  "image_paths": ["~/Pictures/portrait.jpg"],
  "wait": false
}
```

Edits accept JPEG, PNG, WebP, GIF, HEIC and HEIF uploads up to 10 MB per file. Models may impose additional restrictions. When both arrays are present, `image_urls` comes first. Use direct HTTPS links without redirects. Both photo tools accept an optional `style` of `portrait`, `product`, `interior`, `architecture`, `cinematic` or `street`. Your prompt takes priority over style guidance. GPT Image prices can vary with prompt length and reference count.

Both image tools wait up to 45 seconds by default. Set `wait_timeout_seconds` to a value from 0 to 55 or use `wait: false`. If the status is `processing`, call `get_task_status` after five seconds with the same task ID. Resubmitting creates a separate billable task.

Each account can have five active keys, five concurrent image tasks, ten submissions per rolling minute and twenty uploads per rolling minute. Revoke lost keys in [Settings](https://realisticai.net/settings/api-keys).

## Development

Run `npm install`, `npm run build` and `npm test`. Start the compiled server with `node dist/cli.js`. For a trusted test service, set `REALISTICAI_MCP_URL` to its full MCP endpoint. The proxy sends credentials to this endpoint and uploads to `/api/mcp/upload` on the same origin. HTTP is accepted only on loopback.

MIT licensed.
