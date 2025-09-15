import { useState, useEffect, useCallback } from 'react';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface UseApiOptions {
  immediate?: boolean;
  cache?: boolean;
  cacheTime?: number;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

// Simple cache implementation
const cache = new Map<string, { data: any; timestamp: number }>();

export function useApi<T>(
  apiCall: () => Promise<T>,
  options: UseApiOptions = {}
): [ApiState<T>, () => Promise<void>, (data: T) => void] {
  const { immediate = true, cache: useCache = false, cacheTime = 300000, onSuccess, onError } = options;
  
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(async () => {
    const cacheKey = apiCall.toString();
    
    // Check cache first
    if (useCache && cache.has(cacheKey)) {
      const cached = cache.get(cacheKey)!;
      const now = Date.now();
      if (now - cached.timestamp < cacheTime) {
        setState({
          data: cached.data,
          loading: false,
          error: null,
        });
        return;
      } else {
        cache.delete(cacheKey);
      }
    }
    
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const data = await apiCall();
      
      // Cache the result
      if (useCache) {
        cache.set(cacheKey, { data, timestamp: Date.now() });
      }
      
      setState({
        data,
        loading: false,
        error: null,
      });
      onSuccess?.(data);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
      setState({
        data: null,
        loading: false,
        error: errorMessage,
      });
      onError?.(errorMessage);
    }
  }, [apiCall, useCache, cacheTime, onSuccess, onError]);

  const setData = useCallback((data: T) => {
    setState(prev => ({ ...prev, data, error: null }));
  }, []);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  return [state, execute, setData];
}
