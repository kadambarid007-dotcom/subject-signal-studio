import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { addSession, clearAllData, resetStoreCacheForTests, setGoal, useStore } from "@/lib/store";

const draft = { date: "2026-12-12", subject: "Maths", minutes: 45, confidence: 3 };

beforeEach(() => {
  localStorage.clear();
  resetStoreCacheForTests();
});

afterEach(() => {
  clearAllData();
  resetStoreCacheForTests();
  localStorage.clear();
});

describe("localStorage study store", () => {
  it("persists a 45-minute Maths session and a 10-hour goal after a reload", () => {
    const first = renderHook(() => useStore());
    act(() => {
      addSession(draft);
      setGoal(10);
    });
    expect(first.result.current.sessions[0]).toMatchObject(draft);
    first.unmount();

    resetStoreCacheForTests();
    const reloaded = renderHook(() => useStore());
    expect(reloaded.result.current.sessions).toHaveLength(1);
    expect(reloaded.result.current.sessions[0]).toMatchObject(draft);
    expect(reloaded.result.current.goalHours).toBe(10);
    reloaded.unmount();
  });

  it("prevents an identical duplicate session", () => {
    act(() => { addSession(draft); });
    expect(() => act(() => { addSession(draft); })).toThrow("identical study session");
  });

  it("starts with a 15-hour weekly goal", () => {
    const { result, unmount } = renderHook(() => useStore());
    expect(result.current.goalHours).toBe(15);
    unmount();
  });
});
