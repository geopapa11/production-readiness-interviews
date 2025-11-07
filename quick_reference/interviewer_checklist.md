# Interviewer Pre-Interview Checklist

## 24 Hours Before Interview

### 1. Review Candidate Background
- [ ] Read resume/LinkedIn
- [ ] Note years of experience
- [ ] Identify relevant technologies mentioned
- [ ] Check for backend/systems experience indicators
- [ ] Review any previous interview feedback (if internal referral)

**Why:** Helps you choose appropriate scenarios and set expectations

---

### 2. Select Scenarios
- [ ] Choose 3 scenarios based on role level (see `interview_combinations.md`)
- [ ] Note planned time allocation:
  - Scenario 1: ___ minutes
  - Scenario 2: ___ minutes
  - Scenario 3: ___ minutes
- [ ] Have backup scenario ready if running short

**Default for general mid-level backend:**
- Scenario 1 (Auth) - 10 min
- Scenario 2 (N+1) - 15 min
- Scenario 5 (Production) - 15 min

---

### 3. Prepare Materials
- [ ] Review chosen scenario files:
  - `broken_python.py` or `broken_typescript.ts`
  - `interview_script.md`
  - `evaluation_guide.md`
  - `fixed_solution.md` (optional reference)
- [ ] Test screen sharing setup
- [ ] Have evaluation guides open in separate window

---

### 4. Setup Environment
- [ ] Test video conferencing link
- [ ] Test screen share
- [ ] Ensure quiet environment
- [ ] Close distracting tabs/apps
- [ ] Have water nearby (45 minutes of talking!)
- [ ] Set up note-taking system (doc, notepad, etc.)

---

## 30 Minutes Before Interview

### 5. Skim Materials One More Time
- [ ] Re-read interview scripts for chosen scenarios
- [ ] Review key issues to watch for
- [ ] Refresh memory on strong/adequate/weak responses

---

### 6. Prepare Note-Taking Template

```
CANDIDATE: [Name]
ROLE: [Position]
DATE: [Date]
SCENARIOS: [Which 3]

=== SCENARIO 1: [Name] ===
Started: [Time]
Spotted unprompted:
-
Needed hints for:
-
Key quotes:
-
Overall: Strong / Adequate / Weak

=== SCENARIO 2: [Name] ===
[Same format]

=== SCENARIO 3: [Name] ===
[Same format]

=== OVERALL IMPRESSION ===
Strengths:
-
Concerns:
-
Recommendation: Hire / Hire with mentoring / Maybe / Pass
```

---

### 7. Mental Preparation
- [ ] Review interview principles:
  - Be conversational, not interrogative
  - Let them lead first
  - Guide, don't reveal
  - Watch for AI usage signs
- [ ] Remind yourself: Goal is to assess judgment, not perfection

---

## Start of Interview (First 2 Minutes)

### 8. Introduction & Set Expectations

**Script:**
```
"Hi [Name], thanks for joining! I'm [Your Name], [Your Role].

Today we'll spend about 45 minutes looking at some code together.
I'll share my screen with some code snippets, and I'd love to get
your thoughts on them. This is conversational - think of it like
a code review with a colleague.

There are no trick questions. We're looking at code that works in
testing but might have issues in production. Feel free to think
out loud, and ask me questions if you need clarification.

Sound good? Any questions before we start?"
```

- [ ] Warm, friendly tone
- [ ] Set expectation: conversational, not quiz
- [ ] Mention: works in testing, production issues
- [ ] Invite questions

---

## During Interview

### 9. For Each Scenario

