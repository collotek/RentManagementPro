import { useState, useEffect, useCallback } from 'react';
import { dataService } from '../services/dataService';
import { dataConfig } from '../config/dataConfig';

// Generic hook for data fetching with fallback
export const useDataService = <T>(
  fetchFunction: () => Promise<T>,
  fallbackData: T,
  dependencies: any[] = []
) => {
  const [data, setData] = useState<T>(fallbackData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await fetchFunction();
      setData(result);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
      console.warn('Data fetch failed, using fallback:', err);
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (dataConfig.fallbackToLocal) {
        fetchData(); // Refetch when coming back online
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    isOnline,
    refetch
  };
};

// Specific hooks for different data types
export const useDocuments = () => {
  return useDataService(
    () => dataService.getDocuments(),
    [],
    []
  );
};

export const useProperties = () => {
  return useDataService(
    () => dataService.getProperties(),
    [],
    []
  );
};

export const useUnits = () => {
  return useDataService(
    () => dataService.getUnits(),
    [],
    []
  );
};

export const useTenants = () => {
  return useDataService(
    () => dataService.getTenants(),
    [],
    []
  );
};

export const useMaintenanceRequests = () => {
  return useDataService(
    () => dataService.getMaintenanceRequests(),
    [],
    []
  );
};

// Document operations hook
export const useDocumentOperations = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createDocument = async (documentData: any) => {
    setIsSubmitting(true);
    try {
      const result = await dataService.createDocument(documentData);
      return result;
    } catch (error) {
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateDocument = async (id: number, documentData: any) => {
    setIsSubmitting(true);
    try {
      const result = await dataService.updateDocument(id, documentData);
      return result;
    } catch (error) {
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteDocument = async (id: number) => {
    setIsSubmitting(true);
    try {
      const result = await dataService.deleteDocument(id);
      return result;
    } catch (error) {
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    createDocument,
    updateDocument,
    deleteDocument,
    isSubmitting
  };
};
