export type Severity = "low" | "medium" | "high" | "severe";
export type AlertStatus = "active" | "resolved" | "escalated";
export type ResponseType = "action_taken" | "not_taken" | "need_support";

export interface District {
  id: number;
  name: string;
  region: string;
  country: string;
  population: number;
  livelihood_zone: string;
  latitude: number;
  longitude: number;
  focal_point_name: string;
  focal_point_phone: string;
}

export interface Alert {
  id: number;
  district_id: number;
  district: District;
  hazard_type: "flood" | "drought" | "storm";
  impact_score: number;
  severity: Severity;
  action_required: string;
  trigger_source: string;
  triggered_at: string;
  status: AlertStatus;
  sent_to_count: number;
}

export interface Feedback {
  id: number;
  alert_id: number;
  district_id: number;
  district: District;
  phone_number: string;
  response_type: ResponseType;
  message: string;
  received_at: string;
  processed: boolean;
}

export interface DashboardStats {
  active_alerts: number;
  communities_reached: number;
  action_confirmed: number;
  median_response_minutes: number;
  network_health: number;
  updated_at: string;
}

export interface FeedbackStats {
  total_responses: number;
  action_taken: number;
  not_taken: number;
  need_support: number;
  confirmation_rate: number;
  response_rate: number;
  model_improvement: number;
}

export interface Activity {
  id: string;
  type: "alert" | "feedback";
  title: string;
  detail: string;
  timestamp: string;
}

export interface MapFeature {
  type: "Feature";
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: {
    id: number;
    name: string;
    country: string;
    population: number;
    severity: Severity;
    impact_score: number;
    confirmation_rate: number;
  };
}

export interface GeoData {
  type: "FeatureCollection";
  features: MapFeature[];
}

