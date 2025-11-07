# Scoring Rubric: Overall Decision Framework

## Purpose
This rubric helps you make consistent hiring decisions across all scenarios. Use it after completing the interview to synthesize your observations.

---

## The Five Dimensions

Each scenario tests these five dimensions. Evaluate the candidate holistically across all scenarios:

### 1. Debugging Instinct
- **Strong:** Spots critical issues within 30-60 seconds, questions assumptions
- **Adequate:** Identifies issues with light prompting, follows logical process
- **Weak:** Misses obvious problems even with hints, says "looks fine"

### 2. System Thinking
- **Strong:** Considers scale, concurrency, failures; thinks about real-world conditions
- **Adequate:** Understands basic implications, can reason through scenarios when guided
- **Weak:** Only thinks about happy path, "it works in testing"

### 3. Code Quality Judgment
- **Strong:** Distinguishes production-ready from test code, knows what matters
- **Adequate:** Recognizes some quality issues, proposes reasonable fixes
- **Weak:** Can't articulate what makes code production-ready

### 4. Production Readiness
- **Strong:** Unprompted mentions: logging, monitoring, error handling, audit trails
- **Adequate:** Considers these when asked, understands importance
- **Weak:** No operational thinking, doesn't consider observability

### 5. Communication
- **Strong:** Clear explanations, articulates trade-offs, asks clarifying questions
- **Adequate:** Gets point across even if not polished, adequate technical vocabulary
- **Weak:** Can't explain reasoning, vague answers, defensive

---

## Overall Assessment Framework

### STRONG PASS ✅

**Profile:**
- Spots critical issues quickly (security, race conditions, production gaps)
- Articulates WHY things are wrong and WHAT the impact is
- Proposes thoughtful solutions with trade-off analysis
- Shows pattern recognition from real production experience
- Thinks operationally (debugging, alerting, monitoring)
- Clear, confident communication
- Asks good questions to clarify requirements

**Performance Across Scenarios:**
- Scenario 1 (Auth): Immediate recognition, explains IDOR attack
- Scenario 2 (N+1): Spots within 30s, calculates query count
- Scenario 3 (Race): Traces concurrent timeline, proposes atomic solution
- Scenario 4 (Data): Questions assumptions, wants to see real API responses
- Scenario 5 (Payment): Lists multiple production gaps, operational mindset

**Recommendation:** **HIRE** - Has production experience and judgment we need

---

### ADEQUATE PASS 🟡

**Profile:**
- Identifies most issues with prompting/guidance
- Understands concepts when explained
- Proposes basic but correct solutions
- Some gaps in experience but solid fundamentals
- Communication adequate if not stellar
- Shows willingness to learn

**Performance Across Scenarios:**
- Recognizes 2-3 major issues per scenario
- Needs hints for more subtle problems
- Can explain issues once identified
- Proposes fixes that work even if not optimal
- Shows some but not consistent production thinking

**Recommendation:** **HIRE with mentoring** - Solid foundations, will grow with guidance

**Good fit if:**
- Team has senior engineers to mentor
- Role allows for learning curve
- Fundamentals are strong even if experience is limited

**Warning signs to probe:**
- If ALL scenarios needed heavy prompting (might be beyond current level)
- If communication struggles made it hard to assess true understanding

---

### MAYBE ⚠️

**Profile:**
- Struggled on 2+ scenarios even with significant hints
- Uneven performance (strong on some, weak on others)
- Some concerning gaps but also bright spots
- Unclear if issues are nervousness or knowledge gaps

**Performance Across Scenarios:**
- Mixed results - strong on 1-2 scenarios, weak on others
- Took extensive prompting on critical issues
- Some misconceptions that needed correction
- Proposed solutions that might not work
- Inconsistent reasoning quality

**Recommendation:** **Need more data** - Additional technical evaluation needed

