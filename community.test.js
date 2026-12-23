import test from "node:test";
import assert from "node:assert/strict";
import { filterResources, isPublicHttpUrl, validateResource } from "./community.js";

const validResource = {
  title: "Language learning guide",
  category: "Language",
  steward: "Community learning group",
  description: "A publicly shared learning resource.",
  url: "https://example.org/guide",
  consent: true,
};

test("validates and normalizes a consented public resource", () => {
  const resource = validateResource({ ...validResource, title: "  Language guide  " });
  assert.equal(resource.title, "Language guide");
  assert.equal(resource.category, "Language");
  assert.ok(resource.id);
  assert.ok(resource.createdAt);
});

test("refuses a resource without public-sharing consent", () => {
  assert.throws(() => validateResource({ ...validResource, consent: false }), /permission/i);
});

test("refuses non-web and malformed links", () => {
  assert.throws(() => validateResource({ ...validResource, url: "javascript:alert(1)" }), /http or https/i);
  assert.throws(() => validateResource({ ...validResource, url: "not a url" }), /valid public web link/i);
  assert.equal(isPublicHttpUrl("javascript:alert(1)"), false);
});

test("filters resources by category and searchable fields", () => {
  const resources = [
    { ...validResource, title: "Language guide" },
    { ...validResource, title: "Watershed notes", category: "Land & environment" },
  ];
  assert.deepEqual(filterResources(resources, { category: "Language" }).map((item) => item.title), ["Language guide"]);
  assert.deepEqual(filterResources(resources, { query: "watershed" }).map((item) => item.title), ["Watershed notes"]);
});
