import { useEffect, useState } from "react";
import { useDonorStore } from "../store/contentStore";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

function DonorTable({ records }) {
  const [revealedId, setRevealedId] = useState(null);

  return (
    <div className="mt-5 overflow-hidden rounded-lg border border-line">
      <table className="block w-full text-left text-sm md:table md:table-fixed">
        <caption className="sr-only">Donor details by payment</caption>
        <thead className="hidden bg-mint text-teal-900 md:table-header-group">
          <tr>
            <th scope="col" className="w-[32%] px-4 py-3">Donor</th>
            <th scope="col" className="w-[20%] px-4 py-3">PAN</th>
            <th scope="col" className="w-[20%] px-4 py-3 text-right">Amount</th>
            <th scope="col" className="px-4 py-3">Payment status and ID</th>
          </tr>
        </thead>
        <tbody className="block divide-y divide-line md:table-row-group">
          {records.map(({ _id, fullName, email, phoneNo, panNumber, amount, paymentStatus, razorpayPaymentId }) => (
            <tr key={_id} className="grid grid-cols-2 gap-4 p-4 wrap-anywhere hover:bg-mint/40 md:table-row">
              <th scope="row" className="col-span-2 font-semibold md:p-4">
                {fullName || "—"}
                <span className="mt-1 block font-normal text-slate-600">{email || "—"}</span>
                <span className="block font-normal text-slate-600">{phoneNo || "—"}</span>
              </th>
              <td className="md:p-4">
                <span className="mb-1 block text-xs text-slate-600 md:hidden">PAN</span>
                {panNumber ? (
                  <>
                    <span className="font-mono">{revealedId === _id ? panNumber : "••••••" + panNumber.slice(-4)}</span>
                    <button type="button" className="mt-1 block text-xs font-semibold text-teal-800 underline underline-offset-2"
                      aria-label={`${revealedId === _id ? "Hide" : "Show"} PAN for ${fullName}`}
                      onClick={() => setRevealedId(revealedId === _id ? null : _id)}>
                      {revealedId === _id ? "Hide" : "Show"}
                    </button>
                  </>
                ) : "—"}
              </td>
              <td className="text-right font-semibold tabular-nums md:p-4">
                <span className="mb-1 block text-xs font-normal text-slate-600 md:hidden">Amount</span>
                {Number.isFinite(amount) ? rupees.format(amount) : "—"}
              </td>
              <td className="col-span-2 md:p-4">
                <span className={`inline-block rounded-full px-2 py-1 text-xs font-semibold capitalize ${
                  paymentStatus === "Successful" ? "bg-mint text-teal-800" : "bg-slate-100 text-slate-700"
                }`}>{paymentStatus || "Unknown"}</span>
                <span className="mt-1 block text-xs text-slate-600">
                  <span className="md:hidden">Payment ID </span>{razorpayPaymentId || "—"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Doner() {
  const { items, loaded, loading, loadError, load, refresh } = useDonorStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => { load(); }, [load]);

  const search = query.trim().toLowerCase();
  const statuses = [...new Set(items.map(item => item.paymentStatus).filter(Boolean))];
  const activeStatus = statuses.includes(status) ? status : "";
  const visible = items.filter(item => {
    if (activeStatus && item.paymentStatus !== activeStatus) return false;
    return !search || [item.fullName, item.email, item.phoneNo, item.razorpayPaymentId]
      .some(value => value?.toLowerCase().includes(search));
  });

  return (
    <section className="panel" aria-busy={loading}>
      <div className="flex items-center justify-between gap-2">
        <h1>Donors</h1>
        <button className="secondary" onClick={refresh} disabled={loading}>Refresh</button>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input type="search" className="sm:max-w-md" aria-label="Search donors by name, email, phone or payment ID"
          placeholder="Name, email, phone or payment ID" value={query} onChange={event => setQuery(event.target.value)} />
        <select className="sm:w-52" value={activeStatus} aria-label="Payment status" onChange={event => setStatus(event.target.value)}>
          <option value="">All payment statuses</option>
          {statuses.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>
      {loadError ? (
        <p role="alert" className="error mt-4">{loadError}</p>
      ) : loading || !loaded ? (
        <p role="status" className="py-8 text-center">Loading donors…</p>
      ) : !visible.length ? (
        <p role="status" className="py-8 text-center text-slate-600">
          {items.length ? "No records match your filters." : "No donor records yet."}
        </p>
      ) : (
        <>
          <p role="status" className="mt-4 text-sm text-slate-600">Showing {visible.length} of {items.length} payment records</p>
          <DonorTable records={visible} />
        </>
      )}
    </section>
  );
}
