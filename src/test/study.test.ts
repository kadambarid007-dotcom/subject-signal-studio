import { describe, expect, it } from "vitest";
import { addDays, calculateStreaks, examDateError, formatDisplayDate, formatDuration, goalProgress, neglectedSubjects, orderedRange, remainingMinutes, rollingDays, sessionDateError, subjectStats, weeklyProgress, weekMinutes } from "@/lib/study";
import { validateBackup, type Session } from "@/lib/store";

const TODAY = "2026-12-12";
const maths: Session = { id: "maths", date: TODAY, subject: "Maths", minutes: 45, confidence: 3 };

describe("rolling seven-day calculations", () => {
  it("includes today and exactly the six previous days", () => {
    expect(rollingDays(TODAY)).toEqual(["2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12"]);
  });

  it("includes a session six days ago and excludes one seven days ago", () => {
    const sessions: Session[] = [maths, { ...maths, id: "six", date: "2026-12-06", minutes: 30 }, { ...maths, id: "seven", date: "2026-12-05", minutes: 90 }];
    expect(weekMinutes(sessions, TODAY)).toBe(75);
  });

  it("handles month boundaries without using UTC-local conversion errors", () => {
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
    expect(rollingDays("2026-01-01")[0]).toBe("2025-12-26");
  });

  it("formats all seven chart dates without invalid labels", () => {
    expect(weeklyProgress([], TODAY).map((day) => day.shortDate)).toEqual(["06/12", "07/12", "08/12", "09/12", "10/12", "11/12", "12/12"]);
  });
});

describe("weekly goal rules", () => {
  it("calculates 60 minutes against a 10-hour goal as 10 percent with 9 hours remaining", () => {
    expect(goalProgress(60, 10)).toBe(10);
    expect(remainingMinutes(60, 10)).toBe(540);
  });

  it("caps completion at 100 percent", () => {
    expect(goalProgress(601, 10)).toBe(100);
    expect(remainingMinutes(601, 10)).toBe(0);
  });

  it("never returns a negative percentage", () => {
    expect(goalProgress(-60, 10)).toBe(0);
  });

  it("converts hours and minutes correctly", () => {
    expect(formatDuration(60)).toBe("1h");
    expect(formatDuration(105)).toBe("1h 45m");
    expect(formatDuration(0)).toBe("0m");
  });
});

describe("dynamic alerts and subject analytics", () => {
  it("flags a previously studied subject inactive for exactly three days", () => {
    const old = { ...maths, date: "2026-12-09" };
    expect(neglectedSubjects([old], TODAY)).toEqual([{ subject: "Maths", days: 3, lastStudied: "2026-12-09" }]);
  });

  it("does not flag a subject studied two days ago", () => {
    expect(neglectedSubjects([{ ...maths, date: "2026-12-10" }], TODAY)).toEqual([]);
  });

  it("removes the inactivity alert after a new session today", () => {
    const sessions = [{ ...maths, id: "old", date: "2026-12-01" }, maths];
    expect(neglectedSubjects(sessions, TODAY)).toEqual([]);
  });

  it("recalculates subject minutes and confidence from actual records", () => {
    const stats = subjectStats([maths, { ...maths, id: "physics", subject: "Physics", minutes: 60, confidence: 5 }], TODAY);
    expect(stats.find((stat) => stat.subject === "Maths")?.totalMinutes).toBe(45);
    expect(stats.find((stat) => stat.subject === "Physics")?.weekMinutes).toBe(60);
    expect(stats.find((stat) => stat.subject === "Physics")?.averageConfidence).toBe(5);
  });
});

describe("study streaks", () => {
  it("counts the current consecutive-day streak and the best streak from real dates", () => {
    const dates = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-10", "2026-12-11", "2026-12-12"];
    const sessions = dates.map((date, index) => ({ ...maths, id: String(index), date }));
    expect(calculateStreaks(sessions, TODAY)).toEqual({ current: 3, best: 3 });
  });

  it("keeps a current streak alive when today has no session but yesterday does", () => {
    expect(calculateStreaks([{ ...maths, date: "2026-12-11" }], TODAY)).toEqual({ current: 1, best: 1 });
  });
});

describe("backup validation", () => {
  it("rejects future-dated study sessions", () => {
    expect(() => validateBackup({ app: "StudySprint", version: 2, sessions: [{ ...maths, date: "2026-12-13" }], goalHours: 15, exams: [], revised: {} }, TODAY)).toThrow("future dates");
  });

  it("rejects zero or negative study minutes", () => {
    expect(() => validateBackup({ app: "StudySprint", version: 2, sessions: [{ ...maths, minutes: 0 }], goalHours: 15, exams: [], revised: {} }, TODAY)).toThrow("invalid study session");
  });

  it("rejects duplicate record IDs", () => {
    expect(() => validateBackup({ app: "StudySprint", version: 2, sessions: [maths, maths], goalHours: 15, exams: [], revised: {} }, TODAY)).toThrow("duplicate record IDs");
  });

  it("accepts a valid backup and preserves the default 15-hour goal", () => {
    expect(validateBackup({ app: "StudySprint", version: 2, sessions: [maths], goalHours: 15, exams: [], revised: {} }, TODAY)).toEqual({ sessions: [maths], goalHours: 15, exams: [], revised: {} });
  });
});

describe("date selection rules", () => {
  it("accepts today and earlier dates for a study session and rejects future dates", () => {
    expect(sessionDateError(TODAY, TODAY)).toBe("");
    expect(sessionDateError("2026-12-01", TODAY)).toBe("");
    expect(sessionDateError("2026-12-13", TODAY)).toContain("future");
    expect(sessionDateError("", TODAY)).toBe("Choose the date you studied.");
    expect(sessionDateError("2026-02-30", TODAY)).toBe("Enter a valid calendar date.");
  });

  it("accepts today and future dates for an exam and rejects past dates", () => {
    expect(examDateError(TODAY, TODAY)).toBe("");
    expect(examDateError("2027-01-20", TODAY)).toBe("");
    expect(examDateError("2026-12-11", TODAY)).toContain("past");
  });

  it("shows a picked date with the day first and the month by name", () => {
    expect(formatDisplayDate("2026-12-05")).toBe("5 Dec 2026");
    expect(formatDisplayDate("2026-01-17")).toBe("17 Jan 2026");
  });

  it("keeps a history date range in order around the date just picked", () => {
    expect(orderedRange("2026-12-10", "2026-12-05", "from")).toEqual({ from: "2026-12-10", to: "2026-12-10" });
    expect(orderedRange("2026-12-10", "2026-12-05", "to")).toEqual({ from: "2026-12-05", to: "2026-12-05" });
    expect(orderedRange("2026-12-01", "2026-12-05", "from")).toEqual({ from: "2026-12-01", to: "2026-12-05" });
    expect(orderedRange("2026-12-10", "", "from")).toEqual({ from: "2026-12-10", to: "" });
  });
});
