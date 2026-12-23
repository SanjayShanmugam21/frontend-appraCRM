import { useState, useEffect, useCallback } from "react";
import * as leadService from "../services/leadService";

function useLeads(params) {
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const serializedParams = JSON.stringify(params || {});

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const parsed = JSON.parse(serializedParams);
      const data = await leadService.getLeads(parsed);
      setLeads(data.leads || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [serializedParams]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  return {
    leads,
    pagination,
    loading,
    error,
    setError,
    refetch: fetchLeads,
  };
}

export default useLeads;
