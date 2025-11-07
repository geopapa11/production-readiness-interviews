# Engineering Interview Scenarios

## Purpose
This is a technical interview framework designed to assess mid-to-senior backend engineers' ability to **validate AI-generated code** and identify production issues. 

The goal is NOT to test if they can write perfect algorithms, but whether they have the judgment, experience, and critical thinking to catch dangerous mistakes before they reach production.

## Philosophy

**We're testing:**
- ✅ Can they spot security vulnerabilities, race conditions, and scalability issues?
- ✅ Do they think about production implications (error handling, logging, edge cases)?
- ✅ Can they articulate trade-offs and defend technical decisions?
- ✅ Do they question assumptions in AI-generated code?

**We're NOT testing:**
- ❌ Can they write perfect algorithms from scratch
- ❌ Do they memorize syntax
- ❌ Can they solve Leetcode problems

## Why These Scenarios Work

Each scenario presents code that "works" in testing but has critical flaws. This tests whether candidates:
1. Have the pattern recognition from real experience
2. Think defensively about edge cases
3. Consider production operational concerns
4. Can explain their reasoning under questioning

**AI-resistant design:** The rapid dialogue format and need for deep explanation makes it impractical to rely on AI tools during the interview.

## Interview Structure

**Duration:** 45 minutes  
**Format:** Screen-share code review + rapid Q&A  
**Scenarios:** Pick 3 of 5 based on role focus

### Recommended Combinations:

**Option A - Balanced Coverage (General Backend):**
- Scenario 1: Authentication Bypass (10 min)
- Scenario 2: N+1 Performance (15 min)
- Scenario 5: Production-Unready Payment (15 min)
- Buffer (5 min)

**Option B - System Design Focus:**
- Scenario 2: N+1 Performance (15 min)
- Scenario 3: Race Condition (20 min)
- Scenario 4: Data Validation (10 min)

**Option C - Production Ops Focus:**
- Scenario 1: Authentication (10 min)
- Scenario 3: Race Condition (15 min)
- Scenario 5: Production-Unready (15 min)
- Buffer (5 min)

## Directory Structure

```
engineering-interview-scenarios/
├── README.md                          ← You are here
├── scenarios/
│   ├── 01_authentication_bypass/      ← Security awareness
│   ├── 02_n_plus_one_performance/     ← Database & scale
│   ├── 03_race_condition/             ← Concurrency
│   ├── 04_unsafe_data_transformer/    ← Data validation
│   └── 05_production_unready/         ← Operational maturity
├── guides/
│   ├── scoring_rubric.md             ← Overall decision framework
│   ├── detecting_ai_usage.md         ← Red flags during interview
│   └── interview_combinations.md     ← How to mix scenarios
└── quick_reference/
    ├── interviewer_checklist.md      ← Pre-interview prep
    └── decision_flowchart.md          ← Pass/Maybe/No criteria
```

## How to Use This Kit

### Before the Interview:
1. Read `quick_reference/interviewer_checklist.md`
2. Choose 3 scenarios based on role requirements
3. Review each scenario's `interview_script.md`
4. Have `evaluation_guide.md` open for reference

### During the Interview (45 min):
1. **[2 min]** Brief intro and set expectations
2. **[40 min]** Walk through 3 scenarios:
   - Share screen with broken code
   - Ask open-ended question: "What do you think?"
   - Follow script based on their responses
   - Dig deeper with follow-ups
3. **[3 min]** Their questions + next steps

### After the Interview:
1. Compare their responses to `evaluation_guide.md`
2. Use `guides/scoring_rubric.md` for final decision
3. Check `guides/detecting_ai_usage.md` if you had suspicions

## Key Principles

### 1. Conversational, Not Interrogative
❌ "What's wrong with line 47?"  
✅ "I'm concerned about this endpoint - what do you think?"

### 2. Let Them Lead First
Give them 30-60 seconds to review before you ask anything. See what they notice naturally.

### 3. Guide, Don't Reveal
If they miss something critical:
- ❌ "This has an IDOR vulnerability"
- ✅ "Who can call this endpoint? What if I know your user ID?"

### 4. Depth Over Breadth
Better to thoroughly explore 2 scenarios than superficially touch 5.

### 5. Watch for Red Flags
- Long pauses before simple questions
- Looking off-screen frequently
- Answers sound like documentation
- Can't defend decisions when challenged

## Scoring Framework

Each scenario tests 5 dimensions:
1. **Debugging Instinct** (Can they spot issues?)
2. **System Thinking** (Do they consider scale, concurrency, failures?)
3. **Code Quality Judgment** (Production-ready vs. "works in testing"?)
4. **Production Readiness** (Logging, monitoring, error handling?)
5. **Communication** (Can they explain clearly?)

### Decision Criteria:

**PASS:**
- Spots critical issues (security, race conditions) with minimal hints
- Articulates trade-offs, not just solutions
- Thinks about production operational concerns
- Clear communication even if slightly nervous

**MAYBE:**
- Eventually identifies issues with guidance
- Strong in some areas, weak in others
- Needs validation on specific concerns

**NO:**
- Misses critical issues even with explicit hints
- Only focuses on minor issues (formatting, etc.)
- Can't explain WHY something is wrong
- No production instincts (logging, error handling, etc.)

**Override:** Lack of security awareness is automatic NO for senior roles.

## Tips for Success

1. **Practice the scripts** - The first time feels awkward, the third time feels natural
2. **Calibrate with team** - Have multiple people interview same candidate recording to align on scoring
3. **Take notes** - Write down specific quotes for justification
4. **Trust your gut** - If something feels off, dig deeper
5. **Be fair to nervous candidates** - Slow != wrong, look for depth of reasoning

## What Makes This Different

Traditional coding interviews test: "Can you write this algorithm?"  
This framework tests: "Would I trust you to review a junior engineer's PR?"

For mid-to-senior engineers, the second question matters more.

## Questions or Feedback?

This is a living framework. If you:
- Find scenarios that don't work well
- Discover better follow-up questions
- Notice patterns in candidate responses

Update this kit and share with the team!

---

**Remember:** We're hiring people who will own production systems. One security flaw or race condition can cost us dearly. It's better to pass on someone uncertain than hire someone who ships vulnerable code confidently.
