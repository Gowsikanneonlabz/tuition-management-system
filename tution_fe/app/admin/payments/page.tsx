"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SimpleTable } from "@/components/ui/table";
import { paymentRows } from "@/lib/constants";

export default function AdminPaymentsPage() {
  const [query, setQuery] = useState("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const rows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return paymentRows
      .filter((row) => {
        if (!normalizedQuery) return true;
        return [row.invoice, row.student, row.amount, row.status].join(" ").toLowerCase().includes(normalizedQuery);
      })
      .sort((left, right) => {
        const comparison = left.student.localeCompare(right.student);
        return sortDirection === "asc" ? comparison : -comparison;
      });
  }, [query, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const paginatedRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="section-shell">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="panel-title">Payments</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Fee collection and invoice tracking</h1>
            <p className="text-sm leading-7 text-slate-600">Search, sort, and review invoices in a cleaner data workspace.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" icon={<ArrowUpDown className="h-4 w-4" />} onClick={() => setSortDirection((value) => (value === "asc" ? "desc" : "asc"))}>
              Sort {sortDirection === "asc" ? "A-Z" : "Z-A"}
            </Button>
            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <Input className="pl-9" placeholder="Search payments" value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <Badge variant="secondary">{rows.length} invoices</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="panel-title">Invoice table</p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Recent fee records</h2>
            </div>
            <Badge variant="secondary">Page {currentPage} of {totalPages}</Badge>
          </div>
          {paginatedRows.length ? (
            <SimpleTable headers={["Invoice", "Student", "Amount", "Status"]} rows={paginatedRows.map((row) => [row.invoice, row.student, row.amount, <Badge key={row.invoice} variant={row.status === "Paid" ? "success" : row.status === "Pending" ? "warning" : "destructive"}>{row.status}</Badge>])} />
          ) : null}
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