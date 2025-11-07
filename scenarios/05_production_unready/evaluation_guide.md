# Evaluation Guide: Production-Unready Payment Processing

## Quick Reference

| Response Quality | Error Handling | Idempotency | Observability | Partial Failure | Operational Thinking |
|-----------------|----------------|-------------|---------------|-----------------|---------------------|
| **Strong** | Comprehensive | Immediate concern | Logging + metrics | Traces scenarios | "Debug at 3 AM?" |
| **Adequate** | Basic awareness | Eventually mentioned | Mentions logging | Understands risk | Some concern |
| **Weak** | "Try/catch" vaguely | Not mentioned | No consideration | Doesn't see it | "Tests pass" |

---

## Overall Assessment Matrix

### STRONG PASS ✅
- Immediately: "Not production-ready"
- Identifies multiple critical issues within 2 minutes:
  - No error handling → unknown payment state
  - No idempotency → double charging
  - No logging → can't debug failures
  - Partial failure scenarios (payment succeeds, DB fails)
- Explains nightmare scenario: "Money taken but no record"
- Operational thinking: "How would I debug this at 3 AM?"
- Prioritizes fixes: "Idempotency and error handling are critical, email can fail safely"
- Mentions compliance: PCI-DSS requires audit logs
- Understands timeouts with external APIs

**Recommendation:** Has production operations experience - knows what breaks at scale

---

### ADEQUATE PASS 🟡
- Says "not production-ready" with prompting
- Identifies 2-3 major issues
- Understands error handling is needed
- Mentions logging when asked
- Can explain one scenario deeply (e.g., timeout + retry = double charge)
- Proposes reasonable if not comprehensive fixes

**Recommendation:** Decent fundamentals, will learn operational patterns with experience

---

### MAYBE ⚠️
- Eventually sees issues with significant prompting
- Only focuses on obvious problems (error handling) but misses idempotency
- Says "add logging" but can't explain what to log or why
- Doesn't think through partial failure scenarios
- No operational mindset about debugging in production

**Recommendation:** May lack production experience - verify on another scenario

---

### FAIL ❌
- Says "looks fine" or "tests pass so it's ready"
- Only mentions minor issues (formatting, variable names)
- When prompted about timeout: "just catch the exception" (doesn't see double-charge risk)
- No mention of logging, observability, or debugging
- Doesn't understand partial failure: "if payment succeeds, everything succeeds"
- Says "wrap entire function in try/catch" without granular error handling
- No awareness of idempotency even when explicitly discussed
- Zero operational thinking

**Recommendation:** Not ready for production systems - will cause incidents

---

## Key Quotes to Listen For

### Strong Responses:
- "What happens if payment succeeds but database fails? Customer charged but no record - nightmare scenario"
- "No idempotency key - if client retries on timeout, customer gets charged twice"
- "At 3 AM when this fails, how do I know if payment went through? Need comprehensive logging"
- "Email failure shouldn't fail the payment - wrong error boundary"
- "Need timeout on payment API - can't hang forever"
- "This violates PCI-DSS - need audit trail for all payment attempts"
- "Payment gateways should be idempotent but need to track our own idempotency key"

### Adequate Responses:
- "Need error handling for the API call"
- "Should log what's happening for debugging"
- "Timeout could cause problems if customer retries"
- "Database might fail after payment succeeds"

### Weak Responses:
- "Looks production-ready to me"
- "Just add try/catch"
- "Tests pass so it's fine"
- "The payment gateway is reliable"
- "If it fails, we'll fix it" (no proactive thinking)

---

## Probing Questions & What to Listen For

### Q: "Would you deploy this to production?"
**Strong:** "Absolutely not - critical issues with error handling and idempotency"
**Weak:** "Yes, looks good" or "After more testing"

### Q: "Payment gateway times out after 30 seconds. Walk me through what happens."
**Strong:**
1. Exception thrown
2. Database never updated
3. Customer may or may not be charged - we don't know
4. Customer retries → potentially charged twice
5. No logging so can't investigate
**Weak:** "Exception is thrown" (stops there)

### Q: "Payment succeeds but database update fails. What state is the system in?"
**Strong:** "Worst case - customer charged, no order record, can't fulfill, customer thinks payment failed, nightmare for support"
**Weak:** "Database has no record" (doesn't connect to money being taken)

### Q: "It's 3 AM, customers report payments failing. How do you debug?"
**Strong:** "I can't - no logging. Need logs for: payment attempts, gateway responses, success/failure, amounts, timing"
**Weak:** "Check the database?" or "Look at errors" (no specifics)

### Q: "How would you prioritize fixing these issues?"
**Strong:**
1. Idempotency (prevent double charging) - financial impact
2. Error handling + logging (observability)
3. Atomic state management (payment + DB together)
4. Make email non-critical
**Weak:** "Fix them all" or focuses on minor issues

---

## Scoring Notes

**This is a MEDIUM scenario** - Tests operational maturity rather than algorithm knowledge.

**For senior engineers:** Should immediately recognize production readiness issues and think operationally

**For mid-level engineers:** Should identify major issues with prompting and show concern about debugging

**Critical differentiator:** Operational thinking
- Strong candidates ask "How do I debug this?"
- Weak candidates say "It works in testing"

**This scenario separates:**
- Engineers who've been on-call and dealt with incidents (strong)
- Engineers who've only worked in perfect test environments (weak)

---

## This Tests:
- Production readiness instinct
- Operational thinking (debugging, observability)
- Financial system awareness (idempotency, audit trails)
- Partial failure understanding
- Error boundary design
- Compliance awareness (PCI-DSS)
- Priority judgment (what's critical vs nice-to-have)
