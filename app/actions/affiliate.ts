"use server"

import { ObjectId } from "mongodb"
import { cookies } from "next/headers"
import clientPromise from "@/lib/mongodb"
import { getCollections } from "@/lib/affiliate"
import { ADMIN_AUTH_COOKIE, verifyAdminAuthToken } from "@/lib/admin-auth"
import { getPartnerProfile } from "@/lib/affiliate-partner"

export async function adminProcessWithdrawal({
  requestId,
  approve,
  adminNote,
  txId,
  proofUrl,
}: {
  requestId: string
  approve: boolean
  adminNote?: string
  txId?: string
  proofUrl?: string
}) {
  const cookieStore = await cookies()
  if (!verifyAdminAuthToken(cookieStore.get(ADMIN_AUTH_COOKIE)?.value)) {
    return { success: false, error: "Unauthorized" }
  }
  if (!ObjectId.isValid(requestId)) {
    return { success: false, error: "Request withdraw tidak valid" }
  }

  const client = await clientPromise
  const session = client.startSession()
  try {
    const { affiliateProfiles, withdrawalRequests } = await getCollections()
    const partner = await getPartnerProfile()
    if (!partner) return { success: false, error: "Akun partner belum dikonfigurasi" }
    let alreadyProcessed = false
    await session.withTransaction(async () => {
      const request = await withdrawalRequests.findOne({ _id: new ObjectId(requestId) }, { session })
      if (!request || request.affiliateId !== partner.userId) {
        throw new Error("Permintaan penarikan partner tidak ditemukan")
      }
      if (request.status !== "pending") {
        alreadyProcessed = true
        return
      }

      const status = approve ? "approved" : "rejected"
      await withdrawalRequests.updateOne(
        { _id: request._id, status: "pending" },
        {
          $set: {
            status,
            adminNote: adminNote || undefined,
            txId: txId || undefined,
            proof: approve && proofUrl ? { url: proofUrl } : null,
            processedAt: new Date(),
          },
        },
        { session },
      )

      const walletUpdate = approve
        ? { $inc: { "wallet.pending": -request.amount } }
        : { $inc: { "wallet.pending": -request.amount, "wallet.balance": request.amount } }
      const walletResult = await affiliateProfiles.updateOne(
        { userId: partner.userId },
        { ...walletUpdate, $set: { updatedAt: new Date() } },
        { session },
      )
      if (walletResult.modifiedCount !== 1) throw new Error("Wallet partner tidak dapat diperbarui")
    })

    return { success: true, alreadyProcessed }
  } catch (error) {
    console.error("adminProcessWithdrawal error:", error)
    return { success: false, error: error instanceof Error ? error.message : "Gagal memproses penarikan" }
  } finally {
    await session.endSession()
  }
}
