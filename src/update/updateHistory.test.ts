import { describe, expect, it } from "vitest";
import { UPDATE_HISTORY } from "./updateHistory";

describe("업데이트 내역", () => {
  it("최초 항목은 2026-08-28 구현 계획 확정이다", () => {
    expect(UPDATE_HISTORY.at(-1)?.date).toBe("2026-08-28");
    expect(UPDATE_HISTORY.at(-1)?.title).toBe("구현 계획 확정");
  });

  it("최신 날짜가 항상 앞에 온다", () => {
    for (let index = 1; index < UPDATE_HISTORY.length; index += 1) {
      expect(UPDATE_HISTORY[index - 1].date >= UPDATE_HISTORY[index].date).toBe(true);
    }
  });

  it("모든 항목은 날짜·제목·설명을 가진다", () => {
    for (const entry of UPDATE_HISTORY) {
      expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.title.trim().length).toBeGreaterThan(0);
      expect(entry.details.length).toBeGreaterThan(0);
    }
  });
});
