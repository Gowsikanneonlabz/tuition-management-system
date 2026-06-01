"use client";

import { useEffect, useState } from "react";
import { Search, ChevronLeft, ChevronRight, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SimpleTable } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/axios";

type PaymentRecord = { _id: string; invoiceNo?: string; description?: string; amount?: string | number; status?: string };

export default function StudentPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [query, setQuery] = useState("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const rows = payments
    .filter((payment) => {
      const normalizedQuery = query.trim().toLowerCase();
      if (!normalizedQuery) return true;
      return [payment.invoiceNo, payment.description, payment.amount, payment.status].join(" ").toLowerCase().includes(normalizedQuery);
    })
    .sort((left, right) => {
      const comparison = String(left.description || left.invoiceNo || left._id || "").localeCompare(String(right.description || right.invoiceNo || right._id || ""));
      return sortDirection === "asc" ? comparison : -comparison;
    });

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const paginatedRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data } = await api.get<{ data: PaymentRecord[] }>("/payments");
        if (active) {
          setPayments(data.data);
        }
      } catch {
        if (active) {
          setPayments([]);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="section-shell">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="panel-title">Payment history</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Invoice timeline</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" icon={<ArrowUpDown className="h-4 w-4" />} onClick={() => setSortDirection((value) => (value === "asc" ? "desc" : "asc"))}>
              Sort {sortDirection === "asc" ? "A-Z" : "Z-A"}
            </Button>
            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <Input className="pl-9" placeholder="Search invoices" value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <Badge variant="secondary">{rows.length} records</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="panel-title">Table</p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Recent invoices</h2>
            </div>
            <Badge variant="secondary">Page {currentPage} of {totalPages}</Badge>
          </div>
          {paginatedRows.length ? (
            <SimpleTable headers={["Invoice", "Description", "Amount", "Status"]} rows={paginatedRows.map((payment) => [payment.invoiceNo || payment._id, payment.description || "Payment", String(payment.amount ?? "0"), <Badge key={payment._id} variant={payment.status === "PAID" ? "success" : payment.status === "OVERDUE" ? "destructive" : "warning"}>{payment.status || "Pending"}</Badge>])} />
          ) : (
            <EmptyState title="No payment records" description="The backend has not returned any payment documents yet." />
          )}
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500">Showing {paginatedRows.length} of {rows.length} invoices</p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" icon={<ChevronLeft className="h-4 w-4" />} onClick={() => setCurrentPage((value) => Math.max(1, value - 1))} disabled={currentPage === 1}>Prev</Button>
              <Button variant="outline" size="sm" icon={<ChevronRight className="h-4 w-4" />} onClick={() => setCurrentPage((value) => Math.min(totalPages, value + 1))} disabled={currentPage === totalPages}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}