**Next Steps:**
1. Identify the specific concern (security? concurrency? production ops?)
2. Consider additional scenario or take-home exercise targeting that area
3. Check references specifically about the gap area
4. Discuss with team - others might have different read

**Hire if:**
- Gaps are in less critical areas for role
- Strong in areas that matter most for role
- Team consensus they can grow into gaps

**Pass if:**
- Critical gaps (e.g., senior role but no security awareness)
- Multiple fundamental misunderstandings
- No clear growth path to role requirements

---

### FAIL ❌

**Profile:**
- Missed critical issues on 3+ scenarios even with explicit hints
- Says "looks fine" when code has dangerous flaws
- Can't explain reasoning or impact
- Proposes fixes that don't address the problem
- No production instincts whatsoever
- Defensive or dismissive when issues pointed out

**Performance Across Scenarios:**
- Missed auth vulnerability even with "IDOR" hint
- Didn't recognize N+1 even with query count calculation
- Can't trace race condition timeline
- Trusts external data blindly
- Thinks test passing = production ready

**Recommendation:** **DO NOT HIRE** - Critical knowledge gaps

**Red flags:**
- No security awareness (automatic fail for senior roles)
- Can't reason about concurrency
- Zero operational thinking
- Can't learn from hints during interview
- Overconfident despite missing obvious issues

---

## Scenario-Specific Weights

Not all scenarios are equally critical. Adjust importance based on role:

### For All Backend Roles (Universal):
- **Scenario 1 (Auth):** CRITICAL - Security is non-negotiable
  - Missing auth issues = automatic fail for mid+ roles

### For Senior Backend Roles:
- **Scenario 2 (N+1):** HIGH - Should be immediate recognition
- **Scenario 3 (Race):** HIGH - Critical for distributed systems
- **Scenario 5 (Payment):** HIGH - Must think operationally

### For Mid-Level Roles:
- **Scenario 2 (N+1):** MEDIUM - Should identify with prompting
- **Scenario 3 (Race):** MEDIUM - Okay to need walkthrough
- **Scenario 4 (Data):** HIGH - Defensive programming is critical
- **Scenario 5 (Payment):** MEDIUM - Should mention some operational concerns

---

## Special Considerations

### Security Awareness (Override Rule)
**Lack of security awareness = Automatic NO for senior roles**

If candidate:
- Doesn't see auth bypass even with explicit hints
- Says security issues are "minor" or "low priority"
- Suggests insecure solutions

Then: **Do not hire** regardless of other strengths.

Rationale: One security flaw can cost the company everything. We can teach optimization and operations, but security mindset is fundamental.

---

### Pattern Recognition vs. Raw Knowledge
**Strong pattern recognition > Specific syntax knowledge**

We want engineers who:
- Recognize: "This looks like a TOCTOU bug I've seen before"
- Over: "Let me look up the exact MongoDB syntax"

Look for:
- "I've seen this type of issue before in production..."
- "This reminds me of a bug we had where..."
- "In my experience, these integrations tend to fail when..."

---

### Nervous vs. Unprepared
**Be fair to nervous candidates**

Nervousness indicators:
- Slow start but gains confidence
- Says smart things but self-corrects a lot
- Asks if answers are on right track
- Better in conversation than cold review

Unpreparedness indicators:
- Consistently missing fundamentals
- No improvement even with hints
- Can't explain basic concepts
- Guessing rather than reasoning

**Action:** If unsure, lean toward additional evaluation rather than automatic no.

---

## Calibration Guidelines

### To Maintain Consistency:

1. **Review recordings as a team**
   - First few interviews, have multiple people watch
   - Discuss: Would you hire this person? Why/why not?
   - Align on what "adequate" looks like

2. **Track outcomes**
   - For hired candidates, how did they perform in first 3 months?
   - Were interview concerns valid or false positives?
   - Adjust rubric based on outcomes

3. **Watch for bias**
   - Are you being harder on certain backgrounds?
   - Are you giving more chances to some candidates?
   - Score blind first, then discuss

