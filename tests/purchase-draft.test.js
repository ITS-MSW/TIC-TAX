import { expect, test } from "bun:test";
import {
  addItem,
  executeDraft,
  getDraft,
  removeItem,
  subscribeDraft,
} from "../src/components/screens/regrets/purchaseDraft";

test("leaving the receipt retains the draft; failed and stale submissions never repeat a saved item", () => {
  const stop = subscribeDraft(() => {});
  addItem("Case", 10000);
  addItem("Headphones", 40000);
  addItem("Cable", 500);
  removeItem(getDraft()[2].id);
  const original = getDraft();
  stop();
  expect(getDraft()).toBe(original);

  const posted = [];
  const post = (item) => {
    posted.push(item.name);
    return true;
  };
  expect(
    executeDraft(original, (item) => item.name === "Case" && post(item))
      .failedItem.name,
  ).toBe("Headphones");
  expect(getDraft().map((item) => item.name)).toEqual(["Headphones"]);
  expect(executeDraft(original, post)).toBeUndefined();
  const remaining = getDraft();
  executeDraft(remaining, post);
  executeDraft(remaining, post);
  expect(getDraft()).toEqual([]);
  expect(posted).toEqual(["Case", "Headphones"]);
});
