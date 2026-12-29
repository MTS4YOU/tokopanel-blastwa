import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import AffiliateNav from "@/components/affiliate/affiliate-nav"
import { formatRupiah } from "@/lib/utils"
import { appConfig } from "@/data/config"
import clientPromise from "@/lib/mongodb"
import { getCollections } from "@/lib/affiliate"
import { getPartnerProfile, isPartnerUser } from "@/lib/affiliate-partner"
import { getAffiliateWithdrawMethodLabel } from "@/lib/affiliate-withdraw-methods"

export const dynamic = "force-dynamic"

export default async function AffiliateTransactionsPage() {
  const cookieStore = await cookies()
  const affiliateUser = cookieStore.get("affiliate_user")?.value
  if (!await isPartnerUser(affiliateUser)) redirect("/affiliate/login")

  const client = await clientPromise
  const db = client.db(appConfig.mongodb.dbName)
  const { withdrawalRequests } = await getCollections()
  const [affiliate, commissions, withdrawals] = await Promise.all([
    getPartnerProfile(),
    db.collection("affiliate_partner_transactions").find({ partnerId: affiliateUser }).sort({ createdAt: -1 }).toArray(),
    withdrawalRequests.find({ affiliateId: affiliateUser }).sort({ createdAt: -1 }).toArray(),
  ])
  if (!affiliate) redirect("/affiliate/login")

  const rows = [
    ...commissions.map((transaction) => ({
      id: transaction._id.toString(),
      date: transaction.createdAt,
      category: "Komisi",
      detail: `${transaction.planId} • transaksi ${transaction.transactionId}`,
      amount: transaction.commission,
      status: "Selesai",
    })),
    ...withdrawals.map((withdrawal) => ({
      id: withdrawal._id.toString(),
      date: withdrawal.createdAt,
      category: "Penarikan",
      detail: `${getAffiliateWithdrawMethodLabel(withdrawal.method)} • ${withdrawal.accountNumber} • ${withdrawal.accountName}`,
      amount: -withdrawal.amount,
      status: withdrawal.status === "pending" ? "Menunggu" : withdrawal.status === "approved" ? "Disetujui" : "Ditolak",
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-6 text-slate-50 md:px-8 md:py-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <AffiliateNav />
        <div>
          <h1 className="text-3xl font-semibold">Riwayat transaksi partner</h1>
          <p className="mt-2 text-slate-400">Riwayat komisi 40% dari transaksi website dan seluruh pengajuan penarikan.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-white/10 bg-zinc-950/75">
            <CardHeader><CardDescription>Total komisi</CardDescription><CardTitle className="text-emerald-300">{formatRupiah(affiliate.referralStats?.totalCommission ?? 0)}</CardTitle></CardHeader>
          </Card>
          <Card className="border-white/10 bg-zinc-950/75">
            <CardHeader><CardDescription>Total transaksi berhasil</CardDescription><CardTitle>{commissions.length}</CardTitle></CardHeader>
          </Card>
          <Card className="border-white/10 bg-zinc-950/75">
            <CardHeader><CardDescription>Jumlah riwayat</CardDescription><CardTitle>{rows.length}</CardTitle></CardHeader>
          </Card>
        </div>
        <Card className="border-white/10 bg-zinc-950/75">
          <CardHeader>
            <CardTitle>Semua riwayat</CardTitle>
            <CardDescription>Komisi dicatat otomatis setelah pembayaran website berhasil.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Detail</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Nominal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{new Date(row.date).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</TableCell>
                    <TableCell>{row.category}</TableCell>
                    <TableCell className="min-w-64">{row.detail}</TableCell>
                    <TableCell>{row.status}</TableCell>
                    <TableCell className={`text-right font-semibold ${row.amount < 0 ? "text-amber-300" : "text-emerald-300"}`}>
                      {row.amount < 0 ? "-" : "+"}{formatRupiah(Math.abs(row.amount))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {rows.length === 0 && <p className="py-8 text-center text-slate-400">Belum ada transaksi.</p>}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
