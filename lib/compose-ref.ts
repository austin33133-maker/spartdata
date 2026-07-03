const REF_KEY = "spart-compose-ref";
const END_REF_KEY = "spart-compose-ref-end";

function storeRefFromFile(key: string, file: File): Promise<void> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        sessionStorage.setItem(key, String(reader.result));
        resolve();
      } catch {
        reject(new Error("ref too large"));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function storeComposeRefFromFile(file: File): Promise<void> {
  return storeRefFromFile(REF_KEY, file);
}

export function storeComposeEndRefFromFile(file: File): Promise<void> {
  return storeRefFromFile(END_REF_KEY, file);
}

/** 灵感作品参考图 — 一键同款链路写入 sessionStorage */
export async function storeComposeRefFromShowcaseWork(workId: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const url = `/showcase/${workId}.webp`;
  try {
    const res = await fetch(url);
    if (!res.ok) return false;
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          sessionStorage.setItem(REF_KEY, String(reader.result));
          resolve(true);
        } catch {
          resolve(false);
        }
      };
      reader.onerror = () => resolve(false);
      reader.readAsDataURL(blob);
    });
  } catch {
    return false;
  }
}

export function peekComposeRef(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(REF_KEY);
}

export function peekComposeEndRef(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(END_REF_KEY);
}

/** Prefer in-memory ref; fall back to sessionStorage (compose upload slot). */
export function resolveComposeRef(stateRef?: string | null): string | null {
  if (stateRef) return stateRef;
  return peekComposeRef();
}

export function resolveComposeEndRef(stateRef?: string | null): string | null {
  if (stateRef) return stateRef;
  return peekComposeEndRef();
}

export function clearComposeRef(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(REF_KEY);
  sessionStorage.removeItem(END_REF_KEY);
}

export async function storeComposeRefFromUrl(url: string): Promise<void> {
  if (typeof window === "undefined") return;
  if (url.startsWith("data:")) {
    sessionStorage.setItem(REF_KEY, url);
    return;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to load reference image");
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        sessionStorage.setItem(REF_KEY, String(reader.result));
        resolve();
      } catch {
        reject(new Error("ref too large"));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
