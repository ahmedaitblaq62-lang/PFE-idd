import { test } from "node:test";
import assert from "node:assert/strict";
import { handle } from "../netlify/functions/atelier.mjs";
import { randomUUID } from "node:crypto";
const env = { ATELIER_PASSWORD: randomUUID(), GROQ_API_KEY: randomUUID() };
const product = { name: "Sac", category: "Mode", facts: "Lin" };
const copy = {
  title: "Sac",
  description: "Sac en lin",
  summary: "Lin",
  keywords: "sac, lin",
};
const store = {
  getWithMetadata: async () => structuredClone(store.state),
  setJSON: async (k, data, opts) => {
    if (store.state ? opts.onlyIfMatch !== store.state.etag : !opts.onlyIfNew)
      return { modified: false };
    store.state = { data: structuredClone(data), etag: randomUUID() };
    return { modified: true };
  },
};
const call = (path, body, send, auth = true) =>
  handle(
    new Request("https://example.org/api/" + path, {
      method: body ? "POST" : "GET",
      body: JSON.stringify(body),
      headers: auth ? { authorization: "Bearer " + env.ATELIER_PASSWORD } : {},
    }),
    env,
    () => store,
    send,
  );
test("accès privé", async () => {
  assert.equal((await call("catalogue", undefined, null, false)).status, 401);
});
test("Groq simulé et JSON validé", async () => {
  const r = await call("generate", product, async (url, opts) => {
    assert.equal(opts.headers.Authorization, "Bearer " + env.GROQ_API_KEY);
    return Response.json({
      choices: [{ message: { content: JSON.stringify(copy) } }],
    });
  });
  assert.deepEqual(await r.json(), copy);
});
test("réponse invalide et quota", async () => {
  assert.equal(
    (await call("generate", product, async () => Response.json({}))).status,
    502,
  );
  assert.equal(
    (
      await call(
        "generate",
        product,
        async () => new Response(null, { status: 429 }),
      )
    ).status,
    429,
  );
});
test("historique, export et modifications concurrentes", async () => {
  const { id } = await (await call("save", { product, copy })).json();
  const path = `export/${id}/1`;
  assert.equal((await call(path)).status, 409);
  assert.ok((await call(`approve/${id}/1`, {})).ok);
  assert.match(await (await call(path)).text(), /Sac en lin/);
  const update = `save?key=${id}&rev=1`;
  assert.ok((await call(update, { product, copy })).ok);
  assert.equal((await call(update, { product, copy })).status, 409);
  assert.equal((await call(path)).status, 409);
  assert.equal((await (await call("catalogue")).json()).items.length, 2);
});
