# Interview Decision Flowchart

## Quick Decision Path

Use this flowchart immediately after the interview to make your hiring recommendation.

---

## START HERE: Security Awareness Check

```
╔═══════════════════════════════════════════════════════════╗
║  QUESTION: Did they identify auth bypass in Scenario 1?  ║
║  (With minimal hints - within first 2-3 prompts)          ║
╚═══════════════════════════════════════════════════════════╝
                              │
                ┌─────────────┴─────────────┐
                │                           │
              YES                          NO
                │                           │
                ▼                           ▼
        ┌───────────────┐         ┌─────────────────┐
        │  Continue     │         │  AUTOMATIC FAIL │
        │  Assessment   │         │  (Senior/Mid)   │
        └───────────────┘         └─────────────────┘
                                           │
                                  Is this junior role?
                                           │
                                    ┌──────┴──────┐
                                   YES            NO
                                    │              │
                            Continue with         ▼
                            lower bar        ═════════
                                             ║ FAIL  ║
                                             ═════════
```

**Override Rule:** Lack of security awareness = automatic fail for mid+ roles

**Rationale:** One security flaw can cost the company everything. Non-negotiable.

---

## Path 1: Strong Performance Track

```
SECURITY PASSED → Evaluate Overall Performance
│
├─ 🟢 Scenario 1 (Auth): STRONG
├─ 🟢 Scenario 2 (N+1): STRONG
└─ 🟢 Scenario 3: STRONG
         │
         ▼
╔═══════════════════════════╗
║  STRONG PASS ✅          ║
║  RECOMMENDATION: HIRE     ║
╔═══════════════════════════╝

Indicators:
✓ Spotted critical issues within 30-60s
✓ Articulated WHY and WHAT impact
✓ Proposed thoughtful solutions with trade-offs
✓ Unprompted operational thinking
✓ Pattern recognition from real experience
✓ Clear, confident communication

Action: Write enthusiastic feedback, move to offer
```

---

## Path 2: Adequate Performance Track

```
SECURITY PASSED → Evaluate Overall Performance
│
├─ 🟡 Scenario 1 (Auth): ADEQUATE (recognized with hints)
├─ 🟡 Scenario 2 (N+1): ADEQUATE (identified with prompting)
└─ 🟡 Scenario 3: ADEQUATE (understood when guided)
         │
         ▼
╔════════════════════════════════════╗
║  ADEQUATE PASS 🟡                 ║
║  RECOMMENDATION: HIRE WITH MENTOR  ║
╚════════════════════════════════════╝

Indicators:
✓ Eventually identified most issues with guidance
✓ Understood concepts when explained
✓ Proposed basic but correct solutions
✓ Solid fundamentals, some gaps in experience
✓ Adequate communication

Questions to Ask:
→ Do we have senior engineers to mentor?
→ Does role allow for learning curve?
→ Are fundamentals solid despite gaps?

If YES to above → HIRE
If NO → PASS or MAYBE
```

---

## Path 3: Mixed Performance Track

```
SECURITY PASSED → Evaluate Overall Performance
│
├─ 🟢 Scenario 1: STRONG
├─ 🔴 Scenario 2: WEAK
└─ 🟡 Scenario 3: ADEQUATE
         │
         ▼
╔═════════════════════════════╗
║  MAYBE ⚠️                   ║
║  NEED MORE EVALUATION       ║
╚═════════════════════════════╝

Uneven performance - need to understand why:

DECISION TREE:
│
├─ Strong in critical areas for role?
│  └─ YES → Consider HIRE
│  └─ NO → Continue analysis
│
├─ Was weak performance nervousness or knowledge gap?
│  └─ Nervousness (improved over time) → Lean HIRE
│  └─ Knowledge gap → Continue analysis
│
├─ Can they grow into gaps with mentoring?
│  └─ YES → Consider HIRE WITH MENTOR
│  └─ NO → PASS
│
└─ Final Question: Would I trust them with production systems?
   └─ YES → HIRE
   └─ MAYBE → Additional technical round
   └─ NO → PASS
```

---

## Path 4: Weak Performance Track

```
SECURITY PASSED (barely) → Evaluate Overall Performance
│
├─ 🔴 Scenario 1 (Auth): WEAK (needed explicit hints)
├─ 🔴 Scenario 2 (N+1): WEAK (didn't recognize)
└─ 🔴 Scenario 3: WEAK (couldn't trace even with guidance)
         │
         ▼
╔═══════════════════════════╗
║  FAIL ❌                  ║
║  RECOMMENDATION: PASS     ║
╚═══════════════════════════╝

Indicators:
✗ Missed critical issues even with hints
✗ Said "looks fine" for dangerous code
✗ Can't explain reasoning or impact
✗ Proposed fixes that don't solve problems
✗ No production instincts

Action: Polite rejection, note specific gaps in feedback
```

---

## Detailed Decision Matrix

