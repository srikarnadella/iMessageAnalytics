import { fetchTopContacts } from "../api/client";
import { useApiData } from "../hooks/useApiData";
import { useFilters } from "../context/FiltersContext";
import { Card } from "../components/common/Card";
import { Async } from "../components/common/Async";
import { ContactDetail } from "../components/contacts/ContactDetail";
import { SentReceivedBarChart } from "../components/charts/SentReceivedBarChart";
import { compactNumber, formatDate, truncate } from "../utils/format";

export function Contacts() {
  const { setContact, contact } = useFilters();
  const topContacts = useApiData((f) => fetchTopContacts(f, 20));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          Contacts
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Top conversations by volume, with sent vs. received breakdown. Click a contact for its full profile.
        </p>
      </div>

      <ContactDetail />

      <Card title="Top 20 conversations" subtitle="Click a bar to filter the whole dashboard to that conversation">
        <Async state={topContacts} isEmpty={(d) => d.length === 0}>
          {(data) => (
            <SentReceivedBarChart
              data={data.map((c) => ({ label: c.label, conversation_id: c.conversation_id, sent: c.sent, received: c.received }))}
              onBarClick={(id) => setContact(id === contact ? null : id)}
            />
          )}
        </Async>
      </Card>

      <Card title="Conversation details">
        <Async state={topContacts} isEmpty={(d) => d.length === 0}>
          {(data) => (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr style={{ color: "var(--text-muted)" }} className="text-xs uppercase tracking-wide">
                    <th className="pb-2 font-medium">Conversation</th>
                    <th className="pb-2 font-medium">Type</th>
                    <th className="tabular pb-2 text-right font-medium">Total</th>
                    <th className="tabular pb-2 text-right font-medium">Sent</th>
                    <th className="tabular pb-2 text-right font-medium">Received</th>
                    <th className="pb-2 text-right font-medium">Last message</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((c) => (
                    <tr
                      key={c.conversation_id}
                      onClick={() => setContact(c.conversation_id === contact ? null : c.conversation_id)}
                      className="cursor-pointer border-t transition-colors"
                      style={{
                        borderColor: "var(--border)",
                        background: contact === c.conversation_id ? "var(--accent-soft)" : "transparent",
                      }}
                    >
                      <td className="py-2 font-medium" style={{ color: "var(--text-primary)" }}>
                        {truncate(c.label, 36)}
                      </td>
                      <td className="py-2" style={{ color: "var(--text-secondary)" }}>
                        {c.is_group ? "Group" : "1:1"}
                      </td>
                      <td className="tabular py-2 text-right">{compactNumber(c.total)}</td>
                      <td className="tabular py-2 text-right" style={{ color: "var(--series-1)" }}>
                        {compactNumber(c.sent)}
                      </td>
                      <td className="tabular py-2 text-right" style={{ color: "var(--series-2)" }}>
                        {compactNumber(c.received)}
                      </td>
                      <td className="py-2 text-right" style={{ color: "var(--text-muted)" }}>
                        {formatDate(c.last_message, { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Async>
      </Card>
    </div>
  );
}
