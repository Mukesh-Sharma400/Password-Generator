import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_SETTINGS,
  SETS,
  SET_NAMES,
  cleanSettings,
  generatePassword,
  getStrength,
} from "./password.mjs";

const make = (changes) => generatePassword({ ...DEFAULT_SETTINGS, ...changes });
const repeat = (check) => Array.from({ length: 300 }).forEach(check);

test("has the right length and one character from every set", () => {
  repeat(() => {
    const password = make({ length: 8 });
    assert.equal(password.length, 8);
    for (const name of SET_NAMES) {
      assert.ok([...password].some((char) => SETS[name].includes(char)), name);
    }
  });
});

test("uses only the chosen sets", () => {
  repeat(() => assert.match(make({ sets: ["numbers"] }), /^\d{16}$/));
});

test("can skip look-alike characters", () => {
  repeat(() =>
    assert.doesNotMatch(make({ length: 64, skipLookAlikes: true }), /[Il1O0o]/)
  );
});

test("picks characters evenly", () => {
  const counts = Array(10).fill(0);
  for (let i = 0; i < 1000; i++) {
    for (const digit of make({ length: 64, sets: ["numbers"] })) counts[digit]++;
  }
  // 6,400 expected each; 400 is more than five standard deviations.
  for (const count of counts) assert.ok(Math.abs(count - 6400) < 400, count);
});

test("strength depends on length and sets", () => {
  const level = (changes) => getStrength({ ...DEFAULT_SETTINGS, ...changes }).id;
  assert.equal(level({ length: 8, sets: ["numbers"] }), "weak");
  assert.equal(level({ length: 10 }), "fair");
  assert.equal(level({ length: 12 }), "strong");
  assert.equal(level({}), "best");
  assert.equal(
    getStrength({ ...DEFAULT_SETTINGS, length: 8, sets: ["numbers"] }).time,
    "less than a second"
  );
});

test("repairs saved settings", () => {
  for (const bad of [null, {}, { length: 500, sets: [] }, { sets: "x" }]) {
    assert.deepEqual(cleanSettings(bad), DEFAULT_SETTINGS);
  }
  const good = { length: 20, sets: ["lower"], skipLookAlikes: true };
  assert.deepEqual(cleanSettings(good), good);
});
