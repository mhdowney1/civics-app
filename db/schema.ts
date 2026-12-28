import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core'

export const STATUS_VALUES = ['unseen', 'confident', 'needs_practice'] as const
export type Status = (typeof STATUS_VALUES)[number]

export const progress = pgTable(
  'progress',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    questionId: integer('question_id').notNull(),
    status: text('status').notNull().default('unseen'),
    timesCorrect: integer('times_correct').notNull().default(0),
    timesIncorrect: integer('times_incorrect').notNull().default(0),
    lastReviewed: timestamp('last_reviewed'),
  },
  (table) => ({
    userQuestionUnique: uniqueIndex('progress_user_question_idx').on(
      table.userId,
      table.questionId,
    ),
  }),
)

export type ProgressRow = typeof progress.$inferSelect
export type ProgressInsert = typeof progress.$inferInsert

export const payments = pgTable(
  'payments',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    stripePaymentIntentId: text('stripe_payment_intent_id'),
    stripeCustomerId: text('stripe_customer_id'),
    amountCents: integer('amount_cents'),
    status: text('status').notNull().default('pending'), // pending | paid | refunded
    freeTestUsedAt: timestamp('free_test_used_at'),
    paidAt: timestamp('paid_at'),
    bonusTests: integer('bonus_tests').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (table) => ({
    userUnique: uniqueIndex('payments_user_idx').on(table.userId),
  }),
)

export type PaymentRow = typeof payments.$inferSelect

export const usersMeta = pgTable(
  'users_meta',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    email: text('email').notNull(),
    firstName: text('first_name'),
    referralCode: text('referral_code').notNull(),
    interviewDate: text('interview_date'), // YYYY-MM-DD, user-supplied
    zip: text('zip'),
    dailyGoal: integer('daily_goal').default(10),
    fontSize: text('font_size'),
    // 65 or older with a green card for 20+ years: studies the 20 starred
    // questions, and the mock test asks 10 with 6 to pass.
    rule6520: boolean('rule_6520').notNull().default(false),
    onboardedAt: timestamp('onboarded_at'),
    // Set when the user unsubscribes from reminder emails. Account and payment
    // emails are still sent.
    remindersStoppedAt: timestamp('reminders_stopped_at'),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (table) => ({
    userUnique: uniqueIndex('users_meta_user_idx').on(table.userId),
    referralCodeUnique: uniqueIndex('users_meta_referral_code_idx').on(table.referralCode),
  }),
)

export type UsersMetaRow = typeof usersMeta.$inferSelect

export const emailSequences = pgTable('email_sequences', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  // welcome | nudge | re_engagement | study_tip | payment_receipt
  type: text('type').notNull(),
  scheduledFor: timestamp('scheduled_for').notNull(),
  sentAt: timestamp('sent_at'),
  createdAt: timestamp('created_at').defaultNow(),
})

export type EmailSequenceRow = typeof emailSequences.$inferSelect

export const referrals = pgTable(
  'referrals',
  {
    id: serial('id').primaryKey(),
    referrerUserId: text('referrer_user_id').notNull(),
    referredUserId: text('referred_user_id').notNull(),
    referralCode: text('referral_code').notNull(),
    bonusGranted: boolean('bonus_granted').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (table) => ({
    referredUnique: uniqueIndex('referrals_referred_idx').on(table.referredUserId),
  }),
)

export type ReferralRow = typeof referrals.$inferSelect

export const mockTests = pgTable('mock_tests', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  score: integer('score').notNull(),
  total: integer('total').notNull(),
  passed: boolean('passed').notNull(),
  // 'standard' (20 questions, 12 to pass) or '6520' (10 starred, 6 to pass)
  mode: text('mode').notNull().default('standard'),
  // Ids of the questions answered wrong. Null on tests saved before this was
  // recorded.
  missedQuestionIds: integer('missed_question_ids').array(),
  takenAt: timestamp('taken_at').defaultNow().notNull(),
})

export type MockTestRow = typeof mockTests.$inferSelect

// One row per round of reading or writing practice (3 sentences, like the
// interview). Sentence ids come from lib/english-test.ts; a round passes
// with 1 right, as at the interview.
export const englishRounds = pgTable(
  'english_rounds',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    // 'reading' or 'writing'
    test: text('test').notNull(),
    score: integer('score').notNull(),
    total: integer('total').notNull(),
    sentenceIds: text('sentence_ids').array().notNull(),
    missedSentenceIds: text('missed_sentence_ids').array().notNull(),
    takenAt: timestamp('taken_at').defaultNow().notNull(),
  },
  (table) => ({
    userTaken: index('english_rounds_user_idx').on(table.userId, table.takenAt),
  }),
)

export type EnglishRoundRow = typeof englishRounds.$inferSelect

// One row per Stripe Checkout Session that was paid without a signed-in user
// (pay-first checkout). Records which Clerk user the purchase was attached to,
// whether that user was created by this checkout, and whether a one-time
// sign-in ticket has already been issued for it.
export const checkoutClaims = pgTable('checkout_claims', {
  stripeSessionId: text('stripe_session_id').primaryKey(),
  userId: text('user_id').notNull(),
  createdUser: boolean('created_user').notNull().default(false),
  ticketIssuedAt: timestamp('ticket_issued_at'),
  createdAt: timestamp('created_at').defaultNow(),
})

export type CheckoutClaimRow = typeof checkoutClaims.$inferSelect
