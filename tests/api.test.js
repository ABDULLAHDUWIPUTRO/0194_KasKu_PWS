const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

// Mock database initializer agar smoke test berjalan cepat tanpa koneksi Supabase.
const dbPath = require.resolve("../config/db");
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: async () => {},
};

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_secret_kasku";
const app = require("../index");

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

test("GET /health mengembalikan 200 ok", async () => {
  const { server, baseUrl } = await startServer();
  try {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, "ok");
  } finally {
    server.close();
  }
});

test("GET /api-docs dan /openapi.json mengembalikan 200", async () => {
  const { server, baseUrl } = await startServer();
  try {
    const docsRes = await fetch(`${baseUrl}/api-docs`);
    const specRes = await fetch(`${baseUrl}/openapi.json`);
    const spec = await specRes.json();
    assert.equal(docsRes.status, 200);
    assert.equal(specRes.status, 200);
    assert.equal(spec.openapi, "3.0.3");
  } finally {
    server.close();
  }
});

test("Endpoint terproteksi menolak akses tanpa Bearer token (401)", async () => {
  const { server, baseUrl } = await startServer();
  try {
    const res = await fetch(`${baseUrl}/api/dompet`);
    assert.equal(res.status, 401);
  } finally {
    server.close();
  }
});

test("POST /api/auth/login menolak payload kosong (400)", async () => {
  const { server, baseUrl } = await startServer();
  try {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 400);
  } finally {
    server.close();
  }
});