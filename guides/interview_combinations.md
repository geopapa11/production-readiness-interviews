# Interview Combinations Guide

## Purpose
How to select and sequence scenarios based on role, level, and time constraints.

---

## Standard Combinations (45 minutes)

### Option A: Balanced Coverage (Recommended for General Backend)
**Best for:** Mid-to-senior generalist backend engineers

```
Duration: 45 minutes

[2 min]  Introduction & expectations
[10 min] Scenario 1: Authentication Bypass
[15 min] Scenario 2: N+1 Performance
[15 min] Scenario 5: Production-Unready Payment
[3 min]  Candidate questions & wrap-up
```

**Why this combination:**
- **Security** (S1): Table stakes - must pass
- **Performance** (S2): Core backend skill
- **Operations** (S5): Critical for production ownership
- **Coverage:** Security, scalability, operations, data integrity
- **Difficulty progression:** Easy → Medium → Medium

**Pass criteria:**
- Must catch auth issue quickly (S1)
- Should identify N+1 with minimal prompting (S2)
- Should list 2+ production concerns in S5

---

### Option B: System Design Focus
**Best for:** Senior engineers, distributed systems roles

```
Duration: 45 minutes

[2 min]  Introduction & expectations
[15 min] Scenario 2: N+1 Performance
[20 min] Scenario 3: Race Condition
[8 min]  Scenario 4: Unsafe Data Transformer (abbreviated)
```

**Why this combination:**
- **Scale** (S2): Performance at scale
- **Concurrency** (S3): Most challenging, most time
- **Integration** (S4): Real-world messiness
- **Coverage:** Scalability, distributed systems, concurrency, data validation
- **Difficulty progression:** Medium → Hard → Medium-Hard

**Pass criteria:**
- Should identify N+1 immediately (S2)
- Must trace race condition with guidance (S3)
- Should question data assumptions (S4)

---

### Option C: Production Operations Focus
**Best for:** DevOps-oriented backend engineers, on-call roles

```
Duration: 45 minutes

[2 min]  Introduction & expectations
[10 min] Scenario 1: Authentication Bypass
[15 min] Scenario 3: Race Condition
[15 min] Scenario 5: Production-Unready Payment
[3 min]  Candidate questions & wrap-up
```

**Why this combination:**
- **Security** (S1): Production safety
- **Concurrency** (S3): Production failure mode
- **Operations** (S5): Operational maturity focus
- **Coverage:** Security, debugging, observability, incident response
- **Difficulty progression:** Easy → Hard → Medium

**Pass criteria:**
- Must catch auth issue (S1)
- Should understand race condition impact (S3)
- Must show operational thinking in S5 (logging, alerting)

---

### Option D: Data & Integration Focus
**Best for:** Engineers working with external APIs, ETL, data pipelines

```
Duration: 45 minutes

[2 min]  Introduction & expectations
[12 min] Scenario 1: Authentication Bypass
[15 min] Scenario 4: Unsafe Data Transformer
[13 min] Scenario 5: Production-Unready Payment
[3 min]  Candidate questions & wrap-up
```

**Why this combination:**
- **Security** (S1): API security
- **Data validation** (S4): Core for integrations
- **Operations** (S5): Robust systems
- **Coverage:** Security, defensive programming, error handling, idempotency
- **Difficulty progression:** Easy → Medium-Hard → Medium

**Pass criteria:**
- Must catch auth issue (S1)
- Should question external data assumptions (S4)
- Should mention idempotency in S5

---

## Scenario Sequencing Principles

### 1. Start Easy, Build Confidence
- Always start with **Scenario 1 (Auth)** or **Scenario 2 (N+1)** if skipping S1
- Easy wins reduce nervousness
- Sets conversational tone

### 2. Hardest in the Middle
- **Scenario 3 (Race)** is most challenging
- Place in middle when candidate is warmed up but not tired
- Allows time to recover if they struggle

### 3. End with Breadth
- **Scenario 5 (Production)** tests multiple dimensions
- Good finale - shows operational maturity
- Leaves impression of complete engineering mindset

---

## Time Management Strategies

### If Running Long:
**Option 1: Abbreviate last scenario**
- Show code, ask "Quick take - what concerns you most?"
- One level of follow-up
- Better than rushing all scenarios

