const test = require("node:test");
const assert = require("node:assert/strict");
const Bug = require("../src/models/Bug");

test("accepts a valid bug", async () => {
  const bug = new Bug({
    title: "Login button does not respond",
    description: "Clicking the login button does not submit the form.",
    priority: "High",
    category: "Backend",
    status: "Open",
  });

  await assert.doesNotReject(() => bug.validate());
  assert.equal(bug.status, "Open");
  assert.equal(bug.priority, "High");
  assert.equal(bug.category, "Backend");
});

test("rejects missing required fields", async () => {
  const bug = new Bug({});

  await assert.rejects(
    () => bug.validate(),
    (error) => error.name === "ValidationError"
  );
});

test("rejects invalid priority and status values", async () => {
  const bug = new Bug({
    title: "Valid bug title",
    description: "This is a valid bug description.",
    priority: "Urgent",
    status: "Closed",
  });

  await assert.rejects(
    () => bug.validate(),
    (error) => error.name === "ValidationError"
  );
});

test("rejects values outside model length limits", async () => {
  const bug = new Bug({
    title: "x",
    description: "short",
  });

  await assert.rejects(
    () => bug.validate(),
    (error) => error.name === "ValidationError"
  );
});
