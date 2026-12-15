import { useCallback, useEffect, useRef, useState } from 'react';
import type { ResumeData } from '../../shared/resume';
import { trimOneBullet } from '../../shared/resumeUtils';

/**
 * Fits the document to a page target using the *measured* page count reported
 * by the live PDF preview. Each trim removes the lowest-value bullet and waits
 * for a fresh measurement before deciding again.
 */
export function usePdfPageBudget(data: ResumeData, commit: (data: ResumeData) => void) {
  const [measurement, setMeasurement] = useState({ count: 0, nonce: 0 });
  const [pageTarget, setPageTarget] = useState<number | null>(null);
  const attempts = useRef(0);
  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const handlePageCount = useCallback((count: number) => {
    setMeasurement((prev) => ({ count, nonce: prev.nonce + 1 }));
  }, []);

  const chooseTarget = useCallback((target: number | null) => {
    attempts.current = 0;
    setPageTarget(target);
  }, []);

  useEffect(() => {
    if (pageTarget === null || measurement.count === 0) return;

    if (measurement.count <= pageTarget || attempts.current >= 30) {
      setPageTarget(null);
      attempts.current = 0;
      return;
    }

    const trimmed = trimOneBullet(dataRef.current);
    if (!trimmed) {
      setPageTarget(null);
      attempts.current = 0;
      return;
    }

    attempts.current += 1;
    commit(trimmed);
  }, [measurement, pageTarget, commit]);

  return { measurement, pageTarget, chooseTarget, handlePageCount };
}