**Option 2: Skip easiest scenario**
- If candidate is strong on S1 & S2, skip one
- Move directly to S3 or S5
- "Let's move to something more complex..."

**Option 3: Stop after 2 strong scenarios**
- If candidate crushes S1 & S3, you have enough signal
- "I've seen what I need - let's switch to your questions"

### If Running Short:
**Option 1: Go deeper on one scenario**
- "Let's implement that fix together"
- "Walk me through the database query"
- "How would you test this?"

**Option 2: Add abbreviated scenario**
- Quick version of S4 or S5
- "Quick question on this related code..."
- Get one more data point

---

## Adapting Mid-Interview

### Strong Candidate - Move Faster
**Indicators:**
- Spots issues in <30s
- Explains clearly without prompting
- Brings up concerns you haven't asked about

**Action:**
- Spend less time on found issues
- Skip hints, go straight to depth questions
- Add harder scenario if time permits
- Challenge their solutions more

---

### Struggling Candidate - Adjust Strategy
**Indicators:**
- Misses obvious issues even with hints
- Can't explain reasoning
- No production thinking

**Decision point after 2 scenarios:**

**If struggled on both:** Likely fail
- Can complete planned scenarios to be fair
- Or abbreviate to save everyone's time
- Still be professional and respectful

**If struggled on one but strong on other:** Continue
- Might have domain gap
- Need more data points
- Try different type of scenario

---

### Nervous Candidate - Build Rapport
**Indicators:**
- Slow start but improving
- Second-guessing correct answers
- Apologizing frequently

**Action:**
- Slow down, be encouraging
- Confirm when they're right
- Allow more thinking time
- Judge on depth when comfortable, not initial speed

---

## Role-Specific Customization

### Senior Engineer (5+ years)
**Expectations:**
- Should spot most issues independently
- Should articulate trade-offs unprompted
- Should show operational thinking automatically

**Recommended:** Options B or C (harder scenarios)

**Pass bar:** Higher
- S1: Immediate recognition
- S2: Instant N+1 identification
- S3: Trace concurrency independently
- S5: List 4+ production concerns

---

### Mid-Level Engineer (2-5 years)
**Expectations:**
- Should identify major issues with light prompting
- Should explain clearly when guided
- Some operational awareness

**Recommended:** Option A (balanced)

**Pass bar:** Moderate
- S1: Recognize with hint
- S2: Identify N+1 with calculation prompt
- S3: Trace with walkthrough
- S5: Mention 2-3 production concerns

---

### Junior+ / Advanced Junior (1-2 years, interviewing for mid-level)
**Expectations:**
- May need more guidance
- Should have solid fundamentals
- Growing operational awareness

**Recommended:** Option A, abbreviated

**Pass bar:** Lower
- S1: Eventually see with hints
- S2: Understand when explained
- S5: Basic error handling awareness

**Note:** Consider including only 2 scenarios, go deeper on each

---

## Team Calibration

### First Time Running This Framework:

**Round 1:** All interviewers use Option A (same scenarios)
- Interview 3-5 candidates with this combination
- Compare notes on scoring
- Align on what "adequate" looks like

**Round 2:** Introduce variety
- Try different combinations
- Share feedback on what works
- Adjust timing based on experience

**Round 3:** Customize freely
- Each interviewer can choose based on role
- Team is calibrated on standards

---

## Common Mistakes to Avoid

### ❌ Mistake 1: Trying to fit all 5 scenarios
**Problem:** Rush through, miss depth, poor signal
**Fix:** Pick 3, go deep. Better data from fewer scenarios.

---

### ❌ Mistake 2: Same order every time
**Problem:** Candidates prepare for sequence
**Fix:** Vary based on role and candidate profile

---

### ❌ Mistake 3: Not adapting mid-interview
**Problem:** Keep going when signal is clear (pass or fail)
**Fix:** Strong after 2? Add challenge. Weak after 2? Wrap up professionally.

---

### ❌ Mistake 4: Always starting with S1
**Problem:** Too predictable
**Fix:** Start with S2 sometimes, come back to S1 later

---

### ❌ Mistake 5: Equal time for each scenario
**Problem:** Not all scenarios deserve same time
**Fix:** Spend more time where signal is unclear

---

## Advanced: Dynamic Scenario Selection

### The Diagnostic Approach:

**Step 1:** Start with one scenario (S1 or S2)

