import assert from "node:assert/strict";
import test from "node:test";
import { useAuthStore } from "../src/store/authStore.js";
import { useBlogStore, useDonorStore, useResourceStore, useSubscriberStore } from "../src/store/contentStore.js";

test("admin list requests are cached independently and cleared on logout", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "include");
    calls.push([options.method, url]);
    return Response.json({ success: true, data: [] });
  });
  useAuthStore.setState({ status: "authenticated" });
  for (const store of [useSubscriberStore, useDonorStore]) {
    assert.equal(store.getState().remove, undefined);
    assert.equal(store.getState().save, undefined);
  }

  const stores = [useBlogStore, useResourceStore, useSubscriberStore, useDonorStore];
  for (const store of stores) {
    const { load } = store.getState();
    await Promise.all([load(), load()]);
    await load();
  }
  const subscriberRequest = ["GET", "/api/v1/admin/get-all-subscriber"];
  const donorRequest = ["GET", "/api/v1/admin/get-all-doner"];
  assert.deepEqual(calls, [
    ["GET", "/api/v1/admin/all-blog"],
    ["GET", "/api/v1/admin/resources/all-blog"],
    subscriberRequest,
    donorRequest,
  ]);
  calls.length = 0;
  await useSubscriberStore.getState().refresh();
  await useDonorStore.getState().refresh();
  for (const store of stores) await store.getState().load();
  assert.deepEqual(calls, [subscriberRequest, donorRequest]);

  useAuthStore.setState({ status: "anonymous" });
  for (const store of stores) assert.equal(store.getState().loaded, false);
});
