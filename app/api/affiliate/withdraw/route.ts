import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createPartnerWithdrawal, isPartnerUser } from "@/lib/affiliate-partner"

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies()
    const affiliateId = cookieStore.get("affiliate_user")?.value
    if (typeof affiliateId !== "string" || !await isPartnerUser(affiliateId)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { amount, method, accountNumber, accountName } = body
    const res = await createPartnerWithdrawal({
      affiliateId,
      amount,
      method,
      accountNumber,
      accountName,
    })
    if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 })
    return NextResponse.json({ success: true, requestId: res.requestId })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}
