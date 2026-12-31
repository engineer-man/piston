const assert = require('node:assert/strict');
const test = require('node:test');
const { handler } = require('../commands/execute');

test('prints compiler output when the run stage was skipped', async t => {
    const log = t.mock.method(console, 'log', () => {});
    const compile = { stdout: '', stderr: 'compiler error', code: 1 };
    const axios = { post: async () => ({ data: { compile } }) };

    await handler({ file: __filename, language: 'c', axios });

    const output = log.mock.calls
        .map(call => call.arguments.join(' '))
        .join('\n');
    assert.match(output, /== Compile ==/);
    assert.match(output, /compiler error/);
    assert.doesNotMatch(output, /== Run ==/);
});

test('prints the run stage after a successful compilation', async t => {
    const log = t.mock.method(console, 'log', () => {});
    const compile = { stdout: '', stderr: '', code: 0 };
    const run = { stdout: 'program output', stderr: '', code: 0 };
    const axios = { post: async () => ({ data: { compile, run } }) };

    await handler({ file: __filename, language: 'c', axios });

    const output = log.mock.calls
        .map(call => call.arguments.join(' '))
        .join('\n');
    assert.match(output, /== Compile ==[\s\S]*== Run ==/);
    assert.match(output, /program output/);
});
