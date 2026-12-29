import { ObjectId } from "mongodb"
import { randomBytes } from "crypto"
import clientPromise from "@/lib/mongodb"
import { appConfig } from "@/data/config"
import { getCollections, getAffiliateMinWithdraw } from "@/lib/affiliate"

export const AFFILIATE_PARTNER_COMMISSION_PERCENT = 40
const PARTNER_TRANSACTIONS_COLLECTION = "affiliate_partner_transactions"
const PARTNER_MARKER = "tokopanel"

type PartnerTransaction = {
  _id?: ObjectId
  partnerId: string
  transactionId: string
  buyerId: string
  planId: string
  amount: number
  commission: number
  createdAt: Date
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export async function getPartnerProfile() {
  const { affiliateProfiles } = await getCollections()
  return affiliateProfiles.findOne({ partnerType: PARTNER_MARKER })
}

export async function getPartnerUserId() {
  return (await getPartnerProfile())?.userId ?? null
}

export async function setupPartnerAccount(input: { email: string; phoneNumber: string }) {
  const email = normalizeEmail(input.email || "")
  const phoneNumber = input.phoneNumber?.trim()
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Email partner tidak valid")
  }
  if (!phoneNumber || phoneNumber.length < 8 || phoneNumber.length > 20) {
    throw new Error("Nomor telepon partner tidak valid")
  }

  const { affiliateProfiles } = await getCollections()
  await affiliateProfiles.createIndex(
    { partnerType: 1 },
    { unique: true, partialFilterExpression: { partnerType: PARTNER_MARKER } },
  )
  const existingPartner = await affiliateProfiles.findOne({ partnerType: PARTNER_MARKER })
  if (existingPartner) {
    throw new Error("Akun partner TokoPanel sudah dibuat")
  }

  const existingEmail = await affiliateProfiles.findOne({ email })
  if (existingEmail) {
    throw new Error("Email sudah digunakan oleh akun affiliate lain")
  }

  const now = new Date()
  const userId = `partner_${randomBytes(24).toString("hex")}`
  await affiliateProfiles.insertOne({
    userId,
    partnerType: PARTNER_MARKER,
    storeName: "TokoPanel",
    ownerName: "Partner TokoPanel",
    email,
    phoneNumber,
    status: "active",
    wallet: { balance: 0, pending: 0 },
    referralStats: { successfulTransactions: 0, totalCommission: 0 },
    createdAt: now,
    updatedAt: now,
  })

  return { userId, email }
}

export async function isPartnerUser(userId: string | undefined) {
  if (!userId) return false
  const partner = await getPartnerProfile()
  return partner?.userId === userId && partner.status === "active"
}

export async function recordPartnerCommission(transactionId: string) {
  const client = await clientPromise
  const db = client.db(appConfig.mongodb.dbName)
  const payment = await db.collection("payments").findOne({ transactionId, status: "completed" })
  if (!payment || !Number.isFinite(payment.amount) || payment.amount <= 0) {
    return { success: false, error: "Transaksi selesai tidak ditemukan atau nominalnya tidak valid" }
  }

  const partner = await getPartnerProfile()
  if (!partner || partner.status !== "active") {
    return { success: false, error: "Akun partner TokoPanel belum dikonfigurasi" }
  }

  const transactions = db.collection<PartnerTransaction>(PARTNER_TRANSACTIONS_COLLECTION)
  await transactions.createIndex({ transactionId: 1 }, { unique: true })
  if (await transactions.findOne({ transactionId }, { projection: { _id: 1 } })) {
    return { success: true, commission: 0, alreadyRecorded: true }
  }
  const commission = Math.round(payment.amount * AFFILIATE_PARTNER_COMMISSION_PERCENT / 100)
  const session = client.startSession()

  try {
    await session.withTransaction(async () => {
      await transactions.insertOne(
        {
          partnerId: partner.userId,
          transactionId,
          buyerId: payment.username || payment.email || "customer",
          planId: payment.planId || "unknown",
          amount: payment.amount,
          commission,
          createdAt: new Date(payment.completedAt || payment.createdAt || Date.now()),
        },
        { session },
      )

      const update = await db.collection("affiliate_profiles").updateOne(
        { userId: partner.userId, status: "active" },
        {
          $inc: {
            "wallet.balance": commission,
            "referralStats.conversions": 1,
            "referralStats.successfulTransactions": 1,
            "referralStats.totalCommission": commission,
          },
          $set: { updatedAt: new Date() },
        },
        { session },
      )
      if (update.modifiedCount !== 1) {
        throw new Error("Akun partner TokoPanel tidak aktif")
      }
    })

    return { success: true, commission }
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return { success: true, commission: 0, alreadyRecorded: true }
    }
    throw error
  } finally {
    await session.endSession()
  }
}

async function aggregateByPeriod(collectionName: string, dateField: string, amountField: string, match: Record<string, unknown>, format: string) {
  const client = await clientPromise
  const db = client.db(appConfig.mongodb.dbName)
  return db.collection(collectionName).aggregate([
    { $match: match },
    {
      $addFields: {
        _reportDate: {
          $convert: {
            input: { $ifNull: [`$${dateField}`, "$createdAt"] },
            to: "date",
            onError: null,
            onNull: null,
          },
        },
      },
    },
    { $match: { _reportDate: { $ne: null } } },
    {
      $group: {
        _id: { $dateToString: { format, date: "$_reportDate", timezone: "Asia/Jakarta" } },
        count: { $sum: 1 },
        amount: { $sum: { $ifNull: [`$${amountField}`, 0] } },
      },
    },
    { $sort: { _id: -1 } },
  ]).toArray()
}

