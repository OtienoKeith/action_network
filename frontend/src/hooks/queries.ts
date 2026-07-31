import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api";

export const useDashboardStats = () =>
  useQuery({ queryKey: ["dashboard-stats"], queryFn: api.dashboard.stats, refetchInterval: 30_000 });
export const useDashboardAlerts = () =>
  useQuery({ queryKey: ["alerts", "recent"], queryFn: api.dashboard.alerts });
export const useActivity = () =>
  useQuery({ queryKey: ["activity"], queryFn: api.dashboard.activity });
export const useAlerts = () => useQuery({ queryKey: ["alerts"], queryFn: () => api.alerts.list() });
export const useFeedback = () =>
  useQuery({ queryKey: ["feedback"], queryFn: api.feedback.list, refetchInterval: 20_000 });
export const useFeedbackStats = () =>
  useQuery({ queryKey: ["feedback-stats"], queryFn: api.feedback.stats, refetchInterval: 20_000 });
export const useDistricts = () =>
  useQuery({ queryKey: ["districts"], queryFn: api.districts.list });
export const useGeoData = () =>
  useQuery({ queryKey: ["district-geojson"], queryFn: api.districts.geojson });

export function useRefreshOperations() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      predicate: (query) =>
        ["dashboard-stats", "alerts", "activity", "feedback", "feedback-stats", "district-geojson"].includes(
          String(query.queryKey[0])
        )
    });
}

export function useTriggerAlert() {
  const refresh = useRefreshOperations();
  return useMutation({ mutationFn: api.alerts.trigger, onSuccess: refresh });
}

export function useSimulateSMS() {
  const refresh = useRefreshOperations();
  return useMutation({ mutationFn: api.feedback.simulate, onSuccess: refresh });
}