### After Each Scenario, Rate Performance:

```
╔══════════════════════════════════════════════════════════════╗
║ SCENARIO RATING GUIDE                                        ║
╠══════════════════════════════════════════════════════════════╣
║ STRONG 🟢                                                    ║
║ • Spotted critical issues in <60 seconds                     ║
║ • Explained clearly without prompting                        ║
║ • Articulated trade-offs                                     ║
║ • Showed pattern recognition from experience                 ║
╠══════════════════════════════════════════════════════════════╣
║ ADEQUATE 🟡                                                  ║
║ • Identified issues with 1-3 hints                           ║
║ • Understood when walked through                             ║
║ • Proposed workable solutions                                ║
║ • Solid fundamentals, limited experience                     ║
╠══════════════════════════════════════════════════════════════╣
║ WEAK 🔴                                                      ║
║ • Missed issues even with explicit hints                     ║
║ • Couldn't explain reasoning                                 ║
║ • Proposed ineffective solutions                             ║
║ • Fundamental gaps in knowledge                              ║
╚══════════════════════════════════════════════════════════════╝
```

---

## Final Recommendation Calculator

```
COUNT YOUR RATINGS:
Strong (🟢): ___
Adequate (🟡): ___
Weak (🔴): ___

APPLY DECISION RULES:

┌─────────────────────────────────────────────────────┐
│ 3 Strong → HIRE ✅                                  │
│ 2 Strong + 1 Adequate → HIRE ✅                     │
│ 3 Adequate → HIRE WITH MENTOR 🟡                    │
│ 2 Adequate + 1 Strong → HIRE 🟡/✅                  │
│ 2 Adequate + 1 Weak → MAYBE ⚠️                      │
│ 1 Strong + 2 Weak → MAYBE ⚠️                        │
│ 2+ Weak → PASS ❌                                   │
│ Failed Security → AUTOMATIC PASS ❌                 │
└─────────────────────────────────────────────────────┘

OVERRIDES:
• Security gap at mid+ level → FAIL (override everything)
• AI usage detected → FAIL (override everything)
• Exceptional in one area critical to role → Consider MAYBE→HIRE
• Multiple red flags (defensive, can't learn) → FAIL
```

---

## Special Case Decision Trees

### Case 1: Nervous Candidate

```
Performance improved over interview?
│
├─ YES: Ending performance was Strong/Adequate
│  └─ Rate based on ending performance
│  └─ Mention in feedback: "Started slow but improved"
│
└─ NO: Consistently struggled throughout
   └─ Rate as shown
   └─ Nervousness didn't prevent demonstrating knowledge
```

---

### Case 2: Strong But Concerning Behavior

```
Strong technical performance BUT:
• Arrogant or dismissive
• Can't take feedback
• Red flags in collaboration

Decision Tree:
│
├─ Concerning enough to affect team?
│  └─ YES → Note in feedback, discuss with team
│  └─ NO → HIRE but flag for onboarding focus
│
└─ Would I want to work with this person?
   └─ NO → Consider PASS despite technical strength
   └─ YES → HIRE
```

---

### Case 3: Adequate But Perfect Culture Fit

```
Technical: Adequate (needs mentoring)
Culture: Excellent fit, great attitude, excited to learn

Decision Tree:
│
├─ Do we have mentoring capacity?
│  └─ YES → HIRE WITH MENTOR 🟡
│  └─ NO → PASS with regret
│
└─ Are fundamentals solid enough?
   └─ YES → HIRE WITH MENTOR
   └─ NO → PASS (can't mentor fundamentals)
```

---

### Case 4: Strong But Wrong Level

```
Candidate performing at higher/lower level than role

PERFORMING ABOVE ROLE:
└─ Can we offer higher level position?
   ├─ YES → Discuss with hiring manager
   └─ NO → Might decline offer, consider anyway

PERFORMING BELOW ROLE:
└─ Would they succeed at this level?
   ├─ NO → PASS, suggest junior role if available
   └─ MAYBE → Additional assessment needed
```

---

## AI Usage Detection Decision

```
Observed AI usage red flags?

Count indicators:
□ Long pauses before simple questions
□ Documentation-style language
□ Can't elaborate beyond surface
□ Looking off-screen frequently
□ Perfect structured answers
□ No personal experience markers

IF 0-1 indicators: Probably not AI, continue normal assessment
IF 2-3 indicators: Test with rapid follow-ups
IF 4+ indicators: Likely AI usage

Action on confirmed AI usage:
└─ Note in feedback
└─ Recommendation: FAIL
└─ Rationale: Cannot assess candidate's actual judgment
```

---

## Role-Level Adjustment

### Senior Engineer Decision

```
Base Assessment + Senior Standards:

Required for HIRE:
✓ Security: Immediate recognition
✓ Performance: Spots N+1 instantly
✓ Concurrency: Can trace race condition independently
✓ Operations: Unprompted logging/monitoring mentions
✓ Communication: Articulates trade-offs clearly

If ANY required missing → Lower to MAYBE or PASS
```