export async function getPartnerAdminReports() {
  const client = await clientPromise
  const db = client.db(appConfig.mongodb.dbName)
  const partner = await getPartnerProfile()
  const partnerTransactions = db.collection<PartnerTransaction>(PARTNER_TRANSACTIONS_COLLECTION)

  const [dailySales, monthlySales, dailyCommissions, monthlyCommissions, recentSales, commissionHistory, minWithdraw] =
    await Promise.all([
      aggregateByPeriod("payments", "completedAt", "amount", { status: "completed" }, "%Y-%m-%d"),
      aggregateByPeriod("payments", "completedAt", "amount", { status: "completed" }, "%Y-%m"),
      aggregateByPeriod(PARTNER_TRANSACTIONS_COLLECTION, "createdAt", "commission", { partnerId: partner?.userId ?? "__unconfigured__" }, "%Y-%m-%d"),
      aggregateByPeriod(PARTNER_TRANSACTIONS_COLLECTION, "createdAt", "commission", { partnerId: partner?.userId ?? "__unconfigured__" }, "%Y-%m"),
      db.collection("payments").find({ status: "completed" }).sort({ completedAt: -1, createdAt: -1 }).limit(30).toArray(),
      partnerTransactions.find({ partnerId: partner?.userId ?? "__unconfigured__" }).sort({ createdAt: -1 }).toArray(),
      getAffiliateMinWithdraw(),
    ])

  return {
    partner: partner ? {
      email: partner.email,
      wallet: partner.wallet,
      totalCommission: partner.referralStats?.totalCommission ?? 0,
      totalTransactions: partner.referralStats?.successfulTransactions ?? 0,
    } : null,
    dailySales,
    monthlySales,
    dailyCommissions,
    monthlyCommissions,
    recentSales,
    commissionHistory,
    minWithdraw,
  }
}

export async function getPartnerDashboardMetrics() {
  const client = await clientPromise
  const db = client.db(appConfig.mongodb.dbName)
  const partner = await getPartnerProfile()
  if (!partner) {
    return {
      today: { count: 0, amount: 0 },
      thisMonth: { count: 0, amount: 0 },
      todaySales: { count: 0, amount: 0 },
      thisMonthSales: { count: 0, amount: 0 },
      transactionCount: 0,
    }
  }
  const transactions = db.collection<PartnerTransaction>(PARTNER_TRANSACTIONS_COLLECTION)
  const transactionFilter = { partnerId: partner.userId }
  const now = new Date()
  const period = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
  const month = period.slice(0, 7)
  const [daily, monthly, dailySales, monthlySales, transactionCount] = await Promise.all([
    aggregateByPeriod(PARTNER_TRANSACTIONS_COLLECTION, "createdAt", "commission", transactionFilter, "%Y-%m-%d"),
    aggregateByPeriod(PARTNER_TRANSACTIONS_COLLECTION, "createdAt", "commission", transactionFilter, "%Y-%m"),
    aggregateByPeriod(PARTNER_TRANSACTIONS_COLLECTION, "createdAt", "amount", transactionFilter, "%Y-%m-%d"),
    aggregateByPeriod(PARTNER_TRANSACTIONS_COLLECTION, "createdAt", "amount", transactionFilter, "%Y-%m"),
    transactions.countDocuments(transactionFilter),
  ])

  return {
    today: daily.find((row) => row._id === period) ?? { count: 0, amount: 0 },
    thisMonth: monthly.find((row) => row._id === month) ?? { count: 0, amount: 0 },
    todaySales: dailySales.find((row) => row._id === period) ?? { count: 0, amount: 0 },
    thisMonthSales: monthlySales.find((row) => row._id === month) ?? { count: 0, amount: 0 },
    transactionCount,
  }
}

export async function createPartnerWithdrawal(input: {
  affiliateId: string
  amount: number
  method: string
  accountNumber: string
  accountName: string
}) {
  const amount = Number(input.amount)
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return { success: false, error: "Jumlah penarikan tidak valid" }
  }
  const minWithdraw = await getAffiliateMinWithdraw()
  if (amount < minWithdraw) {
    return { success: false, error: `Minimal penarikan adalah ${minWithdraw}` }
  }
  if (!input.method?.trim() || !input.accountNumber?.trim() || !input.accountName?.trim()) {
    return { success: false, error: "Metode dan data rekening wajib diisi" }
  }

  const client = await clientPromise
  const partner = await getPartnerProfile()
  if (!partner || partner.userId !== input.affiliateId || partner.status !== "active") {
    return { success: false, error: "Akun partner tidak valid" }
  }
  const session = client.startSession()
  try {
    const { affiliateProfiles, withdrawalRequests } = await getCollections()
    let requestId: ObjectId | null = null
    await session.withTransaction(async () => {
      const update = await affiliateProfiles.updateOne(
        {
          userId: partner.userId,
          status: "active",
          "wallet.balance": { $gte: amount },
        },
        {
          $inc: { "wallet.balance": -amount, "wallet.pending": amount },
          $set: { updatedAt: new Date() },
        },
        { session },
      )
      if (update.modifiedCount !== 1) {
        throw new Error("Saldo tidak mencukupi atau akun partner tidak aktif")
      }

      const inserted = await withdrawalRequests.insertOne({
        affiliateId: input.affiliateId,
        amount,
        method: input.method.trim(),
        accountNumber: input.accountNumber.trim(),
        accountName: input.accountName.trim(),
        status: "pending",
        createdAt: new Date(),
      }, { session })
      requestId = inserted.insertedId
    })
    return { success: true, requestId }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Gagal membuat permintaan penarikan" }
  } finally {
    await session.endSession()
  }
}