**Step 2:** Based on performance, choose next:
- Strong on S1? → Try S3 (harder)
- Weak on S1? → Try S2 (easier, different dimension)
- Strong on S2? → Try S3 or S5
- Weak on S2? → Try S1 or S4

**Step 3:** Final scenario fills gap in assessment

**Benefit:** Adaptive difficulty, maximize signal

**Risk:** Requires interview experience and judgment

---

## Special Cases

### High-Pressure Role (On-call, Production Systems)
**Must include:** S3 (Race) + S5 (Production)
**Why:** These most directly assess production readiness

---

### Security-Critical Role (FinTech, Healthcare)
**Must include:** S1 (Auth) + one other security concern in chosen scenarios
**Why:** Security gaps are non-negotiable
**Pass bar:** Higher on security awareness

---

### Data Engineering Role
**Recommend:** S2 (N+1) + S4 (Data) + abbreviated S5
**Why:** Performance + data validation + error handling
**Skip:** S1 or S3 (less relevant)

---

### Full-Stack with Backend Focus
**Recommend:** S1 + S2 + abbreviated S4
**Why:** Cover fundamentals without deepest backend-specific topics
**Time:** Might only be 30 min of backend assessment

---

## Red Flags That Change Combinations

### They Failed S1 Badly
**Scenario:** Didn't catch auth issue even with explicit hints

**Action:**
- Still run one more scenario to be thorough
- But this is likely a fail
- Choose S2 or S4 to confirm security is the gap vs. general weakness

---

### They're Crushing Everything
**Scenario:** Immediate recognition, deep insights, operational thinking

**Action:**
- Skip easier scenarios
- Go to S3 (hardest)
- Challenge them harder: "What's wrong with YOUR solution?"
- Push to find their ceiling

---

### Totally Wrong Domain
**Scenario:** Frontend engineer, no backend experience

**Action:**
- Stop professionally
- "I think there might be a mismatch with the role..."
- Save everyone's time

---

## Sample Interview Plans

### Plan 1: Standard Mid-Level Backend
```
00:00-02:00  Intro
02:00-12:00  Scenario 1 (Auth) - should pass
12:00-27:00  Scenario 2 (N+1) - key discriminator
27:00-42:00  Scenario 5 (Production) - operational maturity
42:00-45:00  Wrap-up

Decision: Need solid on S1, decent on S2 & S5
```

---

### Plan 2: Senior Backend (Distributed Systems)
```
00:00-02:00  Intro
02:00-17:00  Scenario 3 (Race) - start with hardest
17:00-32:00  Scenario 2 (N+1) - should be quick
32:00-42:00  Scenario 5 (Production) - operational depth
42:00-45:00  Wrap-up

Decision: Must excel on S3, crush S2 & S5
```

---

### Plan 3: Mid-Level with Unknown Strengths
```
00:00-02:00  Intro
02:00-12:00  Scenario 1 (Auth) - baseline
12:00-27:00  Scenario 2 (N+1) - if strong, go to S3
            OR Scenario 4 (Data) - if weak, assess different dimension
27:00-42:00  Chosen dynamically based on above
42:00-45:00  Wrap-up

Decision: Flexible based on performance
```

---

## Key Principles

1. **Quality over Quantity:** 2-3 scenarios with depth > 5 scenarios rushed

2. **Adapt Mid-Interview:** Strong? Push harder. Weak? Gather more data points.

3. **Role Alignment:** Choose scenarios that match what they'll actually do

4. **Calibrate as Team:** Same scenarios help align on standards

5. **Be Fair:** Nervous candidates deserve a chance to show their best

6. **Trust Signal:** After 2-3 scenarios, you usually know

---

## Final Checklist

Before interview:
- [ ] Reviewed candidate background
- [ ] Selected 3 scenarios based on role
- [ ] Know the timing for each
- [ ] Have evaluation guides open
- [ ] Prepared to adapt mid-interview

After each scenario:
- [ ] Noted what they spotted unprompted
- [ ] Noted what needed hints
- [ ] Key quotes captured
- [ ] Impression: Strong / Adequate / Weak

After interview:
- [ ] Overall recommendation
- [ ] Specific examples supporting decision
- [ ] Confidence level in assessment

---

**Remember:** The scenarios are tools. Your judgment is what matters. Use these combinations as starting points, but adapt based on what you're seeing.
