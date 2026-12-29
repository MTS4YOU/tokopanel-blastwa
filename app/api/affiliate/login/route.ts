import { NextResponse } from "next/server"
import { getPartnerProfile } from "@/lib/affiliate-partner"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { email, phoneNumber } = body
    if (!email || !phoneNumber) return NextResponse.json({ error: 'missing fields' }, { status: 400 })

    const profile = await getPartnerProfile()
    if (!profile || profile.email !== String(email).toLowerCase().trim() || profile.phoneNumber !== String(phoneNumber).trim()) {
      return NextResponse.json({ error: "Akun partner TokoPanel tidak ditemukan atau data login salah" }, { status: 401 })
    }
    if (profile.status !== "active") {
      return NextResponse.json({ error: "Akun partner TokoPanel sedang tidak aktif." }, { status: 403 })
    }

    const res = NextResponse.json({ success: true })
    res.cookies.set("affiliate_user", profile.userId, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    })
    return res
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}
