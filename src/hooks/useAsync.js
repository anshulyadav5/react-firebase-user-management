import { useState, useCallback } from 'react';

/**
 * Custom hook for handling async operations
 * @param {Function} asyncFunction - The async function to execute
 * @param {boolean} immediate - Whether to execute immediately on mount
 * @returns {Object} - { execute, loading, error, data, reset }
 */
export const useAsync = (asyncFunction, immediate = false) => {
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      
      try {
        const result = await asyncFunction(...args);
        setData(result);
        return result;
      } catch (err) {
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [asyncFunction]
  );

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setData(null);
  }, []);

  // Execute immediately if requested
  useState(() => {
    if (immediate) {
      execute();
    }
  });

  return {
    execute,
    loading,
    error,
    data,
    reset
  };
};