4. **Regular recalibration**
   - Quarterly: Review borderline cases
   - What did we miss? What did we over-weight?
   - Update rubric with learnings

---

## Decision Matrix

Use this to synthesize across dimensions:

| Dimension | Weight | Strong | Adequate | Weak |
|-----------|---------|--------|----------|------|
| Debugging Instinct | 25% | ✅ | 🟡 | ❌ |
| System Thinking | 25% | ✅ | 🟡 | ❌ |
| Code Quality | 20% | ✅ | 🟡 | ❌ |
| Production Readiness | 20% | ✅ | 🟡 | ❌ |
| Communication | 10% | ✅ | 🟡 | ❌ |

**Scoring:**
- Strong = 2 points
- Adequate = 1 point
- Weak = 0 points

**Final Score:**
- **8-10 points:** Strong Pass ✅
- **6-7 points:** Adequate Pass 🟡
- **4-5 points:** Maybe ⚠️
- **0-3 points:** Fail ❌

**Override:** Security gaps = automatic fail regardless of score

---

## Writing the Feedback

### Structure:

**Summary:** One sentence overall recommendation

**Strengths:** 2-3 specific examples
- "Immediately identified race condition and traced concurrent timeline"
- "Articulated trade-offs between optimistic and pessimistic locking"

**Areas of Concern:** 2-3 specific examples
- "Didn't recognize auth vulnerability until explicit 'IDOR' hint"
- "Proposed try/catch without granular error handling"

**Scenarios Breakdown:**
- Scenario 1: [Performance + key quotes]
- Scenario 2: [Performance + key quotes]
- etc.

**Recommendation:** Hire / Hire with mentoring / Pass / More evaluation needed

**Rationale:** Why this recommendation aligns with our needs

---

## Example Feedback

### Strong Pass Example:

**Summary:** Strong hire - demonstrated senior-level production experience

**Strengths:**
- Security awareness: Spotted auth bypass in 15 seconds, explained IDOR attack clearly
- Systems thinking: Traced race condition timeline, proposed three approaches with trade-offs
- Operational maturity: Unprompted mentioned logging, alerting, and "how would I debug at 3 AM?"

**Areas for Growth:**
- Less familiar with MongoDB-specific atomic operations (knew concept, not exact syntax)

**Recommendation:** Hire - This is exactly the production experience and judgment we need

---

### Adequate Pass Example:

**Summary:** Solid fundamentals, would benefit from mentoring on production operations

**Strengths:**
- Eventually identified all critical issues with guidance
- Good grasp of defensive programming patterns
- Clear communication and receptive to feedback

**Concerns:**
- Needed prompting on most issues (didn't spot independently)
- Limited production experience visible
- Idempotency wasn't on their radar until discussed

**Recommendation:** Hire with mentoring plan - Strong foundations, will grow with senior guidance

---

### Fail Example:

**Summary:** Not ready for mid-level backend role - critical knowledge gaps

**Concerns:**
- Security: Didn't recognize auth bypass even with "Anyone can call this endpoint" hint
- Concurrency: Couldn't trace race condition even with step-by-step walkthrough
- Production: Said "tests pass so it's production ready"

**Strengths:**
- Friendly communication style

**Recommendation:** Pass - Critical gaps in security awareness and production thinking. Would not trust with production systems.

---

## Remember

We're hiring people who will:
- Own production systems
- Review junior engineers' code
- Make architectural decisions
- Respond to incidents

**Better to pass on someone uncertain than hire someone who ships vulnerable code confidently.**

At the same time, we want to be fair:
- Nervousness is okay
- Not knowing specific syntax is okay
- Needing hints on subtle issues is okay

But we need:
- Security awareness
- Production thinking
- Ability to reason about failure modes
- Judgment about what matters

**Trust your judgment. If you're uncomfortable, there's usually a reason.**
