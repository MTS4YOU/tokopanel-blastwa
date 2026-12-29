"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { formatRupiah } from "@/lib/utils"
import { AFFILIATE_WITHDRAW_METHODS } from "@/lib/affiliate-withdraw-methods"

export default function WithdrawForm({
  balance = 0,
  minWithdraw = 0,
}: {
  balance?: number
  minWithdraw?: number
}) {
  const [amount, setAmount] = useState(0)
  const [method, setMethod] = useState<string>("transfer_bank")
  const [accountNumber, setAccountNumber] = useState("")
  const [accountName, setAccountName] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || amount <= 0) {
      toast({ title: "Jumlah tidak valid", description: "Masukkan jumlah penarikan yang benar", variant: "destructive" })
      return
    }
    if (!method || !accountNumber.trim() || !accountName.trim()) {
      toast({ title: "Data rekening belum lengkap", description: "Lengkapi metode penarikan, nomor akun, dan nama pemilik.", variant: "destructive" })
      return
    }
    if (minWithdraw > 0 && amount < minWithdraw) {
      toast({ title: "Jumlah terlalu kecil", description: `Minimal penarikan adalah ${formatRupiah(minWithdraw)}`, variant: "destructive" })
      return
    }
    if (amount > balance) {
      toast({ title: "Saldo tidak mencukupi", description: `Saldo tersedia ${formatRupiah(balance)}`, variant: "destructive" })
      return
    }

    setLoading(true)

    try {
      const res = await fetch(`/api/affiliate/withdraw`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, method, accountNumber, accountName }),
      })
      const data = await res.json()
      if (data.success) {
        toast({ title: "Berhasil dikirim", description: "Pengajuan withdraw berhasil dibuat", variant: "default" })
        setAmount(0)
        router.refresh()
      } else {
        toast({ title: "Gagal mengajukan", description: data.error || "Silakan coba lagi", variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Gagal mengajukan", description: "Tidak dapat terhubung ke server", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="space-y-4 border border-white/10 bg-zinc-950/75 text-white">
      <CardHeader>
        <CardTitle>Ajukan Withdraw</CardTitle>
        <CardDescription>Masukkan tujuan penarikan yang akan digunakan untuk permintaan ini.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="space-y-4" onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="withdraw-amount">Jumlah (Rp)</Label>
              <Input
                id="withdraw-amount"
                type="number"
                min={minWithdraw || 0}
                max={balance}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                placeholder={String(minWithdraw || 50000)}
                className="border-white/10 bg-zinc-900 text-white placeholder:text-slate-500 focus-visible:ring-teal-500"
              />
              <div className="flex flex-wrap gap-x-4 text-xs text-slate-400">
                <span>Saldo: {formatRupiah(balance)}</span>
                <span>Minimal: {formatRupiah(minWithdraw)}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="withdraw-method">Metode penarikan</Label>
              <select
                id="withdraw-method"
                value={method}
                onChange={(event) => setMethod(event.target.value)}
                className="h-10 w-full rounded-md border border-white/10 bg-zinc-900 px-3 text-sm text-white"
              >
                {AFFILIATE_WITHDRAW_METHODS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="withdraw-account-number">Nomor rekening / akun</Label>
              <Input
                id="withdraw-account-number"
                value={accountNumber}
                onChange={(event) => setAccountNumber(event.target.value)}
                required
                className="border-white/10 bg-zinc-900 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="withdraw-account-name">Nama pemilik rekening</Label>
              <Input
                id="withdraw-account-name"
                value={accountName}
                onChange={(event) => setAccountName(event.target.value)}
                required
                className="border-white/10 bg-zinc-900 text-white"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">Pastikan jumlah minimal dan tidak melebihi saldo aktif Anda.</p>
            <Button type="submit" disabled={loading || balance <= 0} className="bg-teal-600 text-white hover:bg-teal-500">
              {loading ? "Mengirim..." : "Ajukan Withdraw"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
