
const { test, before, after } = require("node:test");
const assert = require("node:assert");
const { createServer } = require("../app/server");

let server;
let baseUrl;

before(async () => {
    server = createServer();

    await new Promise((resolve) => {
        server.listen(0, "127.0.0.1", resolve);
    });

    const port = server.address().port;
    baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
    await new Promise((resolve, reject) => {
        server.close((error) => {
            if (error) reject(error);
            else resolve();
        });
    });
});

test("Home endpoint should return 200", async () => {
    const response = await fetch(baseUrl);
    assert.strictEqual(response.status, 200);

    const data = await response.json();
    assert.strictEqual(
        data.message,
        "Welcome to Enterprise Shop Application"
    );
});

test("Health endpoint should return OK", async () => {
    const response = await fetch(`${baseUrl}/health`);
    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(data.status, "ok");
});

test("Products endpoint should return products", async () => {
    const response = await fetch(`${baseUrl}/products`);
    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(data.length, 3);
});

test("Invalid endpoint should return 404", async () => {
    const response = await fetch(`${baseUrl}/invalid`);

    assert.strictEqual(response.status, 404);
});
