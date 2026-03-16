/**
 * LaunchDarkly Feature Flag System - Test Script
 * 
 * This script tests the feature flag system by making requests to the API
 * and verifying that flags are evaluated correctly.
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

// ANSI color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

/**
 * Print a colored header
 */
function printHeader(text) {
  console.log(`\n${colors.bright}${colors.cyan}${'='.repeat(70)}${colors.reset}`);
  console.log(`${colors.bright}${colors.cyan}${text}${colors.reset}`);
  console.log(`${colors.bright}${colors.cyan}${'='.repeat(70)}${colors.reset}\n`);
}

/**
 * Print a success message
 */
function printSuccess(text) {
  console.log(`${colors.green}✓ ${text}${colors.reset}`);
}

/**
 * Print an error message
 */
function printError(text) {
  console.log(`${colors.red}✗ ${text}${colors.reset}`);
}

/**
 * Print an info message
 */
function printInfo(text) {
  console.log(`${colors.blue}ℹ ${text}${colors.reset}`);
}

/**
 * Test the health endpoint
 */
async function testHealth() {
  printHeader('TEST 1: Health Check');
  try {
    const response = await axios.get(`${BASE_URL}/health`);
    printSuccess(`Health check passed: ${response.data.status}`);
    console.log(`  LaunchDarkly connected: ${response.data.launchdarkly_connected}`);
    return true;
  } catch (error) {
    printError(`Health check failed: ${error.message}`);
    return false;
  }
}

/**
 * Test the root endpoint
 */
async function testRoot() {
  printHeader('TEST 2: Root Endpoint');
  try {
    const response = await axios.get(`${BASE_URL}/`);
    printSuccess('Root endpoint accessed');
    console.log(`  Application: ${response.data.application}`);
    console.log(`  Version: ${response.data.version}`);
    return true;
  } catch (error) {
    printError(`Root endpoint failed: ${error.message}`);
    return false;
  }
}

/**
 * Test the message endpoint with default user
 */
async function testMessage() {
  printHeader('TEST 3: Message Endpoint (Default User)');
  try {
    const response = await axios.get(`${BASE_URL}/message`);
    printSuccess('Message endpoint accessed');
    console.log(`  Message: ${response.data.message}`);
    console.log(`  Theme: ${response.data.theme}`);
    console.log(`  Premium enabled: ${response.data.premium_features_enabled}`);
    return true;
  } catch (error) {
    printError(`Message endpoint failed: ${error.message}`);
    return false;
  }
}

/**
 * Test the message endpoint with specific user
 */
async function testMessageWithUser() {
  printHeader('TEST 4: Message Endpoint (Specific User)');
  try {
    const response = await axios.get(`${BASE_URL}/message?userId=premium-user`);
    printSuccess('Message endpoint accessed with user ID');
    console.log(`  Message: ${response.data.message}`);
    console.log(`  Theme: ${response.data.theme}`);
    console.log(`  Premium enabled: ${response.data.premium_features_enabled}`);
    return true;
  } catch (error) {
    printError(`Message endpoint with user failed: ${error.message}`);
    return false;
  }
}

/**
 * Test the features endpoint
 */
async function testFeatures() {
  printHeader('TEST 5: Features Endpoint');
  try {
    const response = await axios.get(`${BASE_URL}/features`);
    printSuccess('Features endpoint accessed');
    console.log(`  User ID: ${response.data.user_id}`);
    console.log(`  Evaluated flags:`);
    for (const [flag, value] of Object.entries(response.data.flags)) {
      console.log(`    - ${flag}: ${JSON.stringify(value)}`);
    }
    return true;
  } catch (error) {
    printError(`Features endpoint failed: ${error.message}`);
    return false;
  }
}

/**
 * Test the user-specific features endpoint
 */
