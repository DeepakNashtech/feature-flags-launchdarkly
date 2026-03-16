/**
 * LaunchDarkly Feature Flag System - Express Server
 * 
 * This application demonstrates how to integrate LaunchDarkly feature flags
 * into a Node.js/Express application. Feature flags control API behavior
 * without requiring code redeployment.
 */

import express from 'express';
import cors from 'cors';
import * as LaunchDarkly from '@launchdarkly/node-server-sdk';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const SDK_KEY = process.env.LAUNCHDARKLY_SDK_KEY;

// Middleware
app.use(cors());
app.use(express.json());

// LaunchDarkly client instance
let ldClient = null;

/**
 * Initialize LaunchDarkly SDK
 */
async function initializeLaunchDarkly() {
  try {
    ldClient = LaunchDarkly.init(SDK_KEY);
    
    // Wait for the client to be ready
    await ldClient.waitForInitialization();
    
    console.log('✓ LaunchDarkly SDK initialized successfully');
    return true;
  } catch (error) {
    console.error('✗ Failed to initialize LaunchDarkly:', error.message);
    return false;
  }
}

/**
 * Create a user context for LaunchDarkly
 * LaunchDarkly uses contexts to evaluate flags for specific users/entities
 */
function createUserContext(userId = 'anonymous-user') {
  return {
    kind: 'user',
    key: userId,
    name: `User ${userId}`,
    custom: {
      plan: 'premium',
      joinDate: new Date().toISOString()
    }
  };
}

// ============================================================================
// API ENDPOINTS
// ============================================================================

/**
 * GET /
 * Root endpoint providing API information
 */
app.get('/', (req, res) => {
  res.json({
    application: 'LaunchDarkly Feature Flag System',
    version: '1.0.0',
    description: 'A Node.js/Express application demonstrating LaunchDarkly feature flags',
    endpoints: {
      'GET /': 'This information page',
      'GET /message': 'Main endpoint demonstrating feature flags',
      'GET /features': 'View all evaluated feature flags',
      'GET /user/:userId/features': 'Get flags for a specific user',
      'POST /evaluate': 'Evaluate specific flags for a user',
      'GET /health': 'Health check endpoint'
    }
  });
});

/**
 * GET /message
 * Main endpoint that adapts its response based on LaunchDarkly feature flags
 * 
 * This endpoint demonstrates how different flags control the response:
 * - enable_premium_features: Boolean flag controlling premium content
 * - welcome_message_theme: String flag selecting message theme
 * - enable_experimental_api: Boolean flag for experimental features
 * - api_response_format: String flag for response format
 */
