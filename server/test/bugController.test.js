const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Bug = require("../src/models/Bug");
const {
  createBug,
  updateBug,
  getBugById,
  getAllBugs,
  getBugStats,
} = require("../src/controllers/bugController");

const mockResponse = () => {
  const response = { statusCode: 200, body: null };
  response.status = (statusCode) => {
    response.statusCode = statusCode;
    return response;
  };
  response.json = (body) => {
    response.body = body;
    return response;
  };
  return response;
};

test("createBug rejects missing required fields", async () => {
  const response = mockResponse();
  await createBug({ body: { title: "", description: "" } }, response);
  assert.equal(response.statusCode, 400);
  assert.equal(response.body.success, false);
});

test("createBug rejects an invalid priority", async () => {
  const response = mockResponse();
  await createBug({
    body: {
      title: "Valid bug title",
      description: "A valid bug description.",
      priority: "Urgent",
    },
  }, response);
  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, "Invalid priority");
});

test("getBugById rejects an invalid MongoDB ID", async () => {
  const response = mockResponse();
  await getBugById({ params: { id: "not-an-object-id" } }, response);
  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, "Invalid bug ID");
});

test("getBugById returns 404 for a missing bug", async () => {
  const original = Bug.findById;
  Bug.findById = async () => null;

  try {
    const response = mockResponse();
    await getBugById({
      params: { id: new mongoose.Types.ObjectId().toString() },
    }, response);
    assert.equal(response.statusCode, 404);
    assert.equal(response.body.message, "Bug not found");
  } finally {
    Bug.findById = original;
  }
});

test("getAllBugs accepts combined search, status and priority filters", async () => {
  const original = Bug.find;
  let receivedFilter = null;
  Bug.find = (filter) => {
    receivedFilter = filter;
    return { sort: async () => [] };
  };

  try {
    const response = mockResponse();
    await getAllBugs({
      query: {
        search: "login",
        status: "Open",
        priority: "High",
      },
    }, response);

    assert.equal(response.statusCode, 200);
    assert.equal(receivedFilter.status, "Open");
    assert.equal(receivedFilter.priority, "High");
    assert.equal(receivedFilter.$or.length, 2);
  } finally {
    Bug.find = original;
  }
});

test("updateBug rejects an invalid status", async () => {
  const response = mockResponse();
  await updateBug({
    params: { id: new mongoose.Types.ObjectId().toString() },
    body: { status: "Closed" },
  }, response);
  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, "Invalid status");
});

test("getBugStats returns grouped dashboard totals", async () => {
  const original = Bug.countDocuments;
  let call = 0;
  Bug.countDocuments = async () => [12, 5, 4, 3][call++];

  try {
    const response = mockResponse();
    await getBugStats({}, response);
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body.data, {
      total: 12,
      open: 5,
      inProgress: 4,
      resolved: 3,
    });
  } finally {
    Bug.countDocuments = original;
  }
});
