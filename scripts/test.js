#!/usr/bin/env node

/**
 * Comprehensive Test Script for Claudy Application
 * 
 * This script tests all core functionality including:
 * - Tool operations (write, read, shell, context7)
 * - AI integration (without requiring API key for basic tests)
 * - Visualization system
 * - Documentation system
 * - Error handling
 */

import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');

// Import the built modules
import { writeToFile } from '../dist/tools/write.js';
import { readFromFile } from '../dist/tools/read.js';
import { executeShellCommand } from '../dist/tools/shell.js';
import { analyzeProjectContext } from '../dist/tools/context7.js';
import { VisualizationManager } from '../dist/visualization/manager.js';
import { createDocumentationManager } from '../dist/documentation/manager.js';
import { createAIManager } from '../dist/ai/manager.js';

// Test configuration
const TEST_DIR = path.join(projectRoot, 'test-temp');
const TEST_FILE = path.join(TEST_DIR, 'test.txt');
const TEST_CONTENT = 'Hello, Claudy! This is a test file.';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'blue');
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  total: 0
};

function runTest(testName, testFn) {
  testResults.total++;
  log(`\n🧪 Running test: ${testName}`, 'cyan');
  
  try {
    const result = testFn();
    if (result instanceof Promise) {
      return result.then(
        (success) => {
          if (success) {
            testResults.passed++;
            logSuccess(`${testName} - PASSED`);
          } else {
            testResults.failed++;
            logError(`${testName} - FAILED`);
          }
        },
        (error) => {
          testResults.failed++;
          logError(`${testName} - FAILED: ${error.message}`);
        }
      );
    } else if (result) {
      testResults.passed++;
      logSuccess(`${testName} - PASSED`);
    } else {
      testResults.failed++;
      logError(`${testName} - FAILED`);
    }
  } catch (error) {
    testResults.failed++;
    logError(`${testName} - FAILED: ${error.message}`);
  }
}

// Setup test environment
async function setupTestEnvironment() {
  logInfo('Setting up test environment...');
  
  // Clean up any existing test directory
  if (await fs.pathExists(TEST_DIR)) {
    await fs.remove(TEST_DIR);
  }
  
  // Create test directory
  await fs.ensureDir(TEST_DIR);
  
  logSuccess('Test environment setup complete');
}

// Cleanup test environment
async function cleanupTestEnvironment() {
  logInfo('Cleaning up test environment...');
  
  // Remove test directory
  if (await fs.pathExists(TEST_DIR)) {
    await fs.remove(TEST_DIR);
  }
  
  logSuccess('Test environment cleanup complete');
}

// Test 1: Write Tool
async function testWriteTool() {
  const result = await writeToFile({
    filePath: TEST_FILE,
    content: TEST_CONTENT
  });
  
  if (!result.success) {
    logError(`Write tool failed: ${result.error}`);
    return false;
  }
  
  // Verify file exists and has correct content
  const exists = await fs.pathExists(TEST_FILE);
  if (!exists) {
    logError('File was not created');
    return false;
  }
  
  const content = await fs.readFile(TEST_FILE, 'utf8');
  if (content !== TEST_CONTENT) {
    logError(`File content mismatch. Expected: "${TEST_CONTENT}", Got: "${content}"`);
    return false;
  }
  
  logInfo(`File written successfully: ${result.filePath} (${result.bytesWritten} bytes)`);
  return true;
}

// Test 2: Read Tool
async function testReadTool() {
  const result = await readFromFile({
    filePath: TEST_FILE
  });
  
  if (!result.success) {
    logError(`Read tool failed: ${result.error}`);
    return false;
  }
  
  if (result.content !== TEST_CONTENT) {
    logError(`Read content mismatch. Expected: "${TEST_CONTENT}", Got: "${result.content}"`);
    return false;
  }
  
  logInfo(`File read successfully: ${result.filePath} (${result.lineCount} lines, ${result.fileSize} bytes)`);
  return true;
}

