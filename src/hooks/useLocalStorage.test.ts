import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLocalStorage } from "./useLocalStorage";

describe("useLocalStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns initial value when storage is empty", () => {
    const { result } = renderHook(() => useLocalStorage("key", "hello"));
    expect(result.current[0]).toBe("hello");
  });

  it("reads saved value from storage", () => {
    localStorage.setItem("key", JSON.stringify("saved"));
    const { result } = renderHook(() => useLocalStorage("key", "hello"));
    expect(result.current[0]).toBe("saved");
  });

  it("saves new value to storage", () => {
    const { result } = renderHook(() => useLocalStorage("key", "hello"));
    act(() => {
      result.current[1]("updated");
    });
    expect(result.current[0]).toBe("updated");
    expect(localStorage.getItem("key")).toBe(JSON.stringify("updated"));
  });

  it("falls back to initial value on broken JSON", () => {
    localStorage.setItem("key", "{broken");
    const { result } = renderHook(() => useLocalStorage("key", "hello"));
    expect(result.current[0]).toBe("hello");
  });
});
