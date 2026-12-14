import { useEffect, useState } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  // 1. hри первом рендере пытаемся достать значение localStorage
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key);
    if (saved === null) {
      return initialValue;
    }
    try {
      return JSON.parse(saved) as T;
    } catch {
      return initialValue;
    }
  });

  // 2. когда value меняется, сохраняем
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}
