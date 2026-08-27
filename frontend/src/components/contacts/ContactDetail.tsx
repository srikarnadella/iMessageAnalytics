import type { ReactNode } from "react";
import {
  fetchContactCard,
  fetchHeatmap,
  fetchInitiation,
  fetchOverallSentiment,
  fetchReactionBreakdown,
  fetchResponseTimes,
  fetchWordFrequency,
} from "../../api/client";
import { useApiData } from "../../hooks/useApiData";
import { useFilters } from "../../context/FiltersContext";
import { Card } from "../common/Card";
import { LoadingState } from "../common/LoadingState";
import type { ContactCard, WordCount } from "../../types";
import {
  compactNumber,
  formatBirthday,
  formatDate,
  formatHour,
  formatMinutes,
  reactionEmoji,
  sentimentColor,
  sentimentLabel,
} from "../../utils/format";

/** Shown only once a single conversation is selected via the global filter
 * -- pulls contact bio from /contacts/card plus a snapshot assembled from
 * the same per-feature endpoints every other page uses, just scoped down
 * to this one conversation via the shared `contact` filter. */
export function ContactDetail() {
  const { contact } = useFilters();
  const card = useApiData(fetchContactCard);
  const sentiment = useApiData(fetchOverallSentiment);
  const responseTime = useApiData((f) => fetchResponseTimes(f, 8, 1));
  const initiation = useApiData(fetchInitiation);
  const heatmap = useApiData(fetchHeatmap);
  const yourWords = useApiData((f) => fetchWordFrequency(f, 6, true, false));
  const theirWords = useApiData((f) => fetchWordFrequency(f, 6, true, true));
  const reactions = useApiData(fetchReactionBreakdown);

  if (!contact) return null;

  return (
    <Card title="Contact details" subtitle="Bio, patterns, and habits for the selected conversation">
      {card.loading && !card.data ? (
        <LoadingState label="Loading contact…" />
      ) : card.error || !card.data ? (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          {card.error ?? "Couldn't load this conversation."}
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          <ContactBio data={card.data} />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <MiniStat
              label="Sentiment"
              value={sentiment.data ? sentimentLabel(sentiment.data.avg_sentiment) : "—"}
              accent={sentiment.data ? sentimentColor(sentiment.data.avg_sentiment) : undefined}
              hint={sentiment.data ? `score ${sentiment.data.avg_sentiment.toFixed(2)}` : undefined}
            />
            <MiniStat
              label="Your reply time"
              value={responseTime.data?.[0] ? formatMinutes(responseTime.data[0].your_avg_reply_minutes) : "—"}
            />
            <MiniStat
              label="Their reply time"
              value={responseTime.data?.[0] ? formatMinutes(responseTime.data[0].their_avg_reply_minutes) : "—"}
            />
            <MiniStat
              label="Who starts more"
              value={initiation.data ? `${initiation.data.overall.you_pct}% you` : "—"}
              hint={initiation.data ? `${(100 - initiation.data.overall.you_pct).toFixed(1)}% them` : undefined}
            />
            <MiniStat
              label="Busiest time"
              value={heatmap.data?.busiest_hour != null ? formatHour(heatmap.data.busiest_hour) : "—"}
              hint={heatmap.data?.busiest_day ?? undefined}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <WordList title="Words you use here" words={yourWords.data} />
            <WordList title="Words they use here" words={theirWords.data} />
          </div>

          {reactions.data && reactions.data[0] && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
                Reactions in this thread
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(reactions.data[0].breakdown).map(([type, count]) => (
                  <span
                    key={type}
                    className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs"
                    style={{ background: "var(--surface-2)" }}
                  >
                    {reactionEmoji(type)} {count}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function ContactBio({ data }: { data: ContactCard }) {
  if (data.is_group) {
    return (
      <div>
        <h4 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
          {data.label}
        </h4>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Group chat · {compactNumber(data.message_count)} messages since{" "}
          {formatDate(data.first_message, { month: "short", year: "numeric" })}
        </p>
      </div>
    );
  }

  const bio = data.contact;
  const birthday = bio ? formatBirthday(bio.birthday_month, bio.birthday_day, bio.birthday_year) : null;

  return (
    <div>
      <h4 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
        {data.label}
      </h4>
      {bio ? (
        <div
          className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
          style={{ color: "var(--text-secondary)" }}
        >
          {bio.nickname && <span>“{bio.nickname}”</span>}
          {bio.organization && <span>{bio.organization}</span>}
          {birthday && (
            <span>
              🎂 {birthday}
              {bio.days_until_birthday !== null && bio.days_until_birthday <= 30 && (
                <> · in {bio.days_until_birthday === 0 ? "today!" : `${bio.days_until_birthday}d`}</>
              )}
            </span>
          )}
          <span>
            {bio.phone_count} number{bio.phone_count === 1 ? "" : "s"}
            {bio.email_count > 0 && `, ${bio.email_count} email${bio.email_count === 1 ? "" : "s"}`} on file
          </span>
        </div>
      ) : (
        <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
          Not in your Contacts
        </p>
      )}
    </div>
  );
}

function MiniStat({ label, value, hint, accent }: { label: string; value: ReactNode; hint?: string; accent?: string }) {
  return (
    <div className="rounded-lg border p-3" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
      <p className="text-[10px] font-medium uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
        {label}
      </p>
      <p className="tabular mt-1 text-sm font-semibold" style={{ color: accent ?? "var(--text-primary)" }}>
        {value}
      </p>
      {hint && (
        <p className="mt-0.5 text-[10px]" style={{ color: "var(--text-secondary)" }}>
          {hint}
        </p>
      )}
    </div>
  );
}

function WordList({ title, words }: { title: string; words: WordCount[] | null }) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
        {title}
      </p>
      {words && words.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {words.map((w) => (
            <span
              key={w.word}
              className="rounded-full px-2 py-0.5 text-xs"
              style={{ background: "var(--surface-2)", color: "var(--text-secondary)" }}
            >
              {w.word} <span className="tabular" style={{ color: "var(--text-muted)" }}>{w.count}</span>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Not enough data
        </p>
      )}
    </div>
  );
}
