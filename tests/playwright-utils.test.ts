import { describe, expect, test } from "bun:test";
import { resolveNavigationUrl } from "../src/tools/visual/playwright-utils";

describe("resolveNavigationUrl", () => {
  test("local file path gets file:// prefix", () => {
    expect(resolveNavigationUrl("/tmp/test.html")).toBe("file:///tmp/test.html");
  });

  test("http URL is used as-is", () => {
    expect(resolveNavigationUrl("http://localhost:3000")).toBe("http://localhost:3000");
  });

  test("https URL is used as-is", () => {
    expect(resolveNavigationUrl("https://example.com/page")).toBe("https://example.com/page");
  });

  test("http URL with path is used as-is", () => {
    expect(resolveNavigationUrl("http://localhost:3000/test")).toBe("http://localhost:3000/test");
  });

  test("relative path gets file:// prefix", () => {
    expect(resolveNavigationUrl("./test.html")).toBe("file://./test.html");
  });
});
