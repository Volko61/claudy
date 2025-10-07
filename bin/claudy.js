#!/usr/bin/env node

import { program } from 'commander';

program
  .name('claudy')
  .description('AI-powered CLI assistant for development tasks')
  .version('1.0.0')
  .action(() => {
    // Import and run the main function from our index file
    import('../dist/index.js').then(module => {
      module.main();
    });
  });

program.parse();