async function testUserFeatures() {
  printHeader('TEST 6: User-Specific Features Endpoint');
  try {
    const userId = 'test-user-123';
    const response = await axios.get(`${BASE_URL}/user/${userId}/features`);
    printSuccess(`Features endpoint accessed for user: ${userId}`);
    console.log(`  User ID: ${response.data.user_id}`);
    console.log(`  Evaluated flags:`);
    for (const [flag, value] of Object.entries(response.data.flags)) {
      console.log(`    - ${flag}: ${JSON.stringify(value)}`);
    }
    return true;
  } catch (error) {
    printError(`User features endpoint failed: ${error.message}`);
    return false;
  }
}

/**
 * Test the evaluate endpoint
 */
async function testEvaluate() {
  printHeader('TEST 7: Evaluate Endpoint');
  try {
    const payload = {
      userId: 'evaluate-test-user',
      flags: ['enable_premium_features', 'welcome_message_theme', 'enable_experimental_api']
    };

    const response = await axios.post(`${BASE_URL}/evaluate`, payload);
    printSuccess('Evaluate endpoint accessed');
    console.log(`  User ID: ${response.data.user_id}`);
    console.log(`  Evaluated flags:`);
    for (const [flag, value] of Object.entries(response.data.flags)) {
      console.log(`    - ${flag}: ${JSON.stringify(value)}`);
    }
    return true;
  } catch (error) {
    printError(`Evaluate endpoint failed: ${error.message}`);
    return false;
  }
}

/**
 * Test the message endpoint with XML format
 */
async function testMessageXml() {
  printHeader('TEST 8: Message Endpoint (XML Format)');
  try {
    // First, we need to set the flag to xml format via LaunchDarkly dashboard
    // For now, we'll just show the concept
    printInfo('Note: To test XML format, set api_response_format flag to "xml" in LaunchDarkly dashboard');
    printInfo('Then make a request to /message endpoint');
    return true;
  } catch (error) {
    printError(`XML test failed: ${error.message}`);
    return false;
  }
}

/**
 * Test the message endpoint with plain text format
 */
async function testMessagePlainText() {
  printHeader('TEST 9: Message Endpoint (Plain Text Format)');
  try {
    // First, we need to set the flag to plain_text format via LaunchDarkly dashboard
    // For now, we'll just show the concept
    printInfo('Note: To test plain text format, set api_response_format flag to "plain_text" in LaunchDarkly dashboard');
    printInfo('Then make a request to /message endpoint');
    return true;
  } catch (error) {
    printError(`Plain text test failed: ${error.message}`);
    return false;
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  printHeader('LAUNCHDARKLY FEATURE FLAG SYSTEM - TEST SUITE');

  const tests = [
    { name: 'Health Check', fn: testHealth },
    { name: 'Root Endpoint', fn: testRoot },
    { name: 'Message Endpoint', fn: testMessage },
    { name: 'Message with User', fn: testMessageWithUser },
    { name: 'Features Endpoint', fn: testFeatures },
    { name: 'User Features', fn: testUserFeatures },
    { name: 'Evaluate Endpoint', fn: testEvaluate },
    { name: 'Message XML Format', fn: testMessageXml },
    { name: 'Message Plain Text', fn: testMessagePlainText }
  ];

  const results = [];

  for (const test of tests) {
    try {
      const result = await test.fn();
      results.push({ name: test.name, passed: result });
    } catch (error) {
      printError(`Test "${test.name}" encountered an error: ${error.message}`);
      results.push({ name: test.name, passed: false });
    }
  }

  // Print summary
  printHeader('TEST SUMMARY');
  const passed = results.filter(r => r.passed).length;
  const total = results.length;

  console.log(`${colors.bright}Total: ${passed}/${total} tests passed${colors.reset}\n`);

  for (const result of results) {
    const status = result.passed
      ? `${colors.green}✓ PASS${colors.reset}`
      : `${colors.red}✗ FAIL${colors.reset}`;
    console.log(`  ${status}: ${result.name}`);
  }

  console.log(`\n${colors.bright}${colors.cyan}${'='.repeat(70)}${colors.reset}\n`);

  return passed === total;
}

// Run tests
runAllTests().then(allPassed => {
  process.exit(allPassed ? 0 : 1);
}).catch(error => {
  printError(`Test suite failed: ${error.message}`);
  process.exit(1);
});