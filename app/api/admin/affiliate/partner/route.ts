import { NextResponse } from "next/server"
import { isAdminRequestAuthorized } from "@/lib/admin-auth"
import { setupPartnerAccount } from "@/lib/affiliate-partner"

export async function POST(req: Request) {
  if (!isAdminRequestAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const account = await setupPartnerAccount({
      email: String(body.email || ""),
      phoneNumber: String(body.phoneNumber || ""),
    })
    return NextResponse.json({ success: true, account })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal membuat akun partner" },
      { status: 400 },
    )
  }
}
