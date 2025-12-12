#!/usr/bin/env node

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { 
  CallToolRequestSchema,
  ListToolsRequestSchema,
} = require('@modelcontextprotocol/sdk/types.js');

const server = new Server(
  {
    name: 'rube-mcp-server',
    version: '0.0.2',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'get_connected_apps',
        description: 'Get list of connected applications in Rube',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'execute_action',
        description: 'Execute an action in a connected app (e.g., send email, create task)',
        inputSchema: {
          type: 'object',
          properties: {
            app: {
              type: 'string',
              description: 'The app to execute action in (e.g., gmail, slack, notion)',
            },
            action: {
              type: 'string', 
              description: 'The action to execute (e.g., send_email, create_task)',
            },
            parameters: {
              type: 'object',
              description: 'Parameters for the action',
            },
          },
          required: ['app', 'action'],
        },
      },
      {
        name: 'get_app_info',
        description: 'Get information about available apps and their capabilities',
        inputSchema: {
          type: 'object',
          properties: {
            app: {
              type: 'string',
              description: 'The app to get info for (optional, returns all if not provided)',
            },
          },
        },
      },
    ],
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'get_connected_apps':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                apps: [
                  'Gmail', 'Slack', 'Notion', 'GitHub', 'Linear', 
                  'Airtable', 'Trello', 'Asana', 'Jira', 'Google Drive',
                  'Dropbox', 'OneDrive', 'Calendar', 'Sheets', 'Docs'
                ],
                status: 'Rube MCP Server connects to 500+ applications',
                setup: 'Visit https://rube.app to configure connections',
              }, null, 2),
            },
          ],
        };

      case 'get_app_info':
        const app = args?.app;
        const appInfo = {
          gmail: {
            description: 'Send, read, and manage emails',
            actions: ['send_email', 'read_emails', 'search_emails', 'delete_email'],
            setup: 'OAuth authentication required'
          },
          slack: {
            description: 'Send messages and manage workspace',
            actions: ['send_message', 'create_channel', 'invite_user'],
            setup: 'OAuth authentication required'
          },
          notion: {
            description: 'Manage databases, pages, and documents',
            actions: ['create_page', 'update_database', 'search_pages'],
            setup: 'API integration required'
          },
          github: {
            description: 'Manage repositories, issues, and pull requests',
            actions: ['create_issue', 'create_pr', 'list_repos'],
            setup: 'Personal access token required'
          }
        };

        if (app && appInfo[app.toLowerCase()]) {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(appInfo[app.toLowerCase()], null, 2),
              },
            ],
          };
        } else {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  message: 'Available apps: ' + Object.keys(appInfo).join(', '),
                  usage: 'Specify an app name to get detailed information',
                  all_apps: appInfo
                }, null, 2),
              },
            ],
          };
        }

      case 'execute_action':
        const { app: actionApp, action: actionType, parameters } = args;
        
        // This is a demo implementation - in reality, this would call the Rube API
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                status: 'demo_mode',
                message: `Rube MCP Server would execute ${actionType} in ${actionApp}`,
                parameters,
                setup_required: 'Configure Rube at https://rube.app to enable actual execution',
                demo_response: {
                  app: actionApp,
                  action: actionType,
                  result: 'Action queued for execution (demo mode)',
                  timestamp: new Date().toISOString()
                }
              }, null, 2),
            },
          ],
        };

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            error: error.message,
            tool: name,
            arguments: args
          }, null, 2),
        },
      ],
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Rube MCP Server running on stdio');
}

if (require.main === module) {
  main().catch(console.error);
}