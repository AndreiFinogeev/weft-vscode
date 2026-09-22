import * as vscode from 'vscode';

/**
 * Weft is a hosted MCP server: one URL, OAuth 2.1 with dynamic client
 * registration, nothing to install or run locally. A person can add it by
 * hand in `mcp.json` — this extension exists so they do not have to, and so
 * the server is discoverable from inside the editor rather than from a
 * setup page.
 *
 * The provider deliberately does nothing in `resolveMcpServerDefinition`:
 * VS Code runs the OAuth flow for HTTP servers itself, and the contract for
 * `provideMcpServerDefinitions` says not to take actions that need user
 * interaction. Adding our own sign-in here would fight the editor for the
 * same browser window.
 */
const ENDPOINT = 'https://letsweft.com/api/mcp';
const BOARD_URL =
  'https://letsweft.com/board?utm_source=vscode-extension&utm_medium=extension&utm_campaign=evergreen';

export function activate(context: vscode.ExtensionContext) {
  // The version travels with the definition: when it changes, VS Code tells
  // the person that the tools may have changed and offers to refresh them.
  // Taking it from the manifest means a release bump is the single edit.
  const version = context.extension.packageJSON.version as string;

  const provider: vscode.McpServerDefinitionProvider<vscode.McpHttpServerDefinition> = {
    provideMcpServerDefinitions: () => [
      new vscode.McpHttpServerDefinition('Weft', vscode.Uri.parse(ENDPOINT), undefined, version),
    ],
  };

  context.subscriptions.push(
    vscode.lm.registerMcpServerDefinitionProvider('weft', provider),
    vscode.commands.registerCommand('weft.openBoard', () =>
      vscode.env.openExternal(vscode.Uri.parse(BOARD_URL)),
    ),
  );
}

export function deactivate() {
  // Nothing to tear down: the registration is disposed through subscriptions,
  // and the server itself lives on Weft's side.
}
