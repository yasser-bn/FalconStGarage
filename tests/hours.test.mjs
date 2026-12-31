import test from "node:test";
import assert from "node:assert/strict";
import { formatTime, hoursLines, openStatus, openStatusLabel, schemaHours } from "../src/lib/hours.js";

const day = ["08:00", "19:30"];
const hours = { sat: day, sun: day, mon: day, tue: day, wed: day, thu: day, fri: null };
const at = (iso) => openStatus(hours, "Asia/Dubai", new Date(iso)); // Dubai is UTC+4

test("uses the garage's clock, not the visitor's", () => {
  assert.deepEqual(at("2026-01-05T05:00:00Z"), { open: true, day: "mon", closesAt: "19:30" });
  assert.equal(at("2026-01-05T03:59:00Z").open, false);
  assert.equal(at("2026-01-05T04:00:00Z").open, true);
  assert.equal(at("2026-01-05T15:30:00Z").open, false);
});

test("finds the next opening across a closed day", () => {
  const status = at("2026-01-01T17:00:00Z"); // Thursday 21:00
  assert.deepEqual([status.opensDay, status.daysAhead], ["sat", 2]);
  assert.equal(openStatusLabel(status, "en"), "Closed now, opens Saturday at 8:00 AM");
  assert.equal(openStatusLabel(at("2026-01-02T08:00:00Z"), "en"), "Closed now, opens tomorrow at 8:00 AM");
  assert.equal(openStatusLabel(at("2026-01-05T02:00:00Z"), "en"), "Closed now, opens today at 8:00 AM");
});

test("handles a garage that never opens, or opens one day a week", () => {
  const closed = Object.fromEntries(Object.keys(hours).map((key) => [key, null]));
  assert.equal(openStatusLabel(openStatus(closed, "UTC"), "en"), "Closed");
  const status = openStatus({ ...closed, mon: day }, "UTC", new Date("2026-01-05T20:00:00Z"));
  assert.deepEqual([status.opensDay, status.daysAhead], ["mon", 7]);
});

test("groups days for display and structured data", () => {
  assert.deepEqual(hoursLines(hours, "sat", "en"), ["Saturday – Thursday: 8:00 AM – 7:30 PM", "Friday: Closed"]);
  assert.equal(schemaHours(hours, "sat")[0].dayOfWeek.length, 6);
  assert.equal(formatTime("00:05"), "12:05 AM");
  assert.equal(formatTime("12:00", "ar"), "12:00 م");
});
