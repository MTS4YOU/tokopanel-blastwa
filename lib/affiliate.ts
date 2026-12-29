import clientPromise from "./mongodb"
import { appConfig } from "@/data/config"

export interface AffiliateProfile {
  userId: string
  storeName: string
  email: string
  phoneNumber: string
  partnerType?: "tokopanel"
  ownerName?: string
  status: "active" | "suspended"
  wallet: {
    balance: number
    pending: number
  }
  referralStats?: {
    successfulTransactions?: number
    totalCommission?: number
  }
  createdAt: Date
  updatedAt?: Date
}

export interface WithdrawalRequest {
  _id?: any
  affiliateId: string
  amount: number
  method: string
  accountNumber: string
  accountName: string
  status: "pending" | "approved" | "rejected"
  adminNote?: string
  txId?: string
  proof?: { url: string; fileName?: string } | null
  createdAt: Date
  processedAt?: Date
}

interface AppSetting {
  key: string
  value: number
  updatedAt: Date
}

const SETTING_KEY_MIN_WITHDRAW = "affiliate_partner_min_withdraw"
const DEFAULT_MIN_WITHDRAW = Math.max(1, Number(process.env.RESELLER_MIN_WITHDRAW) || 50000)

export async function getCollections() {
  const client = await clientPromise
  const db = client.db(appConfig.mongodb.dbName)
  return {
    affiliateProfiles: db.collection<AffiliateProfile>("affiliate_profiles"),
    withdrawalRequests: db.collection<WithdrawalRequest>("withdrawal_requests"),
    appSettings: db.collection<AppSetting>("app_settings"),
  }
}

export async function getAffiliateMinWithdraw() {
  try {
    const { appSettings } = await getCollections()
    const setting = await appSettings.findOne({ key: SETTING_KEY_MIN_WITHDRAW })
    if (setting && Number.isSafeInteger(setting.value) && setting.value > 0) return setting.value
  } catch (error) {
    console.error("getAffiliateMinWithdraw error:", error)
  }
  return DEFAULT_MIN_WITHDRAW
}

export async function setAffiliateMinWithdraw(amount: number) {
  const normalizedAmount = Math.round(Number(amount))
  if (!Number.isSafeInteger(normalizedAmount) || normalizedAmount <= 0) {
    throw new Error("Minimal penarikan tidak valid")
  }
  const { appSettings } = await getCollections()
  await appSettings.updateOne(
    { key: SETTING_KEY_MIN_WITHDRAW },
    { $set: { key: SETTING_KEY_MIN_WITHDRAW, value: normalizedAmount, updatedAt: new Date() } },
    { upsert: true },
  )
  return normalizedAmount
}
