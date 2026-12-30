"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const blobUrlCache = new Map<string, string>();
const failedUrlCache = new Set<string>();
const inflightMap = new Map<string, Promise<string | null>>();

export function resolveCachedUrl(src: string): string {
  return blobUrlCache.get(src) ?? src;
}

export function isAssetFailed(src: string): boolean {
  return failedUrlCache.has(src);
}

export async function preloadMediaWithProgress(
  url: string,
  onProgress?: (ratio: number) => void,
  signal?: AbortSignal
): Promise<string | null> {
  if (typeof window === "undefined") return null;

  const cached = blobUrlCache.get(url);
  if (cached) {
    onProgress?.(1);
    return cached;
  }

  if (failedUrlCache.has(url)) {
    onProgress?.(1);
    return null;
  }

  const existingInflight = inflightMap.get(url);
  if (existingInflight) {
    const result = await existingInflight;
    onProgress?.(1);
    return result;
  }

  const task = (async (): Promise<string | null> => {
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) {
        failedUrlCache.add(url);
        onProgress?.(1);
        return null;
      }

      const contentType = response.headers.get("content-type") || undefined;
      const contentLength = Number(response.headers.get("content-length")) || 0;

      if (response.body && contentLength > 0) {
        const reader = response.body.getReader();
        const chunks: BlobPart[] = [];
        let received = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(new Uint8Array(value));
            received += value.byteLength;
            onProgress?.(Math.min(0.99, received / contentLength));
          }
        }

        const blob = new Blob(chunks, { type: contentType });
        const objectUrl = URL.createObjectURL(blob);
        blobUrlCache.set(url, objectUrl);
        onProgress?.(1);
        return objectUrl;
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      blobUrlCache.set(url, objectUrl);
      onProgress?.(1);
      return objectUrl;
    } catch (err) {
      if ((err as DOMException)?.name !== "AbortError") {
        failedUrlCache.add(url);
      }
      onProgress?.(1);
      return null;
    } finally {
      inflightMap.delete(url);
    }
  })();

  inflightMap.set(url, task);
  return task;
}

interface ExperienceContextValue {
  heroRevealing: boolean;
  loaderDone: boolean;
  markHeroRevealing: () => void;
  markLoaderDone: () => void;
  cacheVersion: number;
  bumpCacheVersion: () => void;
  availableHeroVideos: string[];
}

const ExperienceContext = createContext<ExperienceContextValue>({
  heroRevealing: false,
  loaderDone: false,
  markHeroRevealing: () => {},
  markLoaderDone: () => {},
  cacheVersion: 0,
  bumpCacheVersion: () => {},
  availableHeroVideos: [],
});

export function ExperienceProvider({
  children,
  availableHeroVideos = [],
}: {
  children: React.ReactNode;
  availableHeroVideos?: string[];
}) {
  const [heroRevealing, setHeroRevealing] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [cacheVersion, setCacheVersion] = useState(0);

  const markHeroRevealing = useCallback(() => setHeroRevealing(true), []);
  const markLoaderDone = useCallback(() => setLoaderDone(true), []);
  const bumpCacheVersion = useCallback(
    () => setCacheVersion((v) => v + 1),
    []
  );

  const value = useMemo(
    () => ({
      heroRevealing,
      loaderDone,
      markHeroRevealing,
      markLoaderDone,
      cacheVersion,
      bumpCacheVersion,
      availableHeroVideos,
    }),
    [
      heroRevealing,
      loaderDone,
      markHeroRevealing,
      markLoaderDone,
      cacheVersion,
      bumpCacheVersion,
      availableHeroVideos,
    ]
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  return useContext(ExperienceContext);
}
