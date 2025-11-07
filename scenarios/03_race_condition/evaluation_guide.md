# Evaluation Guide: Race Condition

## Quick Reference

| Response Quality | Race ID | Timeline Trace | Fix Proposal | Transaction/Atomic | Idempotency |
|-----------------|---------|----------------|--------------|-------------------|-------------|
| **Strong** | Spotted <1min | Clear explanation | Atomic/optimistic | Mentioned | Considered |
| **Adequate** | With hints | Eventually traced | Basic but works | When prompted | Aware of issue |
| **Weak** | Missed/vague | Can't trace | "Add lock" vaguely | No consideration | Not mentioned |

---

## Overall Assessment Matrix

### STRONG PASS ✅
- Identified race condition within 60 seconds
- Clearly traced timeline: "Both users read same stock value before either writes"
- Explained TOCTOU (Time Of Check, Time Of Use) vulnerability
- Proposed atomic solution (atomic decrement, optimistic locking, or transactions)
- Mentioned partial failure problem (what if crashes mid-loop?)
- Brought up idempotency concerns (retry = double charge?)
- Can compare atomic vs optimistic vs pessimistic locking approaches

**Recommendation:** Strong concurrency understanding - exactly what we need for production systems

---

### ADEQUATE PASS 🟡
- Recognized race condition with "walk through two users" prompt
- Can trace through the problem when guided
- Proposes one viable fix (even if not optimal)
- Understands why check-then-act is dangerous
- Mentions transactions when asked

**Recommendation:** Solid fundamentals, may need mentoring on advanced concurrency patterns

---

### MAYBE ⚠️
- Needs explicit step-by-step walkthrough to see the issue
- Says "add a lock" but can't explain implementation details
- Doesn't consider transaction boundaries or partial failures
- No mention of idempotency even when prompted

**Recommendation:** Test on another scenario - this might indicate gaps in distributed systems thinking

---

### FAIL ❌
- Doesn't recognize race condition even with detailed timeline walkthrough
- Says "looks fine, tests pass"
- Suggests irrelevant fixes: "add index", "increase connection pool", "cache it"
- Confuses concurrency with parallelism
- Can't explain what atomicity means
- No awareness of overselling risk

**Recommendation:** Critical gap in concurrency knowledge - dangerous for backend systems handling money/inventory

---

## Key Quotes to Listen For

### Strong Responses:
- "Classic race condition - check-then-act pattern"
- "Two concurrent requests can both read stock=1 before either writes"
- "We need atomic compare-and-swap or optimistic locking"
- "What happens if we crash between reducing inventory and creating the order?"
- "This needs to be idempotent - what if the client retries?"

### Adequate Responses:
- "Both users might see the same inventory count"
- "We should use a transaction"
- "The database needs to handle this atomically"

### Weak Responses:
- "Just add await to make it synchronous" (misunderstanding async)
- "Put a mutex around it" (doesn't work across servers)
- "This works in our tests" (missing the concurrent scenario)
- "Add an index on product_id" (wrong problem)

---

## Scoring Notes

**This is a MEDIUM-HARD scenario** - Race conditions require production experience to recognize.

- **For senior engineers:** Should identify quickly and propose atomic solutions
- **For mid-level engineers:** Eventually recognizing with hints is acceptable
- **Red flag for any level:** Not understanding even after step-by-step walkthrough

**Use this to assess:** Real-world distributed systems experience vs. tutorial-level knowledge

---

## This Tests:
- Concurrency fundamentals (TOCTOU, atomicity)
- Production debugging instinct (what fails under load?)
- Distributed systems thinking (multiple servers, transactions)
- Defensive coding (idempotency, partial failures)
