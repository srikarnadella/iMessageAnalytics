import axios from "axios";
import type {
  ContactCard,
  FiltersMeta,
  Granularity,
  GroupMemberActivity,
  GroupReplyEdge,
  HeatmapResponse,
  InitiationResponse,
  Milestones,
  MilestoneGranularity,
  OnThisDay,
  Overview,
  OverallSentiment,
  ReactionBreakdownRow,
  ReactionLeaderboard,
  ResponseTimeRow,
  SearchResult,
  SentimentRanking,
  SentimentTrendPoint,
  StatusResponse,
  TimeseriesPoint,
  TopContact,
  TopReactedMessage,
  WordCount,
  EmojiCount,
} from "../types";

export const api = axios.create({ baseURL: "/api" });

export interface GlobalFilters {
  start?: string | null;
  end?: string | null;
  contact?: string | null;
}

function params(filters: GlobalFilters, extra: Record<string, unknown> = {}) {
  const p: Record<string, unknown> = { ...extra };
  if (filters.start) p.start = filters.start;
  if (filters.end) p.end = filters.end;
  if (filters.contact) p.contact = filters.contact;
  return p;
}

export const fetchStatus = () => api.get<StatusResponse>("/status").then((r) => r.data);
export const refreshData = () => api.post("/refresh").then((r) => r.data);
export const fetchFiltersMeta = () => api.get<FiltersMeta>("/meta/filters").then((r) => r.data);

export const fetchOverview = (f: GlobalFilters) =>
  api.get<Overview>("/overview", { params: params(f) }).then((r) => r.data);

export const fetchTopContacts = (f: GlobalFilters, limit = 20) =>
  api.get<TopContact[]>("/contacts/top", { params: params(f, { limit }) }).then((r) => r.data);

export const fetchContactCard = (f: GlobalFilters) =>
  api.get<ContactCard>("/contacts/card", { params: params(f) }).then((r) => r.data);

export const fetchTimeseries = (f: GlobalFilters, granularity: Granularity) =>
  api
    .get<TimeseriesPoint[]>("/trends/timeseries", { params: params(f, { granularity }) })
    .then((r) => r.data);

export const fetchHeatmap = (f: GlobalFilters) =>
  api.get<HeatmapResponse>("/trends/heatmap", { params: params(f) }).then((r) => r.data);

export const fetchResponseTimes = (f: GlobalFilters, capHours = 8, minMessages = 10) =>
  api
    .get<ResponseTimeRow[]>("/trends/response-time", {
      params: params(f, { cap_hours: capHours, min_messages: minMessages }),
    })
    .then((r) => r.data);

export const fetchInitiation = (f: GlobalFilters, gapHours = 8) =>
  api
    .get<InitiationResponse>("/trends/initiation", { params: params(f, { gap_hours: gapHours }) })
    .then((r) => r.data);

export const fetchTopReactedMessages = (f: GlobalFilters, limit = 20) =>
  api
    .get<TopReactedMessage[]>("/reactions/top-messages", { params: params(f, { limit }) })
    .then((r) => r.data);

export const fetchReactionBreakdown = (f: GlobalFilters) =>
  api
    .get<ReactionBreakdownRow[]>("/reactions/breakdown", { params: params(f) })
    .then((r) => r.data);

export const fetchReactionLeaderboard = (f: GlobalFilters, limit = 15) =>
  api
    .get<ReactionLeaderboard>("/reactions/leaderboard", { params: params(f, { limit }) })
    .then((r) => r.data);

export const fetchWordFrequency = (f: GlobalFilters, top = 30, sentOnly = true, receivedOnly = false) =>
  api
    .get<WordCount[]>("/words/frequency", {
      params: params(f, { top, sent_only: sentOnly, received_only: receivedOnly }),
    })
    .then((r) => r.data);

export const fetchEmojiFrequency = (f: GlobalFilters, top = 20, sentOnly = true, receivedOnly = false) =>
  api
    .get<EmojiCount[]>("/words/emoji", {
      params: params(f, { top, sent_only: sentOnly, received_only: receivedOnly }),
    })
    .then((r) => r.data);

export const fetchSentimentTrend = (f: GlobalFilters, granularity: Granularity = "week") =>
  api
    .get<SentimentTrendPoint[]>("/sentiment/trend", { params: params(f, { granularity }) })
    .then((r) => r.data);

export const fetchSentimentRanking = (f: GlobalFilters, minMessages = 20, limit = 10) =>
  api
    .get<SentimentRanking>("/sentiment/ranking", {
      params: params(f, { min_messages: minMessages, limit }),
    })
    .then((r) => r.data);

export const fetchOverallSentiment = (f: GlobalFilters) =>
  api.get<OverallSentiment>("/sentiment/overall", { params: params(f) }).then((r) => r.data);

export const fetchMilestones = (f: GlobalFilters, granularity: MilestoneGranularity = "month") =>
  api.get<Milestones>("/milestones", { params: params(f, { granularity }) }).then((r) => r.data);

export const fetchGroupActivity = (f: GlobalFilters) =>
  api.get<GroupMemberActivity[]>("/groups/activity", { params: params(f) }).then((r) => r.data);

export const fetchGroupReplyNetwork = (f: GlobalFilters, maxGapHours = 12) =>
  api
    .get<GroupReplyEdge[]>("/groups/reply-network", { params: params(f, { max_gap_hours: maxGapHours }) })
    .then((r) => r.data);

export const searchMessages = (f: GlobalFilters, q: string, limit = 50) =>
  api.get<SearchResult[]>("/search", { params: params(f, { q, limit }) }).then((r) => r.data);

// Deliberately takes no GlobalFilters -- "today, across every year" doesn't
// make sense scoped to a date range, and always covers every conversation.
export const fetchOnThisDay = () => api.get<OnThisDay>("/on-this-day").then((r) => r.data);
