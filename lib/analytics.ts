import posthog from 'posthog-js'

type EventName =
  | 'study_session_started'
  | 'study_session_completed'
  | 'question_answered'
  | 'mock_test_started'
  | 'mock_test_completed'
  | 'mock_test_abandoned'
  | 'full_interview_interest'
  | 'english_round_completed'
  | 'which_test_checked'
  | 'practice_2008_interest'
  | 'n400_round_completed'
  | 'progress_reset'
  | 'checkout_initiated'
  | 'express_checkout_shown'
  | 'express_checkout_confirmed'
  | 'express_checkout_cancelled'
  | 'express_checkout_confirm_failed'
  | 'express_checkout_unavailable'
  | 'user_feedback_submitted'
  | 'paywall_viewed'
  | 'claim_succeeded'
  | 'claim_failed'
  | 'onboarding_step_completed'
  | 'onboarding_completed'
  | 'install_prompt_shown'
  | 'install_prompt_dismissed'
  | 'install_prompt_answered'

type EventProperties = Record<string, unknown>

export function track(event: EventName, properties?: EventProperties) {
  if (typeof window === 'undefined') return
  if (!posthog.__loaded) return
  posthog.capture(event, properties)
}