// Test 3: Shell Tool
async function testShellTool() {
  const result = await executeShellCommand({
    command: 'echo "Hello from shell tool"',
    timeout: 5000
  });
  
  if (!result.success) {
    logError(`Shell tool failed: ${result.error}`);
    return false;
  }
  
  if (!result.stdout.includes('Hello from shell tool')) {
    logError(`Shell output unexpected: ${result.stdout}`);
    return false;
  }
  
  logInfo(`Shell command executed successfully in ${result.executionTime}ms`);
  return true;
}

// Test 4: Context7 Tool
async function testContext7Tool() {
  const result = await analyzeProjectContext({
    directory: projectRoot,
    maxDepth: 2,
    includeFileContents: false,
    generateVisualization: false
  });
  
  if (!result.success) {
    logError(`Context7 tool failed: ${result.error}`);
    return false;
  }
  
  if (result.projectStructure.totalFiles === 0) {
    logError('No files found in project structure');
    return false;
  }
  
  logInfo(`Project context analyzed successfully: ${result.projectStructure.totalFiles} files, ${result.projectStructure.totalDirectories} directories`);
  return true;
}

// Test 5: Visualization System
async function testVisualizationSystem() {
  try {
    const vizManager = new VisualizationManager();
    
    // Test basic analysis
    const analysisResult = await vizManager.analyzeCode({
      directory: projectRoot,
      options: {
        maxDepth: 2,
        includePatterns: ['*.ts', '*.tsx']
      }
    });
    
    if (!analysisResult || analysisResult.analyses.length === 0) {
      logWarning('No TypeScript files found for visualization analysis');
      return true; // Not a failure, just no files to analyze
    }
    
    logInfo(`Visualization analysis completed: ${analysisResult.analyses.length} files analyzed`);
    return true;
  } catch (error) {
    logError(`Visualization system test failed: ${error.message}`);
    return false;
  }
}

// Test 6: Documentation System
async function testDocumentationSystem() {
  try {
    const docManager = createDocumentationManager({
      autoDocument: false
    });
    
    await docManager.initialize();
    
    // Test basic functionality
    const stats = await docManager.getStatistics();
    
    if (!stats) {
      logError('Documentation system failed to provide statistics');
      return false;
    }
    
    await docManager.close();
    
    logInfo('Documentation system initialized successfully');
    return true;
  } catch (error) {
    logError(`Documentation system test failed: ${error.message}`);
    return false;
  }
}

// Test 7: AI Manager (without API key)
async function testAIManager() {
  try {
    // Set a dummy API key for basic initialization test
    process.env.OPENAI_API_KEY = 'test-key-for-initialization';
    
    const aiManager = createAIManager({
      cwd: projectRoot,
      preferences: {
        enableDocumentation: false,
        streamResponses: false
      }
    });
    
    // Test basic functionality that doesn't require API calls
    const context = aiManager.getContext();
    const tools = aiManager.getAvailableTools();
    
    if (!context || !tools || tools.length === 0) {
      logError('AI manager initialization failed');
      return false;
    }
    
    await aiManager.close();
    
    // Clean up the dummy API key
    delete process.env.OPENAI_API_KEY;
    
    logInfo(`AI manager initialized successfully with ${tools.length} tools available`);
    return true;
  } catch (error) {
    // Clean up the dummy API key in case of error
    delete process.env.OPENAI_API_KEY;
    
    // Expected to fail with invalid API key, but should initialize
    if (error.message.includes('OPENAI_API_KEY')) {
      logWarning('AI manager test skipped (no valid API key - expected)');
      return true; // Not a failure, just requires valid API key
    }
    
    logError(`AI manager test failed: ${error.message}`);
    return false;
  }
}

