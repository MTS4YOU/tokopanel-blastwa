"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { formatRupiah } from "@/lib/utils"

export default function AffiliatePartnerSettings() {
  const [minWithdraw, setMinWithdraw] = useState("50000")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetch("/api/admin/affiliate/settings")
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || "Gagal memuat pengaturan")
        setMinWithdraw(String(result.minWithdraw))
      })
      .catch((error) => toast({
        title: "Gagal memuat pengaturan",
        description: error instanceof Error ? error.message : "Terjadi kesalahan",
        variant: "destructive",
      }))
      .finally(() => setLoading(false))
  }, [toast])

  async function save() {
    const amount = Number(minWithdraw)
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      toast({ title: "Nominal tidak valid", description: "Minimal penarikan harus berupa angka di atas nol.", variant: "destructive" })
      return
    }

    setSaving(true)
    try {
      const response = await fetch("/api/admin/affiliate/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minWithdraw: amount }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Gagal menyimpan pengaturan")
      setMinWithdraw(String(result.minWithdraw))
      toast({ title: "Pengaturan disimpan", description: `Minimal penarikan: ${formatRupiah(result.minWithdraw)}` })
    } catch (error) {
      toast({
        title: "Gagal menyimpan pengaturan",
        description: error instanceof Error ? error.message : "Terjadi kesalahan",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pengaturan penarikan partner</CardTitle>
        <CardDescription>Komisi partner tetap 40% dari nominal transaksi sebelum biaya pembayaran.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Label htmlFor="partner-min-withdraw">Minimal penarikan (Rp)</Label>
          <Input
            id="partner-min-withdraw"
            type="number"
            min={1}
            step={1000}
            value={minWithdraw}
            onChange={(event) => setMinWithdraw(event.target.value)}
            disabled={loading}
            className="w-56"
          />
        </div>
        <Button type="button" onClick={save} disabled={loading || saving}>
          {saving ? "Menyimpan..." : "Simpan pengaturan"}
        </Button>
      </CardContent>
    </Card>
  )
}
