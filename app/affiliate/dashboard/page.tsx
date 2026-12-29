import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import AffiliateNav from "@/components/affiliate/affiliate-nav"
import { formatRupiah } from "@/lib/utils"
import { appConfig } from "@/data/config"
import {
  AFFILIATE_PARTNER_COMMISSION_PERCENT,
  getPartnerProfile,
  getPartnerDashboardMetrics,
  isPartnerUser,
} from "@/lib/affiliate-partner"

export const dynamic = "force-dynamic"

export default async function AffiliateDashboardPage() {
  const cookieStore = await cookies()
  const affiliateUser = cookieStore.get("affiliate_user")?.value
  if (!await isPartnerUser(affiliateUser)) redirect("/affiliate/login")

  const [affiliate, metrics] = await Promise.all([
    getPartnerProfile(),
    getPartnerDashboardMetrics(),
  ])
  if (!affiliate) redirect("/affiliate/login")

  const moneyCards = [
    { label: "Saldo tersedia", amount: affiliate.wallet?.balance ?? 0, note: "Bisa diajukan untuk penarikan" },
    { label: "Saldo dalam proses", amount: affiliate.wallet?.pending ?? 0, note: "Menunggu proses admin" },
    { label: "Transaksi hari ini", amount: metrics.todaySales.amount, note: `${metrics.todaySales.count} transaksi berhasil` },
    { label: "Komisi hari ini", amount: metrics.today.amount, note: "Komisi 40% hari ini" },
    { label: "Transaksi bulan ini", amount: metrics.thisMonthSales.amount, note: `${metrics.thisMonthSales.count} transaksi berhasil` },
    { label: "Komisi bulan ini", amount: metrics.thisMonth.amount, note: "Komisi 40% bulan ini" },
  ]

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(20,184,166,0.1),_transparent_35%),linear-gradient(135deg,_#050505_0%,_#111827_100%)] px-4 py-6 text-slate-50 md:px-8 md:py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <AffiliateNav />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-teal-300">Affiliate Partner</p>
            <h1 className="mt-1 text-3xl font-semibold">Dashboard TokoPanel</h1>
            <p className="mt-2 text-slate-400">Komisi tetap {AFFILIATE_PARTNER_COMMISSION_PERCENT}% untuk setiap transaksi berhasil di website.</p>
          </div>
          <Button asChild className="bg-teal-600 hover:bg-teal-500">
            <Link href="/affiliate/withdraw">Ajukan penarikan</Link>
          </Button>
        </div>

        <Card className="border border-white/10 bg-zinc-950/75">
          <CardHeader>
            <CardTitle>Link utama website</CardTitle>
            <CardDescription>Partner menggunakan domain utama. Tidak ada kode referral atau tautan khusus.</CardDescription>
          </CardHeader>
          <CardContent>
            <a className="break-all font-medium text-teal-300 underline underline-offset-4" href={appConfig.LinkWebsite} target="_blank" rel="noreferrer">
              {appConfig.LinkWebsite}
            </a>
          </CardContent>
        </Card>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {moneyCards.map((card) => (
            <Card key={card.label} className="border border-white/10 bg-zinc-950/75">
              <CardHeader className="pb-2">
                <CardDescription>{card.label}</CardDescription>
                <CardTitle className="text-2xl text-emerald-300">{formatRupiah(card.amount)}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-400">{card.note}</CardContent>
            </Card>
          ))}
        </section>

        <Card className="border border-white/10 bg-zinc-950/75">
          <CardHeader>
            <CardTitle>Ringkasan komisi</CardTitle>
            <CardDescription>Seluruh transaksi selesai dihitung otomatis dengan tarif 40%.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-zinc-900 p-4">
              <p className="text-sm text-slate-400">Total komisi diperoleh</p>
              <p className="mt-2 text-xl font-semibold">{formatRupiah(affiliate.referralStats?.totalCommission ?? 0)}</p>
            </div>
            <div className="rounded-xl bg-zinc-900 p-4">
              <p className="text-sm text-slate-400">Jumlah transaksi</p>
              <p className="mt-2 text-xl font-semibold">{metrics.transactionCount}</p>
            </div>
            <div className="rounded-xl bg-zinc-900 p-4">
              <p className="text-sm text-slate-400">Akun partner</p>
              <p className="mt-2 break-all text-base font-semibold">{affiliate.email}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