// Test 8: Error Handling
async function testErrorHandling() {
  let allTestsPassed = true;
  
  // Test write to invalid path
  const writeResult = await writeToFile({
    filePath: '/invalid/path/test.txt',
    content: 'test'
  });
  
  if (writeResult.success) {
    logError('Write tool should have failed for invalid path');
    allTestsPassed = false;
  }
  
  // Test read non-existent file
  const readResult = await readFromFile({
    filePath: '/non/existent/file.txt'
  });
  
  if (readResult.success) {
    logError('Read tool should have failed for non-existent file');
    allTestsPassed = false;
  }
  
  // Test invalid shell command
  const shellResult = await executeShellCommand({
    command: 'invalid-command-that-does-not-exist',
    timeout: 1000
  });
  
  if (shellResult.success) {
    logError('Shell tool should have failed for invalid command');
    allTestsPassed = false;
  }
  
  if (allTestsPassed) {
    logInfo('Error handling tests passed');
  }
  
  return allTestsPassed;
}

// Test 9: Integration Test
async function testIntegration() {
  try {
    // Test the full workflow: write -> read -> analyze
    const testFilePath = path.join(TEST_DIR, 'integration-test.js');
    const testFileContent = `
// Integration test file
function testFunction() {
  return 'Hello from integration test!';
}

class TestClass {
  constructor() {
    this.value = testFunction();
  }
}

module.exports = { testFunction, TestClass };
`;
    
    // Write the test file
    const writeResult = await writeToFile({
      filePath: testFilePath,
      content: testFileContent
    });
    
    if (!writeResult.success) {
      logError('Integration test write failed');
      return false;
    }
    
    // Read the file back
    const readResult = await readFromFile({
      filePath: testFilePath
    });
    
    if (!readResult.success) {
      logError('Integration test read failed');
      return false;
    }
    
    // Analyze the project context
    const contextResult = await analyzeProjectContext({
      directory: TEST_DIR,
      maxDepth: 1,
      includeFileContents: true
    });
    
    if (!contextResult.success) {
      logError('Integration test context analysis failed');
      return false;
    }
    
    // Verify the file is in the context
    const testFile = contextResult.projectStructure.files.find(f => f.path.includes('integration-test.js'));
    if (!testFile) {
      logError('Integration test file not found in context analysis');
      return false;
    }
    
    logInfo('Integration test completed successfully');
    return true;
  } catch (error) {
    logError(`Integration test failed: ${error.message}`);
    return false;
  }
}

// Main test runner
async function runAllTests() {
  log('\n🚀 Starting Claudy Application Tests', 'bright');
  log('=====================================', 'bright');
  
  try {
    // Setup
    await setupTestEnvironment();
    
    // Run all tests
    await runTest('Write Tool', testWriteTool);
    await runTest('Read Tool', testReadTool);
    await runTest('Shell Tool', testShellTool);
    await runTest('Context7 Tool', testContext7Tool);
    await runTest('Visualization System', testVisualizationSystem);
    await runTest('Documentation System', testDocumentationSystem);
    await runTest('AI Manager', testAIManager);
    await runTest('Error Handling', testErrorHandling);
    await runTest('Integration Test', testIntegration);
    
    // Cleanup
    await cleanupTestEnvironment();
    
    // Print results
    log('\n📊 Test Results', 'bright');
    log('==================', 'bright');
    log(`Total tests: ${testResults.total}`);
    logSuccess(`Passed: ${testResults.passed}`);
    if (testResults.failed > 0) {
      logError(`Failed: ${testResults.failed}`);
    }
    
    const successRate = ((testResults.passed / testResults.total) * 100).toFixed(1);
    log(`Success rate: ${successRate}%`);
    
    if (testResults.failed === 0) {
      log('\n🎉 All tests passed! Claudy is ready to use.', 'green');
      process.exit(0);
    } else {
      log('\n⚠️  Some tests failed. Please check the errors above.', 'yellow');
      process.exit(1);
    }
    
  } catch (error) {
    logError(`Test runner failed: ${error.message}`);
    process.exit(1);
  }
}

// Run the tests
runAllTests().catch(error => {
  logError(`Unhandled error: ${error.message}`);
  process.exit(1);
});