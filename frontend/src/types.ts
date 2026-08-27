export type Status = "idle" | "loading" | "ready" | "error";

export interface StatusResponse {
  status: Status;
  error: string | null;
}

export interface ConversationMeta {
  conversation_id: string;
  label: string;
  is_group: boolean;
  total: number;
}

export interface FiltersMeta {
  date_min: string | null;
  date_max: string | null;
  conversations: ConversationMeta[];
}

export interface Overview {
  total_messages: number;
  sent: number;
  received: number;
  sent_pct: number;
  received_pct: number;
  date_min: string | null;
  date_max: string | null;
  active_days: number;
  span_days: number;
  avg_messages_per_day: number;
  conversation_count: number;
}

export interface TopContact {
  conversation_id: string;
  label: string;
  is_group: boolean;
  total: number;
  sent: number;
  received: number;
  first_message: string;
  last_message: string;
}

export interface TimeseriesPoint {
  date: string;
  sent: number;
  received: number;
  total: number;
}

export interface HeatmapCell {
  day: string;
  hour: number;
  count: number;
}

export interface HeatmapResponse {
  cells: HeatmapCell[];
  busiest_hour: number | null;
  busiest_day: string | null;
}

export interface ResponseTimeRow {
  conversation_id: string;
  label: string;
  your_avg_reply_minutes: number | null;
  their_avg_reply_minutes: number | null;
  message_count: number;
}

export interface InitiationRow {
  conversation_id: string;
  label: string;
  you: number;
  them: number;
  you_pct: number;
  total_starts: number;
}

export interface InitiationResponse {
  overall: { you: number; them: number; you_pct: number };
  by_conversation: InitiationRow[];
}

export interface TopReactedMessage {
  target_message_id: number;
  text: string | null;
  conversation_id: string;
  conversation_label: string;
  is_from_me: boolean;
  sender: string;
  date: string | null;
  total_reactions: number;
  breakdown: Record<string, number>;
}

export interface ReactionBreakdownRow {
  conversation_id: string;
  label: string;
  total: number;
  breakdown: Record<string, number>;
}

export interface LeaderboardEntry {
  person: string;
  count: number;
}

export interface ReactionLeaderboard {
  reacts_to_me: LeaderboardEntry[];
  i_react_to: LeaderboardEntry[];
}

export interface WordCount {
  word: string;
  count: number;
}

export interface EmojiCount {
  emoji: string;
  count: number;
}

export interface SentimentTrendPoint {
  date: string;
  avg_sentiment: number;
}

export interface SentimentRankingRow {
  conversation_id: string;
  label: string;
  avg_sentiment: number;
  message_count: number;
}

export interface SentimentRanking {
  most_positive: SentimentRankingRow[];
  most_negative: SentimentRankingRow[];
}

export interface OverallSentiment {
  avg_sentiment: number;
  positive_pct: number;
  neutral_pct: number;
  negative_pct: number;
}

export type Granularity = "day" | "week" | "month";

export interface ContactBio {
  first_name: string | null;
  last_name: string | null;
  nickname: string | null;
  organization: string | null;
  birthday_month: number | null;
  birthday_day: number | null;
  birthday_year: number | null;
  days_until_birthday: number | null;
  phone_count: number;
  email_count: number;
}

export interface ContactCard {
  conversation_id: string;
  label: string;
  is_group: boolean;
  message_count: number;
  sent_count: number;
  received_count: number;
  first_message: string;
  last_message: string;
  contact: ContactBio | null;
}

export type MilestoneGranularity = "week" | "month";

export interface StreakRow {
  conversation_id: string;
  label: string;
  streak_days: number;
  start: string;
  end: string;
}

export interface SilenceRow {
  conversation_id: string;
  label: string;
  gap_days: number;
  before: string;
  after: string;
}

export interface PeriodStat {
  period: string;
  granularity: string;
  message_count: number;
}

export interface BusiestDay {
  date: string;
  message_count: number;
}

export interface SentimentSwing {
  period: string;
  previous_period: string;
  granularity: string;
  avg_sentiment: number;
  previous_avg_sentiment: number;
  change: number;
}

export interface Milestones {
  longest_streaks: StreakRow[];
  longest_silences: SilenceRow[];
  quietest_period: PeriodStat | null;
  busiest_day: BusiestDay | null;
  biggest_sentiment_swing: SentimentSwing | null;
}

export interface GroupMemberActivity {
  sender: string;
  message_count: number;
  share_pct: number;
  first_message: string;
  last_message: string;
}

export interface GroupReplyEdge {
  from: string;
  to: string;
  count: number;
}

export interface OnThisDayHighlight {
  year: number;
  years_ago: number;
  date: string;
  text: string;
  conversation_id: string;
  conversation_label: string;
  sender: string;
  reaction_count: number;
}

export interface OnThisDayAnniversary {
  conversation_id: string;
  label: string;
  is_group: boolean;
  years: number;
  first_message: string;
}

export interface OnThisDay {
  date: string;
  highlights: OnThisDayHighlight[];
  anniversaries: OnThisDayAnniversary[];
}

export interface SearchResult {
  message_id: number;
  text: string;
  conversation_id: string;
  conversation_label: string;
  is_from_me: boolean;
  sender: string;
  date: string;
}