**Opening:**
- [ ] Share screen with broken code
- [ ] Give brief context (from interview script)
- [ ] **Wait 30-60 seconds** for them to review (don't rush!)
- [ ] Ask: "What's your initial reaction?"

**During Discussion:**
- [ ] Let them talk first before hinting
- [ ] Note what they spot unprompted vs. with hints
- [ ] Capture specific quotes
- [ ] Watch for AI usage red flags:
  - Long pauses before simple questions
  - Documentation-style language
  - Looking off-screen frequently
  - Perfect structured answers
- [ ] Be encouraging when they're on right track
- [ ] Guide with questions, not answers

**Timing Check:**
- [ ] Check clock at scenario start
- [ ] If running long, wrap up and move on
- [ ] Better to complete 2 scenarios well than rush 3

---

### 10. Red Flag Watch List

Note if you observe any of these:

**AI Usage Indicators:**
- [ ] Long pauses before simple questions
- [ ] Answers sound like documentation
- [ ] Can't defend or elaborate on answers
- [ ] Looking away from screen frequently
- [ ] "Connection issues" at convenient times

**Knowledge Gaps:**
- [ ] Says "looks fine" when code has critical issues
- [ ] Can't explain WHY something is wrong
- [ ] Proposes fixes that don't solve the problem
- [ ] No security awareness
- [ ] No production/operational thinking
- [ ] Generic answers without depth

**Positive Signs:**
- [ ] Spots issues quickly
- [ ] Thinks out loud with reasoning
- [ ] Asks clarifying questions
- [ ] Mentions "I've seen this before..."
- [ ] Articulates trade-offs
- [ ] Shows operational thinking unprompted

---

### 11. Time Management

**20 minutes in (halfway):**
- [ ] Where are you? Should be starting scenario 2
- [ ] If behind: Speed up or abbreviate next scenario
- [ ] If ahead: Can go deeper or add scenario

**35 minutes in:**
- [ ] Wrap up current scenario
- [ ] Reserve last 3-5 minutes for their questions

**40 minutes in:**
- [ ] Finish any discussion
- [ ] Transition to wrap-up

---

## Last 3-5 Minutes

### 12. Candidate Questions
- [ ] "What questions do you have for me?"
- [ ] Answer honestly about role, team, culture
- [ ] Be encouraging regardless of performance
- [ ] Give timeline for next steps

**Script:**
```
"Thanks so much for walking through these with me. That's helpful.
Do you have any questions for me about the role or the team?"

[Answer their questions]

"Great! We'll be in touch within [timeframe] about next steps.
Thanks again for your time today!"
```

---

## Immediately After Interview

### 13. Capture Fresh Impressions

**While memory is fresh (do this NOW):**
- [ ] Complete notes on what they spotted/missed
- [ ] Write down specific quotes (good and bad)
- [ ] Note any red flags or strong positives
- [ ] Rate each scenario: Strong / Adequate / Weak
- [ ] Overall impression paragraph

**Key questions to answer:**
- Would I trust them to review a junior's PR?
- Would I trust them on-call for production?
- Do they show pattern recognition from real experience?
- Any critical gaps (security, concurrency, operations)?

---

### 14. Write Feedback (Within 24 Hours)

Use this structure:

```
RECOMMENDATION: [Hire / Hire with mentoring / Maybe / Pass]

SUMMARY (1-2 sentences):
[Quick overall assessment]

STRENGTHS (2-3 bullet points with examples):
- Immediately spotted auth bypass, explained IDOR attack clearly
- Articulated trade-offs between optimistic and pessimistic locking
- [etc]

CONCERNS (2-3 bullet points with examples):
- Missed N+1 issue even with "calculate queries" prompt
- No mention of logging or observability until asked
- [etc]

SCENARIO BREAKDOWN:
Scenario 1 (Auth): [Performance + key moments]
Scenario 2 (N+1): [Performance + key moments]
Scenario 3 (?): [Performance + key moments]

DETAILS:
[Any additional context, red flags, or notes for hiring team]
```

- [ ] Feedback written
- [ ] Submitted to hiring system
- [ ] Informed recruiter/hiring manager

---

## Common Pitfalls to Avoid

### ❌ Not Preparing
- Trying to wing it without reviewing scenarios
- Not testing screen share
- Not managing time

**Fix:** Use this checklist!

---

### ❌ Revealing Answers
- "This has an IDOR vulnerability"
- "You missed the race condition"

**Fix:** Guide with questions instead:
- "Who can call this endpoint?"
- "What if two users do this at the same time?"

---

### ❌ Moving Too Fast
- Not giving candidate time to review code
- Jumping to next scenario when they're still processing
- Rushing because of time pressure

**Fix:**
- 30-60 second silence for initial review
- Ask "What else?" before moving on
- Better to do 2 scenarios well than 3 rushed

---

### ❌ Being Too Soft or Too Hard
- Too soft: Accepting surface answers without depth
- Too hard: Making them feel interrogated

**Fix:** Conversational but rigorous:
- "That's interesting - can you elaborate?"
- "Walk me through that..."
- "What else concerns you?"

---

### ❌ Not Adapting
- Sticking to plan when candidate is clearly strong/weak
- Same time for each scenario regardless of signal

**Fix:**
- Strong? Push harder, add challenge
- Weak? Gather data points, may abbreviate
- Clear signal after 2? Adjust accordingly

---

### ❌ Poor Note-Taking
- Relying on memory
- Not capturing specific examples
- Only noting negatives, forgetting positives

**Fix:**
- Take notes during interview
- Capture quotes verbatim
- Note both strengths and concerns

---

## Emergency Situations

### Candidate is Completely Wrong Level
**Signs:** Frontend engineer, no backend experience at all

**Action:**
- Acknowledge professionally: "It seems like there might be a mismatch..."
- Cut interview short (save their time and yours)
- Note for recruiter to screen better

---

### Clear AI Usage Detected
**Signs:** Multiple red flags (long pauses, doc-style answers, can't elaborate)

**Action:**
- Use rapid-fire follow-ups to test
- Go verbal instead of written
- If confirmed: Note in feedback, likely fail
- Still be professional and respectful

---

### Technical Issues
**Signs:** Screen share breaks, audio cuts out repeatedly

**Action:**
- Try backup method (share different way, phone call)
- If unfixable: "Let's reschedule for better connection"
- Don't penalize candidate for tech issues

---

### Candidate is Very Nervous
**Signs:** Apologizing, second-guessing correct answers, asking "is that right?"

**Action:**
- Slow down, be more encouraging
- Confirm when they're correct: "Yes, exactly!"
- Judge on eventual quality, not initial speed
- Give benefit of doubt

---

## Final Reminders

### What We're Assessing:
✅ Judgment and critical thinking
✅ Pattern recognition from real experience
✅ Production/operational mindset
✅ Security awareness
✅ Ability to articulate reasoning

### What We're NOT Assessing:
❌ Perfect syntax knowledge
❌ Memorized algorithms
❌ Ability to code under pressure
❌ Speed of initial response

### The Bar:
- **Senior:** Should spot most issues independently, show deep experience
- **Mid-level:** Should identify major issues with prompting, solid fundamentals
- **Security:** Zero tolerance for gaps in security awareness at mid+ level

### Trust Your Judgment:
- If something feels off, probe deeper
- If you're impressed, push them harder to find ceiling
- Combination of data + gut feel is powerful

### Be Fair But Rigorous:
- We need great engineers for production systems
- One security flaw or race condition can cost us dearly
- Better to pass on uncertain than hire wrong fit

---

## Post-Interview Self-Reflection

After interview, ask yourself:

- [ ] Did I let them talk first, or did I lead them?
- [ ] Did I guide with questions or reveal answers?
- [ ] Did I adapt based on their performance?
- [ ] Did I capture enough specific examples?
- [ ] Am I confident in my assessment?
- [ ] Was I fair given their experience level?
- [ ] Did I watch for AI usage signs?

**Continuous improvement:** What would I do differently next time?

---

## Quick Reference Card (Print/Bookmark)

```
PRE-INTERVIEW:
☐ Review background → Choose 3 scenarios
☐ Prep materials → Test setup → Make notes template

DURING:
☐ Set expectations (conversational, production issues)
☐ Give 30-60s to review before asking
☐ Let them lead → Guide with questions
☐ Note: unprompted vs prompted vs missed
☐ Watch for AI red flags
☐ Adapt based on performance

POST:
☐ Immediate notes (quotes, specific examples)
☐ Rate each scenario: Strong/Adequate/Weak
☐ Write feedback within 24hrs
☐ Submit recommendation

REMEMBER:
✅ Judgment > Syntax
✅ Conversational > Interrogative
✅ Depth on 2 > Rushed 3
✅ Guide > Reveal
✅ Fair but rigorous
```

---

**You're ready! Trust the process, trust your judgment, and good luck with the interview!**