---

### Mid-Level Engineer Decision

```
Base Assessment + Mid Standards:

Required for HIRE:
✓ Security: Recognizes with light hints
✓ Performance: Identifies N+1 with prompting
✓ Some operational awareness
✓ Can explain reasoning

If 2+ required missing → PASS
If 1 required missing → MAYBE
```

---

## Confidence Check

```
Before finalizing, ask yourself:

┌─────────────────────────────────────────────────┐
│ □ Do I have enough data points? (2-3 scenarios) │
│ □ Did I note specific examples?                 │
│ □ Can I justify this decision?                  │
│ □ Would I trust them with production systems?   │
│ □ Am I being fair for their experience level?   │
│ □ Did I check for AI usage signs?               │
│ □ Is there any nagging doubt?                   │
└─────────────────────────────────────────────────┘

IF ALL CHECKED → Proceed with recommendation
IF DOUBT REMAINS → Either:
  • Additional technical round
  • Discuss with interview team
  • When in doubt, lean toward PASS
```

---

## Final Recommendation Format

```
═════════════════════════════════════════════════
RECOMMENDATION: [HIRE / HIRE WITH MENTOR / PASS]
═════════════════════════════════════════════════

CONFIDENCE: [High / Medium / Low]

SUMMARY (1 sentence):
[Overall assessment]

SCENARIO RATINGS:
• Scenario 1: 🟢/🟡/🔴
• Scenario 2: 🟢/🟡/🔴
• Scenario 3: 🟢/🟡/🔴

TOP STRENGTHS (2-3 with examples):
•
•

TOP CONCERNS (2-3 with examples):
•
•

RATIONALE FOR DECISION:
[Why this recommendation aligns with our needs]

NEXT STEPS:
[If HIRE: Move to offer]
[If HIRE WITH MENTOR: Identify mentor, set expectations]
[If MAYBE: Additional round or specific concerns to check]
[If PASS: Polite rejection]
```

---

## Common Decision Mistakes

### ❌ Mistake 1: Being Too Lenient
**Pattern:** "They're nice, let's give them a chance"
**Fix:** Production systems need competence. Nice + inadequate = incidents

---

### ❌ Mistake 2: Being Too Harsh
**Pattern:** "They didn't use the exact solution I would"
**Fix:** Many correct approaches. Judge reasoning, not your preferred answer.

---

### ❌ Mistake 3: Ignoring Red Flags
**Pattern:** "Strong technically, but concerning behavior"
**Fix:** Technical + culture fit both matter. One without other = problems.

---

### ❌ Mistake 4: Rushing to Judgment
**Pattern:** Decided after one scenario
**Fix:** Need 2-3 data points. Be thorough.

---

### ❌ Mistake 5: Not Adapting for Level
**Pattern:** Judging junior by senior standards
**Fix:** Adjust expectations for experience level.

---

## When to Escalate Decision

**Bring to hiring team when:**
- You're genuinely uncertain (MAYBE)
- Strong technically but culture concerns
- Performing above/below role level
- Detected AI usage (need second opinion)
- Want to make exception to standard bar

**Don't bring to team when:**
- Clear HIRE or clear PASS
- You have high confidence in assessment
- Decision aligns with rubric

---

## Remember

```
╔═══════════════════════════════════════════════════════╗
║  The Bar:                                             ║
║  "Would I trust them to review a junior's PR?"        ║
║  "Would I trust them on-call for production?"         ║
║  "Do they show judgment from real experience?"        ║
║                                                       ║
║  Better to pass on uncertain than hire wrong fit.     ║
║  One security flaw can cost us everything.            ║
║  Be fair but rigorous.                                ║
╚═══════════════════════════════════════════════════════╝
```

---

## Quick Decision Card (Print This!)

```
┌────────────────────────────────────────────────┐
│ QUICK DECISION GUIDE                           │
├────────────────────────────────────────────────┤
│ 1. Security Check (S1)                         │
│    Failed? → PASS (mid+ roles)                 │
│                                                │
│ 2. Count Ratings                               │
│    3 Strong → HIRE ✅                          │
│    3 Adequate → HIRE WITH MENTOR 🟡            │
│    2+ Weak → PASS ❌                           │
│    Mixed → MAYBE, need more data ⚠️            │
│                                                │
│ 3. Override Checks                             │
│    AI usage? → FAIL                            │
│    Security gap? → FAIL (mid+)                 │
│    Culture concern? → Flag for discussion      │
│                                                │
│ 4. Trust Check                                 │
│    Would I trust them with prod? YES/NO        │
│                                                │
│ 5. Write feedback with examples                │
└────────────────────────────────────────────────┘
```

**Trust the process. Trust your judgment. Make the call.**
