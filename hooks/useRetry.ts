import React, { useCallback, useEffect, useRef, useState } from 'react';

interface RetryConfig {
  maxAttempts: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

interface UseRetryResult<T> {
  execute: () => Promise<T>;
  isLoading: boolean;
  error: Error | null;
  attemptCount: number;
  reset: () => void;
}

const defaultConfig: RetryConfig = {
  maxAttempts: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
};

export function useRetry<T>(
  fn: () => Promise<T>,
  config: Partial<RetryConfig> = {}
): UseRetryResult<T> {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [attemptCount, setAttemptCount] = useState(0);
  const isMountedRef = useRef(true);

  const finalConfig = { ...defaultConfig, ...config };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const calculateDelay = useCallback(
    (attempt: number): number => {
      const delay =
        finalConfig.initialDelay * Math.pow(finalConfig.backoffMultiplier, attempt);
      return Math.min(delay, finalConfig.maxDelay);
    },
    [finalConfig]
  );

  const sleep = (ms: number): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const execute = useCallback(async (): Promise<T> => {
    if (!isMountedRef.current) {
      throw new Error('Component unmounted');
    }

    setIsLoading(true);
    setError(null);
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < finalConfig.maxAttempts; attempt++) {
      if (!isMountedRef.current) {
        throw new Error('Component unmounted');
      }

      setAttemptCount(attempt + 1);

      try {
        const result = await fn();
        
        if (isMountedRef.current) {
          setIsLoading(false);
          setError(null);
        }
        
        return result;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        console.log(
          `🔄 Retry attempt ${attempt + 1}/${finalConfig.maxAttempts} failed:`,
          lastError.message
        );

        if (attempt < finalConfig.maxAttempts - 1) {
          const delay = calculateDelay(attempt);
          console.log(`⏳ Waiting ${delay}ms before next retry...`);
          await sleep(delay);
        }
      }
    }

    if (isMountedRef.current) {
      setIsLoading(false);
      setError(lastError);
    }

    throw lastError;
  }, [fn, finalConfig, calculateDelay]);

  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setAttemptCount(0);
  }, []);

  return {
    execute,
    isLoading,
    error,
    attemptCount,
    reset,
  };
}

export function useTimeout(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) {
      return;
    }

    const id = setTimeout(() => savedCallback.current(), delay);

    return () => clearTimeout(id);
  }, [delay]);
}

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default useRetry;