app.get('/message', async (req, res) => {
  try {
    // Get user ID from query parameter or use default
    const userId = req.query.userId || 'default-user';
    const user = createUserContext(userId);

    // Evaluate feature flags for this user
    const premiumEnabled = await ldClient.variation('enable_premium_features', user, false);
    const messageTheme = await ldClient.variation('welcome_message_theme', user, 'professional');
    const experimentalEnabled = await ldClient.variation('enable_experimental_api', user, false);
    const responseFormat = await ldClient.variation('api_response_format', user, 'json');

    // Build the response message based on flags
    const baseMessage = buildMessage(messageTheme, premiumEnabled);

    // Add experimental features if enabled
    if (experimentalEnabled) {
      baseMessage.experimental_features = {
        status: 'enabled',
        features: ['advanced_analytics', 'beta_api_v2', 'custom_webhooks']
      };
    }

    // Format response based on the response format flag
    if (responseFormat === 'xml') {
      return res.type('application/xml').send(formatAsXml(baseMessage));
    } else if (responseFormat === 'plain_text') {
      return res.type('text/plain').send(formatAsPlainText(baseMessage));
    } else {
      // Default to JSON
      return res.json(baseMessage);
    }
  } catch (error) {
    console.error('Error in /message endpoint:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

/**
 * GET /features
 * Returns all evaluated feature flags for a user
 */
app.get('/features', async (req, res) => {
  try {
    const userId = req.query.userId || 'default-user';
    const user = createUserContext(userId);

    // Evaluate all feature flags
    const flags = {
      enable_premium_features: await ldClient.variation('enable_premium_features', user, false),
      welcome_message_theme: await ldClient.variation('welcome_message_theme', user, 'professional'),
      enable_experimental_api: await ldClient.variation('enable_experimental_api', user, false),
      api_response_format: await ldClient.variation('api_response_format', user, 'json')
    };

    res.json({
      user_id: userId,
      evaluated_at: new Date().toISOString(),
      flags: flags
    });
  } catch (error) {
    console.error('Error in /features endpoint:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

/**
 * GET /user/:userId/features
 * Get flags for a specific user
 */
app.get('/user/:userId/features', async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = createUserContext(userId);

    const flags = {
      enable_premium_features: await ldClient.variation('enable_premium_features', user, false),
      welcome_message_theme: await ldClient.variation('welcome_message_theme', user, 'professional'),
      enable_experimental_api: await ldClient.variation('enable_experimental_api', user, false),
      api_response_format: await ldClient.variation('api_response_format', user, 'json')
    };

    res.json({
      user_id: userId,
      evaluated_at: new Date().toISOString(),
      flags: flags,
      message: buildMessage(flags.welcome_message_theme, flags.enable_premium_features)
    });
  } catch (error) {
    console.error('Error in /user/:userId/features endpoint:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

/**
 * POST /evaluate
 * Evaluate specific flags for a user
 * 
 * Request body:
 * {
 *   "userId": "user123",
 *   "flags": ["enable_premium_features", "welcome_message_theme"]
 * }
 */
app.post('/evaluate', async (req, res) => {
  try {
    const { userId = 'default-user', flags: flagNames = [] } = req.body;

    if (!Array.isArray(flagNames) || flagNames.length === 0) {
      return res.status(400).json({
        error: 'Bad request',
        message: 'flags must be a non-empty array'
      });
    }

    const user = createUserContext(userId);
    const evaluatedFlags = {};

    // Evaluate each requested flag
    for (const flagName of flagNames) {
      try {
        const value = await ldClient.variation(flagName, user, null);
        evaluatedFlags[flagName] = value;
      } catch (error) {
        evaluatedFlags[flagName] = { error: 'Flag not found' };
      }
    }

    res.json({
      user_id: userId,
      evaluated_at: new Date().toISOString(),
      flags: evaluatedFlags
    });
  } catch (error) {
    console.error('Error in /evaluate endpoint:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

/**
 * GET /health
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  const isHealthy = ldClient && ldClient.initialized;
  const statusCode = isHealthy ? 200 : 503;

  res.status(statusCode).json({
    status: isHealthy ? 'healthy' : 'unhealthy',
    launchdarkly_connected: isHealthy,
    timestamp: new Date().toISOString()
  });
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Build message content based on theme and premium status
 */
function buildMessage(theme, premiumEnabled) {
  const messages = {
    professional: {
      greeting: 'Good day',
      tone: 'professional',
      content: 'Welcome to our LaunchDarkly Feature Flag System. This API demonstrates dynamic behavior control through feature flags.'
    },
    casual: {
      greeting: 'Hey there',
      tone: 'casual',
      content: 'Welcome! Check out our awesome LaunchDarkly feature flag system that changes how this API works.'
    },
    friendly: {
      greeting: 'Hello friend',
      tone: 'friendly',
      content: 'Welcome aboard! We\'re excited to show you how LaunchDarkly feature flags make our API super flexible and adaptable.'
    },
    formal: {
      greeting: 'Greetings',
      tone: 'formal',
      content: 'You are cordially invited to experience the LaunchDarkly Feature Flag System, a sophisticated approach to application configuration management.'
    }
  };

  const messageTemplate = messages[theme] || messages.professional;

  const response = {
    message: `${messageTemplate.greeting}, welcome to the LaunchDarkly Feature Flag System!`,
    theme: theme,
    tone: messageTemplate.tone,
    description: messageTemplate.content,
    premium_features_enabled: premiumEnabled
  };

  // Add premium content if enabled
  if (premiumEnabled) {
    response.premium_content = {
      status: 'unlocked',
      features: [
        'Advanced analytics dashboard',
        'Priority support',
        'Custom integrations',
        'Enhanced API rate limits'
      ]
    };
  } else {
    response.premium_content = {
      status: 'locked',
      message: 'Upgrade to access premium features'
    };
  }

  return response;
}

/**
 * Format response as XML
 */
function formatAsXml(data) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<response>\n';

  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'object' && value !== null) {
      xml += `  <${key}>\n`;
      for (const [subKey, subValue] of Object.entries(value)) {
        if (Array.isArray(subValue)) {
          xml += `    <${subKey}>\n`;
          for (const item of subValue) {
            xml += `      <item>${item}</item>\n`;
          }
          xml += `    </${subKey}>\n`;
        } else {
          xml += `    <${subKey}>${subValue}</${subKey}>\n`;
        }
      }
      xml += `  </${key}>\n`;
    } else if (Array.isArray(value)) {
      xml += `  <${key}>\n`;
      for (const item of value) {
        xml += `    <item>${item}</item>\n`;
      }
      xml += `  </${key}>\n`;
    } else {
      xml += `  <${key}>${value}</${key}>\n`;
    }
  }

  xml += '</response>';
  return xml;
}

/**
 * Format response as plain text
 */
function formatAsPlainText(data) {
  let text = '=== LaunchDarkly Feature Flag System Response ===\n\n';

  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'object' && value !== null) {
      text += `${key.toUpperCase()}:\n`;
      for (const [subKey, subValue] of Object.entries(value)) {
        if (Array.isArray(subValue)) {
          text += `  ${subKey}:\n`;
          for (const item of subValue) {
            text += `    - ${item}\n`;
          }
        } else {
          text += `  ${subKey}: ${subValue}\n`;
        }
      }
      text += '\n';
    } else if (Array.isArray(value)) {
      text += `${key}:\n`;
      for (const item of value) {
        text += `  - ${item}\n`;
      }
      text += '\n';
    } else {
      text += `${key}: ${value}\n`;
    }
  }

  return text;
}

// ============================================================================
// SERVER STARTUP
// ============================================================================

/**
 * Start the server
 */
async function startServer() {
  try {
    // Initialize LaunchDarkly
    const initialized = await initializeLaunchDarkly();

    if (!initialized) {
      console.error('Failed to initialize LaunchDarkly. Exiting.');
      process.exit(1);
    }

    // Start Express server
    app.listen(PORT, () => {
      console.log(`\n🚀 Server running at http://localhost:${PORT}`);
      console.log(`📚 API Documentation at http://localhost:${PORT}/`);
      console.log(`🏥 Health check at http://localhost:${PORT}/health`);
      console.log(`\n✓ LaunchDarkly SDK Key: ${SDK_KEY.substring(0, 10)}...`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\nShutting down gracefully...');
  if (ldClient) {
    await ldClient.close();
  }
  process.exit(0);
});

// Start the server
startServer();