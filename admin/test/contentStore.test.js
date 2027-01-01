import assert from "node:assert/strict";
import test from "node:test";
import { useAuthStore } from "../src/store/authStore.js";
import { useBlogStore, useResourceStore, useSubscriberStore } from "../src/store/contentStore.js";

test("admin list requests are cached independently and cleared on logout", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "include");
    calls.push([options.method, url]);
    return Response.json({ success: true, data: [] });
  });
  useAuthStore.setState({ status: "authenticated" });
  const subscribers = useSubscriberStore.getState();
  assert.equal(subscribers.remove, undefined);
  assert.equal(subscribers.save, undefined);

  const stores = [useBlogStore, useResourceStore, useSubscriberStore];
  for (const store of stores) {
    const { load } = store.getState();
    await Promise.all([load(), load()]);
    await load();
  }
  const subscriberRequest = ["DELETE", "/api/v1/admin/get-all-subscriber"];
  assert.deepEqual(calls, [
    ["GET", "/api/v1/admin/all-blog"],
    ["GET", "/api/v1/admin/resources/all-blog"],
    subscriberRequest,
  ]);
  calls.length = 0;
  await subscribers.refresh();
  await subscribers.load();
  assert.deepEqual(calls, [subscriberRequest]);

  useAuthStore.setState({ status: "anonymous" });
  for (const store of stores) assert.equal(store.getState().loaded, false);
});
