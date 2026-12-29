import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import AdminWithdrawQueue from "@/components/admin/withdraw-queue"
import AffiliatePartnerSetup from "@/components/admin/affiliate-partner-setup"
import AffiliatePartnerSettings from "@/components/admin/affiliate-partner-settings"
import { formatRupiah } from "@/lib/utils"
import { verifyAdminAuthToken, ADMIN_AUTH_COOKIE } from "@/lib/admin-auth"
import { getPartnerAdminReports } from "@/lib/affiliate-partner"

export const dynamic = "force-dynamic"

function PeriodTable({ title, rows, currentKey, limit = 12 }: { title: string; rows: any[]; currentKey: string; limit?: number }) {
  return (
    <Card className="border-white/10 bg-slate-950/70">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>Rekap seluruh transaksi pembayaran yang berstatus selesai.</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow><TableHead>Periode</TableHead><TableHead>Jumlah transaksi</TableHead><TableHead className="text-right">Nominal</TableHead></TableRow></TableHeader>
          <TableBody>
            {rows.slice(0, limit).map((row) => (
              <TableRow key={row._id} className={row._id === currentKey ? "bg-emerald-500/10" : ""}>
                <TableCell>{row._id}</TableCell>
                <TableCell>{row.count}</TableCell>
                <TableCell className="text-right font-medium">{formatRupiah(row.amount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {rows.length === 0 && <p className="py-6 text-center text-sm text-slate-400">Belum ada transaksi.</p>}
      </CardContent>
    </Card>
  )
}

export default async function AdminAffiliatesPage() {
  const cookieStore = await cookies()
  if (!verifyAdminAuthToken(cookieStore.get(ADMIN_AUTH_COOKIE)?.value)) redirect("/admin")
  const report = await getPartnerAdminReports()
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
  const currentMonth = today.slice(0, 7)
  const dailySales = report.dailySales.find((row) => row._id === today) ?? { count: 0, amount: 0 }
  const monthlySales = report.monthlySales.find((row) => row._id === currentMonth) ?? { count: 0, amount: 0 }
  const dailyCommission = report.dailyCommissions.find((row) => row._id === today) ?? { count: 0, amount: 0 }
  const monthlyCommission = report.monthlyCommissions.find((row) => row._id === currentMonth) ?? { count: 0, amount: 0 }

  return (
    <main className="space-y-8 p-6 md:p-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Kontrol Affiliate Partner</h1>
          <p className="mt-1 text-sm text-muted-foreground">Rekap transaksi website, komisi tetap 40%, dan penarikan satu akun partner TokoPanel.</p>
        </div>
        <Link href="/admin/vouchermts" className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-slate-300 hover:bg-slate-900">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Panel
        </Link>
      </header>

      {!report.partner ? (
        <AffiliatePartnerSetup />
      ) : (
        <Card className="border-white/10 bg-slate-950/70">
          <CardHeader>
            <CardTitle>Akun partner tunggal: TokoPanel</CardTitle>
            <CardDescription>{report.partner.email} • komisi otomatis 40% • total transaksi komisi {report.partner.totalTransactions}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-900 p-4"><p className="text-sm text-muted-foreground">Saldo tersedia</p><p className="mt-1 text-xl font-semibold">{formatRupiah(report.partner.wallet?.balance ?? 0)}</p></div>
            <div className="rounded-lg bg-slate-900 p-4"><p className="text-sm text-muted-foreground">Saldo dalam proses</p><p className="mt-1 text-xl font-semibold">{formatRupiah(report.partner.wallet?.pending ?? 0)}</p></div>
            <div className="rounded-lg bg-slate-900 p-4"><p className="text-sm text-muted-foreground">Total komisi</p><p className="mt-1 text-xl font-semibold text-emerald-300">{formatRupiah(report.partner.totalCommission)}</p></div>
          </CardContent>
        </Card>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Transaksi website hari ini", dailySales.count, formatRupiah(dailySales.amount)],
          ["Transaksi website bulan ini", monthlySales.count, formatRupiah(monthlySales.amount)],
          ["Komisi partner hari ini", dailyCommission.count, formatRupiah(dailyCommission.amount)],
          ["Komisi partner bulan ini", monthlyCommission.count, formatRupiah(monthlyCommission.amount)],
        ].map(([title, count, amount]) => (
          <Card key={String(title)} className="border-white/10 bg-slate-950/70">
            <CardHeader className="pb-2"><CardDescription>{title}</CardDescription><CardTitle>{amount}</CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground">{count} transaksi</CardContent>
          </Card>
        ))}
      </section>

      <AffiliatePartnerSettings />
      <AdminWithdrawQueue />

      <section className="grid gap-6 xl:grid-cols-2">
        <PeriodTable title="Rekap transaksi harian seluruh website" rows={report.dailySales} currentKey={today} limit={31} />
        <PeriodTable title="Rekap transaksi bulanan seluruh website" rows={report.monthlySales} currentKey={currentMonth} />
        <PeriodTable title="Rekap komisi harian partner" rows={report.dailyCommissions} currentKey={today} limit={31} />
        <PeriodTable title="Rekap komisi bulanan partner" rows={report.monthlyCommissions} currentKey={currentMonth} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card className="border-white/10 bg-slate-950/70">
          <CardHeader><CardTitle>Riwayat transaksi website</CardTitle><CardDescription>30 pembayaran selesai terbaru.</CardDescription></CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Tanggal</TableHead><TableHead>Transaksi</TableHead><TableHead>Paket</TableHead><TableHead className="text-right">Nominal</TableHead></TableRow></TableHeader>
              <TableBody>
                {report.recentSales.map((payment) => (
                  <TableRow key={payment.transactionId}>
                    <TableCell>{new Date(payment.completedAt || payment.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</TableCell>
                    <TableCell>{payment.transactionId}</TableCell>
                    <TableCell>{payment.planId}</TableCell>
                    <TableCell className="text-right">{formatRupiah(payment.amount ?? 0)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {report.recentSales.length === 0 && <p className="py-6 text-center text-sm text-slate-400">Belum ada transaksi.</p>}
          </CardContent>
        </Card>
        <Card className="border-white/10 bg-slate-950/70">
          <CardHeader><CardTitle>Riwayat komisi partner</CardTitle><CardDescription>Komisi yang sudah dikreditkan ke wallet partner.</CardDescription></CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Tanggal</TableHead><TableHead>Transaksi</TableHead><TableHead>Paket</TableHead><TableHead className="text-right">Komisi</TableHead></TableRow></TableHeader>
              <TableBody>
                {report.commissionHistory.map((transaction) => (
                  <TableRow key={transaction._id.toString()}>
                    <TableCell>{new Date(transaction.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</TableCell>
                    <TableCell>{transaction.transactionId}</TableCell>
                    <TableCell>{transaction.planId}</TableCell>
                    <TableCell className="text-right text-emerald-300">{formatRupiah(transaction.commission)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {report.commissionHistory.length === 0 && <p className="py-6 text-center text-sm text-slate-400">Belum ada komisi partner.</p>}
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
