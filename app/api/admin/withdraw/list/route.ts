import { NextResponse } from "next/server"
import { getCollections } from "@/lib/affiliate"
import { isAdminRequestAuthorized } from "@/lib/admin-auth"
import { getPartnerUserId } from "@/lib/affiliate-partner"

export async function GET(req: Request) {
  try {
    if (!isAdminRequestAuthorized(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { withdrawalRequests } = await getCollections()
    const partnerId = await getPartnerUserId()
    if (!partnerId) return NextResponse.json({ data: [] })
    const pendings = await withdrawalRequests.find({ affiliateId: partnerId, status: "pending" }).sort({ createdAt: -1 }).toArray()
    const normalized = pendings.map((request) => ({
      ...request,
      _id: request._id.toString(),
      requestId: request._id.toString(),
    }))
    return NextResponse.json({ data: normalized })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}
