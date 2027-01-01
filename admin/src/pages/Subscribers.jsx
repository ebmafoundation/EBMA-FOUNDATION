import { useEffect, useState } from "react";
import { useSubscriberStore } from "../store/contentStore";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

function SubscriptionDate({ value }) {
  if (!value || Number.isNaN(Date.parse(value))) return "—";
  return <time dateTime={value}>{dateFormat.format(new Date(value))}</time>;
}

export default function Subscribers() {
  const { items, loaded, loading, loadError, load, refresh } = useSubscriberStore();
  const [query, setQuery] = useState("");
  useEffect(() => { load(); }, [load]);

  const search = query.trim().toLowerCase();
  const visible = search
    ? items.filter(({ fullName, email }) =>
        [fullName, email].some(value => value?.toLowerCase().includes(search)))
    : items;

  return (
    <section className="panel" aria-busy={loading}>
      <div className="flex items-center justify-between gap-2">
        <h1>Subscribers {loaded && <span className="text-teal-700">({items.length})</span>}</h1>
        <button className="secondary" onClick={refresh} disabled={loading}>Refresh</button>
      </div>
      <input type="search" className="mt-4 max-w-md" aria-label="Search subscribers by name or email"
        placeholder="Search by name or email" value={query} onChange={event => setQuery(event.target.value)} />

      {loadError ? (
        <p role="alert" className="error mt-4">{loadError}</p>
      ) : loading || !loaded ? (
        <p role="status" className="py-8 text-center">Loading subscribers…</p>
      ) : !visible.length ? (
        <p role="status" className="py-8 text-center text-slate-600">
          {items.length ? "No subscribers match your search." : "No subscribers yet."}
        </p>
      ) : (
        <div className="mt-5 overflow-hidden rounded-lg border border-line">
          <table className="w-full table-fixed text-left text-sm">
            <caption className="sr-only">Newsletter subscribers, newest first</caption>
            <thead className="bg-mint text-teal-900">
              <tr>
                <th scope="col" className="hidden w-14 px-4 py-3 md:table-cell">#</th>
                <th scope="col" className="px-3 py-3 sm:w-1/3 sm:px-4">
                  <span className="sm:hidden">Subscriber</span>
                  <span className="hidden sm:inline">Full name</span>
                </th>
                <th scope="col" className="hidden px-4 py-3 sm:table-cell">Email</th>
                <th scope="col" className="w-26 px-2 py-3 sm:w-36 sm:px-4">Subscribed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map(({ _id, fullName, email, createdAt }, index) => (
                <tr key={_id} className="hover:bg-mint/40">
                  <td className="hidden px-4 py-4 text-slate-600 md:table-cell">{index + 1}</td>
                  <th scope="row" className="px-3 py-4 font-semibold wrap-anywhere sm:px-4">
                    {fullName || "—"}
                    <span className="mt-1 block font-normal text-slate-600 sm:hidden">{email || "—"}</span>
                  </th>
                  <td className="hidden px-4 py-4 wrap-anywhere sm:table-cell">{email || "—"}</td>
                  <td className="px-2 py-4 text-slate-600 sm:px-4"><SubscriptionDate value={createdAt} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
