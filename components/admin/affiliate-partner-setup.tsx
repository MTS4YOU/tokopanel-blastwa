"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

export default function AffiliatePartnerSetup() {
  const [email, setEmail] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    try {
      const response = await fetch("/api/admin/affiliate/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phoneNumber }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Gagal membuat akun partner")
      toast({ title: "Akun partner dibuat", description: "Akun TokoPanel kini menjadi satu-satunya akun affiliate partner." })
      router.refresh()
    } catch (error) {
      toast({
        title: "Gagal menyiapkan akun partner",
        description: error instanceof Error ? error.message : "Terjadi kesalahan",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Siapkan akun partner TokoPanel</CardTitle>
        <CardDescription>
          Buat satu akun partner aktif. Login dashboard menggunakan email dan nomor telepon ini.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="partner-email">Email partner</Label>
            <Input id="partner-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="partner-phone">Nomor telepon</Label>
            <Input id="partner-phone" type="tel" required value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} />
          </div>
          <Button type="submit" className="self-end" disabled={loading}>
            {loading ? "Menyimpan..." : "Buat akun partner"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
