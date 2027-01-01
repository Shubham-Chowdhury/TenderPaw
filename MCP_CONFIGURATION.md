# TenderPaws — MCP Server Configuration & Verification

## 1. Configuration File Locations

- **Global Antigravity MCP config:** `C:\Users\HP\.gemini\config\mcp_config.json` (updated cleanly from empty `{"mcpServers": {}}`; no secrets stored).
- **Plugin-managed MCP servers (not duplicated in global config):**
  - `figma` plugin: `C:\Users\HP\.gemini\config\plugins\figma\mcp_config.json` (`https://mcp.figma.com/mcp`)
  - `context7` plugin: provides `context7_context7`
  - `gemini-api` plugin: provides `gemini-api_gemini-api-docs`

---

## 2. Configured & Verified MCP Servers

Every local stdio server below was live-tested via JSON-RPC 2.0 (`initialize` → `notifications/initialized` → `tools/list`) using Node.js and `npx.cmd` on Windows.

| Server ID | Source / Transport | Status | Verified Server Info | Tool Count | Sample Discovered Tools |
| --- | --- | --- | --- | ---: | --- |
| `chrome-devtools` | Official `chrome-devtools-mcp@latest` (stdio via `npx.cmd`, `--no-usage-statistics`) | **Connected & Verified** (749 ms) | `chrome_devtools` v`1.17.0` (MCP `2024-11-05`) | 38 | `click`, `close_page`, `drag`, `emulate`, `evaluate_script`, `fill`, `fill_form`, `get_console_message`, `get_css_styles`, `get_devtools_comments`, `get_network_request`, `handle_dialog` |
| `playwright` | Official Microsoft `@playwright/mcp@latest` (stdio via `npx.cmd`, `--browser=chrome`) | **Connected & Verified** (1,931 ms) | `Playwright` v`1.67.0-alpha-2026-12-17` (MCP `2024-11-05`) | 25 | `browser_close`, `browser_resize`, `browser_console_messages`, `browser_handle_dialog`, `browser_emulate_media`, `browser_evaluate`, `browser_file_upload`, `browser_drop`, `browser_find`, `browser_fill_form`, `browser_press_key`, `browser_type` |
| `shadcn` | Official `shadcn@latest mcp` (stdio via `npx.cmd`) | **Connected & Verified** (7,364 ms) | `shadcn` v`1.0.0` (MCP `2024-11-05`) | 7 | `get_project_registries`, `list_items_in_registries`, `search_items_in_registries`, `view_items_in_registries`, `get_item_examples_from_registries`, `get_add_command_for_items`, `get_audit_checklist` |
| `figma_figma` | Already installed `figma` plugin (`https://mcp.figma.com/mcp`, Streamable HTTP) | **Authenticated & Live-Verified** | `whoami` succeeded (`View` seat, `starter` tier, `code_layers_enabled: true`, `specs_enabled: true`; note starter/view limits apply) | Full plugin toolset | `whoami`, `get_design_context`, `get_screenshot`, `get_metadata`, `get_code_connect_map`, `use_figma` |
| `context7_context7` | Installed `context7` plugin | **Connected & Live-Verified** | `resolve-library-id` returned `/vercel/next.js` (9,161 snippets) | 2 | `resolve-library-id`, `query-docs` |
| `gemini-api_gemini-api-docs` | Already installed `gemini-api` plugin | **Active (pre-installed)** | Provided by plugin | Active | `gemini_search_docs`, `gemini_get_doc` |
| `21st.dev` | Official remote `https://21st.dev/api/mcp` (Streamable HTTP) | **Not configured (awaiting API key)** | Endpoint reachable (`HTTP 401`, JSON-RPC `-32001`: missing `x-api-key` / Bearer) | N/A until key added | UI component discovery & generation |

---

## 3. Exact `C:\Users\HP\.gemini\config\mcp_config.json`

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx.cmd",
      "args": [
        "-y",
        "chrome-devtools-mcp@latest",
        "--no-usage-statistics"
      ]
    },
    "playwright": {
      "command": "npx.cmd",
      "args": [
        "-y",
        "@playwright/mcp@latest",
        "--browser=chrome"
      ]
    },
    "shadcn": {
      "command": "npx.cmd",
      "args": [
        "-y",
        "shadcn@latest",
        "mcp"
      ]
    }
  }
}
```

### Why `npx.cmd` instead of `npx`?
Windows PowerShell Execution Policy blocks `C:\Program Files\nodejs\npx.ps1`. Using `npx.cmd` avoids `PSSecurityException` and starts cleanly from Antigravity's Language Server.

### Why is `chrome-devtools` in `mcp_config.json`?
The pre-installed `chrome-devtools-plugin` (v`1.14.0`) ships **7 skills** (`a11y-debugging`, `chrome-devtools`, `debug-optimize-lcp`, etc.) with **no `mcp_config.json`**. Adding the official `chrome-devtools-mcp@latest` server pairs those skills with live DevTools inspection tools.

### Why is `figma` NOT duplicated in `mcp_config.json`?
The `figma` plugin already configures `https://mcp.figma.com/mcp`. Duplicating it would create conflicting server entries.

---

## 4. Name Collision Check

- Global config servers: `chrome-devtools`, `playwright`, `shadcn`
- Active plugin servers: `figma_figma`, `context7_context7`, `gemini-api_gemini-api-docs`
- **Collisions:** None (`0`).

---

## 5. Manual Authentication / Setup Instructions

### A. Figma MCP (Verified)
Already authenticated via the `figma` plugin (`whoami` returned `code_layers_enabled: true`, `specs_enabled: true`, `seat: View`, `tier: starter`). No further sign-in needed. Note that Figma's `View` seat / `starter` tier governs file edit permissions and MCP rate limits.

### B. Optional: Add 21st.dev MCP (Requires Your API Key)
No key was invented or written to config. To enable 21st.dev:
1. Visit `https://21st.dev/mcp` and generate your API key.
2. Add it to `C:\Users\HP\.gemini\config\mcp_config.json` using the official Streamable HTTP endpoint (or use `npx.cmd -y @21st-dev/cli@latest setup` / `@21st-dev/magic@latest`):
   ```json
   "21st": {
     "url": "https://21st.dev/api/mcp",
     "headers": {
       "x-api-key": "<YOUR_21ST_API_KEY>"
     }
   }
   ```
   *(If your client does not pass custom `headers` for Streamable HTTP, use the legacy stdio proxy package `@21st-dev/magic@latest` (`v0.2.3`) with `"command": "npx.cmd"` and `"args": ["-y", "@21st-dev/magic@latest", "API_KEY=<YOUR_21ST_API_KEY>"]` or via `env`.)*
3. Reload MCP servers in **Plugins > Installed > MCP Servers** (or run `/mcp` in Antigravity CLI).

### C. Inspecting Live MCP Status in Antigravity
- **Antigravity App:** **Settings > General > Interface Layout > Software Engineering**, then open **Plugins > Installed > MCP Servers**.
- **Antigravity CLI:** Run `/mcp`.
- *(Restart/reload Antigravity if the 3 newly added global stdio servers don't appear automatically in the active session's tool list.)*
