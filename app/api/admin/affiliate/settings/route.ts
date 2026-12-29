import { NextResponse } from "next/server"
import { isAdminRequestAuthorized } from "@/lib/admin-auth"
import { getAffiliateMinWithdraw, setAffiliateMinWithdraw } from "@/lib/affiliate"
import { AFFILIATE_PARTNER_COMMISSION_PERCENT } from "@/lib/affiliate-partner"

export async function GET(req: Request) {
  try {
    if (!isAdminRequestAuthorized(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const minWithdraw = await getAffiliateMinWithdraw()
    return NextResponse.json({ success: true, percent: AFFILIATE_PARTNER_COMMISSION_PERCENT, minWithdraw })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    if (!isAdminRequestAuthorized(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const minWithdraw = Number(body.minWithdraw)
    if (!Number.isSafeInteger(minWithdraw) || minWithdraw <= 0) {
      return NextResponse.json({ error: "Minimal penarikan harus berupa angka di atas nol" }, { status: 400 })
    }
    const savedMinWithdraw = await setAffiliateMinWithdraw(minWithdraw)
    return NextResponse.json({ success: true, percent: AFFILIATE_PARTNER_COMMISSION_PERCENT, minWithdraw: savedMinWithdraw })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}
