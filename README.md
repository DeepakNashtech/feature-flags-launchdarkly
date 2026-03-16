# LaunchDarkly Feature Flag System

A production-ready feature flag system built with Node.js/Express and integrated with **LaunchDarkly**, the leading feature management platform.

## Quick Start

### Prerequisites
- Node.js 18+
- LaunchDarkly account with SDK key

### Installation

```bash
# Navigate to project directory
cd /home/ubuntu/launchdarkly-feature-flags

# Install dependencies
npm install

# Start the server
npm start
```

The server will start at `http://localhost:3000`

### Test the API

```bash
# In another terminal, run the test suite
npm test

# Or test manually with curl
curl http://localhost:3000/message
curl http://localhost:3000/health
```

## What's Included

### Key Features

✅ **Boolean Flags**: Control feature availability  
✅ **String Flags**: Select between multiple options  
✅ **User Targeting**: Evaluate flags per user  
✅ **Response Formatting**: JSON, XML, plain text  
✅ **Health Monitoring**: Check server and LaunchDarkly status  
✅ **Comprehensive Testing**: Full test suite included  

## Feature Flags

Create these four flags in your LaunchDarkly dashboard:

1. **`enable_premium_features`** (Boolean)
   - Controls premium content availability
   - Default: `true`

2. **`welcome_message_theme`** (String)
   - Options: `professional`, `casual`, `friendly`, `formal`
   - Default: `professional`

3. **`enable_experimental_api`** (Boolean)
   - Enables experimental features
   - Default: `false`

4. **`api_response_format`** (String)
   - Options: `json`, `xml`, `plain_text`
   - Default: `json`

## API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/` | GET | API information |
| `/message` | GET | Main endpoint with flag-driven response |
| `/features` | GET | List all evaluated flags |
| `/user/:userId/features` | GET | Get flags for specific user |
| `/evaluate` | POST | Evaluate specific flags |
| `/health` | GET | Health check |

## Example Usage

### Get Message with Default Flags

```bash
curl http://localhost:3000/message
```

Response:
```json
{
  "message": "Good day, welcome to the LaunchDarkly Feature Flag System!",
  "theme": "professional",
  "premium_features_enabled": true,
  "premium_content": {
    "status": "unlocked",
    "features": [...]
  }
}
```

### Get Flags for Specific User

```bash
curl http://localhost:3000/user/premium-user/features
```

### Evaluate Specific Flags

```bash
curl -X POST http://localhost:3000/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "flags": ["enable_premium_features", "welcome_message_theme"]
  }'
```
## Setting Up Flags in LaunchDarkly

### Create a Boolean Flag

1. Go to **Feature flags** → **Create flag**
2. Name: `enable_premium_features`
3. Type: **Boolean**
4. Default variation: `true`
5. Click **Save flag**
6. Click **Turn on** to enable

### Create a String Flag

1. Go to **Feature flags** → **Create flag**
2. Name: `welcome_message_theme`
3. Type: **String**
4. Default variation: `"professional"`
5. Add variations: `"casual"`, `"friendly"`, `"formal"`
6. Click **Save flag**
7. Click **Turn on** to enable

### Target Specific Users

1. Select a flag
2. Go to **Targeting**
3. Under **Rules**, click **Add rule**
4. Set conditions (e.g., userId matches specific value)
5. Set variation for matching users
6. Click **Save changes**

### Gradual Rollout

1. Select a flag
2. Go to **Targeting**
3. Under **Default variation**, set percentage
4. Example: Show to 10% of users
5. Gradually increase percentage

## Testing

### Run Full Test Suite

```bash
npm test
```

Tests include:
- Health check
- Root endpoint
- Message endpoint
- Features endpoint
- User-specific features
- Flag evaluation
- Response format variations

### Manual Testing

```bash
# Health check
curl http://localhost:3000/health

# Get message
curl http://localhost:3000/message

# Get message for user
curl http://localhost:3000/message?userId=user123

# Get all flags
curl http://localhost:3000/features

# Evaluate specific flags
curl -X POST http://localhost:3000/evaluate \
  -H "Content-Type: application/json" \
  -d '{"userId": "test", "flags": ["enable_premium_features"]}'
```

## Configuration

Edit `.env` to customize:

```env
# LaunchDarkly SDK Key
LAUNCHDARKLY_SDK_KEY=sdk-094dea73-ca4d-468d-8897-858b3586df48

# Server port
PORT=3000

# Environment
NODE_ENV=development
```

## Common Use Cases

### Feature Rollout
Gradually enable new features for increasing percentage of users

### A/B Testing
Test different implementations with different user groups

### User Segmentation
Show different features based on user attributes

### Kill Switches
Quickly disable problematic features without redeploying

## Best Practices

1. **Use descriptive flag names**: Make purpose clear
2. **Set appropriate defaults**: Always provide sensible defaults
3. **Create rich user contexts**: Include attributes for targeting
4. **Handle errors gracefully**: Wrap flag evaluations in try-catch
5. **Monitor flag usage**: Track which flags are actively used
6. **Clean up old flags**: Archive flags no longer needed

## Troubleshooting

### Server Won't Start
- Verify SDK key in `.env`
- Check internet connection
- Verify LaunchDarkly account is active

### Flags Always Return Default
- Verify flags are created in LaunchDarkly
- Verify flags are turned ON
- Check flag names match exactly (case-sensitive)

### Connection Issues
- Check network connectivity
- Verify firewall allows HTTPS
- Check LaunchDarkly status page

## Key Concepts

### Feature Flags
Conditional statements that control code execution without redeployment

### User Contexts
Represent entities (users, organizations) for which flags are evaluated

### Variations
Different values a flag can have (e.g., true/false for boolean, "option1"/"option2" for string)

### Targeting Rules
Conditions that determine which users get which flag variations

### Gradual Rollout
Safely roll out features to increasing percentages of users

## Performance

- **Flag Evaluation**: Cached locally for fast access
- **Real-time Updates**: Streaming connection for instant changes
- **Minimal Latency**: Typical evaluation time < 1ms

## Security

- **Server-side SDK**: Keeps SDK key secure
- **User Context Validation**: Verify user data before evaluation
- **HTTPS Only**: Use HTTPS in production
- **No Sensitive Data**: Don't include passwords or tokens in context

![Feature Flags](/assets/image.png)

![Flags Controle](/assets/image-1.png)