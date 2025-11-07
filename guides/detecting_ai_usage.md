# Detecting AI Usage During Interviews

## Purpose
This framework helps identify when candidates are relying on AI assistance (ChatGPT, Claude, Copilot, etc.) during the interview rather than demonstrating their own knowledge.

**Important:** We're not against AI tools in general - engineers use them daily. But interviews should assess the candidate's judgment, experience, and critical thinking, not the AI's.

---

## Why This Matters

### The Problem:
- AI can generate plausible-sounding answers
- AI answers often lack nuance from real experience
- We need to assess the candidate's judgment, not ChatGPT's
- Real production work requires independent thinking, especially in incidents

### What We're Testing:
- ✅ Can they think critically about AI-generated code?
- ✅ Do they have pattern recognition from real experience?
- ✅ Can they make judgment calls under pressure?
- ❌ Can they copy-paste from ChatGPT?

---

## Red Flags: Patterns of AI Usage

### 🚩 Timing Anomalies

**Pattern 1: Long pauses before simple questions**
```
You: "What concerns you about this code?"
[15-20 second pause]
Candidate: [Suddenly detailed, structured answer]
```

**Why suspicious:** Typing into ChatGPT takes time. Simple questions shouldn't need that long.

**False positive check:** Some people think before speaking. But combined with other flags, it's concerning.

---

**Pattern 2: Fast responses on complex code, slow on simple follow-ups**
```
You: "Review this 50-line function" [shares screen]
[5 seconds later]
Candidate: "I see race conditions, missing validation, no error handling..."

You: "Okay, explain the race condition"
[20 second pause]
Candidate: [Generic answer]
```

**Why suspicious:** Can't read and analyze 50 lines in 5 seconds. But asking AI "analyze this code" gives quick results. Follow-up requires re-prompting AI.

---

### 🚩 Language Patterns

**Pattern 3: Sounds like documentation**
```
"This implementation demonstrates a lack of idempotency measures,
which could lead to duplicate processing in the event of network
timeouts or client-side retry logic."
```

**Why suspicious:**
- Overly formal for spoken conversation
- Uses phrases like "demonstrates", "in the event of"
- Sounds written, not spoken
- Lacks personal experience markers ("I've seen", "In my experience")

**Contrast with authentic:**
```
"Oh, if the request times out, the client might retry.
Without idempotency, you'd charge the customer twice.
I've debugged this exact issue before."
```

---

**Pattern 4: Structured lists without prompting**
```
Candidate: "The issues I see are:
1. Authentication is missing
2. No authorization check
3. Missing email verification
4. No audit logging
5. No rate limiting"
```

**Why suspicious:** People don't naturally speak in numbered lists. AI loves numbered lists.

**Contrast with authentic:**
```
"First thing I notice is there's no authentication - anyone can call this.
Oh, and even with auth, there's no check that you're updating your own email.
[Pause] You'd also want to verify the email..."
```

---

**Pattern 5: Answers that exactly match common AI output format**
```
"There are several considerations here:

**Security Implications:**
[detailed paragraph]

**Performance Concerns:**
[detailed paragraph]

**Best Practices:**
[detailed paragraph]"
```

**Why suspicious:** Markdown formatting in speech. AI uses this structure. Humans don't talk like this.

---

### 🚩 Knowledge Gaps

**Pattern 6: Surface-level knowledge without depth**
```
You: "How would you fix the race condition?"
Candidate: "Use optimistic locking"

You: "Walk me through how that works"
Candidate: [Long pause] "Well... you use version numbers..."

You: "What happens if two requests have the same version?"
Candidate: [Long pause] "Uh... one fails?"

You: "Then what?"
Candidate: [Struggles]
```

**Why suspicious:** AI gives high-level solutions without implementation details. Real experience includes the messy details.

---

**Pattern 7: Can't defend or explain decisions**
```
You: "You mentioned using pessimistic locking. Why not optimistic?"
Candidate: [Pause] "Pessimistic locking is more reliable"

You: "But it reduces throughput. Is that acceptable here?"
Candidate: [Pause] "Well, it depends..."

You: "On what?"
Candidate: [Struggles to articulate]
```

**Why suspicious:** AI gives generic advice. Real experience includes understanding trade-offs and context.

---

**Pattern 8: Missing practical experience markers**

Real experience sounds like:
- "I debugged this exact issue last year when..."
- "We tried that approach but ran into..."
- "In production, what usually happens is..."
- "The tricky part I've found is..."

AI answers lack:
- Specific anecdotes
- Lessons learned from failures
- War stories
- "Yeah, that bit me once..."

---

### 🚩 Behavioral Signs

**Pattern 9: Looking away from screen frequently**
- Eyes tracking side-to-side (reading second monitor)
- Looking down (at phone/laptop)
- Positioned so you can't see their hands

**Why suspicious:** Typing into AI or reading results

**Note:** Some people just think while looking away. Combine with other signals.

---

**Pattern 10: Audio cutting out or "connection issues" at convenient times**
```
You: "Explain why this is vulnerable"
Candidate: "Let me think... [audio cuts out for 15 seconds] ...sorry, connection issue.
So the vulnerability is..."
```

**Why suspicious:** Muting while querying AI

---

**Pattern 11: Overly perfect answers with no hesitation**

Real experts:
- Sometimes say "hmm" or "let me think"
- Occasionally correct themselves
- Show thought process
- Admit when unsure

AI-assisted:
- Always confident
- No self-correction
- No "I'd need to double-check..." moments
- Too polished for verbal communication

---

## Testing Techniques

### Technique 1: Rapid-Fire Follow-Ups

**Approach:**
```
Candidate: "This needs idempotency"
You: "Why?"
Candidate: [explains]
You: "Show me how"
Candidate: [describes]
You: "What if the database fails after payment?"
Candidate: [answers]
You: "How would you test that?"
```

**Goal:** AI needs to be re-prompted each time. Rapid follow-ups make this difficult.

---

### Technique 2: Ask for Specific Details

**Instead of:** "How would you fix this?"
**Ask:** "Walk me through the exact database query you'd write"

**Instead of:** "This has a race condition"
**Ask:** "Show me the timeline of two concurrent requests, line by line"

AI gives abstractions. Real knowledge includes specific details.

---

### Technique 3: Challenge Their Answers

**Approach:**
```
Candidate: "Use optimistic locking"
You: "That won't work because [intentionally wrong reason]"
```

**Real expert:** "Actually, that's not quite right. Optimistic locking..."
**AI-assisted:** [Pause while re-prompting AI] "You're right, that's a concern..."

Real experts can defend their answers immediately.

---

### Technique 4: Ask About Edge Cases

**Approach:**
```
Candidate: [Proposes solution]
You: "What if there are 1000 concurrent users?"
You: "What if the database is in read-only mode?"
You: "What if this runs during a deployment?"
```

AI gives happy-path solutions. Real experience anticipates edge cases.

---

### Technique 5: Request Alternative Approaches

**Approach:**
```
You: "You mentioned approach A. What's another way?"
Candidate: [Gives approach B]
You: "Which would you choose and why?"
```

**Real expert:** Immediately compares trade-offs from experience
**AI-assisted:** Long pause, then generic "it depends" without specifics

---

### Technique 6: Verbal Over Written

**Approach:**
- Keep conversation fast-paced
- Ask for verbal explanations, not "I'll type it in chat"
- Share screen with code, don't send links (harder to copy-paste to AI)

**Why effective:** AI requires typing and reading. Verbal is harder to fake.

---

### Technique 7: Contextual Questions

**Approach:**
```
Candidate: "Need to handle timeouts"
You: "How have YOU handled timeouts in past projects?"
You: "What went wrong the first time you implemented this?"
You: "Tell me about a production incident where this mattered"
```

**Real experience:** Specific stories, lessons learned, scars from battle
**AI:** Generic best practices, no personal anecdotes

---

## What To Do If You Suspect AI Usage

### During Interview:

**Option 1: Test with rapid follow-ups**
- Speed up questioning
- Ask for specific details
- Challenge their answers
- Make it hard to query AI

**Option 2: Direct observation request**
- "Can you turn on your camera and share full screen?"
- "Let's do this next part verbally - think out loud as you review"

**Option 3: Switch to live coding**
- "Let's jump into a code editor together"
- "Walk me through writing the fix in real-time"
- AI is less helpful when you need to code live

---

### After Interview:

**Red flag checklist:**
- [ ] Long pauses before simple questions
- [ ] Answers sound like documentation
- [ ] Can't explain beyond surface level
- [ ] No personal experience markers
- [ ] Looking off-screen frequently
- [ ] Perfect answers with no thought process
- [ ] Struggles with rapid follow-ups

**If 3+ red flags:** Likely AI-assisted

**Action:**
1. Note specific examples in feedback
2. Discuss with interview team
3. Consider additional evaluation (live pairing, take-home with follow-up)
4. Or simply pass - interview integrity matters

---

## False Positives to Watch For

### Not every red flag means AI usage:

**Nervousness:**
- Long pauses can mean thinking under pressure
- Formal language might be interview anxiety
- Looking away might be how they think

**Communication style:**
- Some people naturally speak formally
- Some people organize thoughts in lists
- ESL speakers might use more formal English

**Knowledge gaps:**
- Junior engineers might know concepts but not details
- Domain gaps don't mean AI usage
- Can't know everything

---

## Decision Framework

### Clear AI Usage → Automatic Fail
**Evidence:**
- Multiple timing/language/behavioral flags
- Can't answer rapid follow-ups
- No depth when pressed
- Caught looking at second screen/typing

**Action:** End interview professionally, mark as fail, note concerns

---

### Suspicious But Uncertain → Additional Testing
**Evidence:**
- Some flags but not definitive
- Good answers but feels "off"
- Inconsistent performance

**Action:**
- Use testing techniques to clarify
- Speed up questioning pace
- Ask for specific war stories
- Consider additional round

---

### Different Communication Style → Not AI
**Evidence:**
- Formal speech but can defend answers
- Thinks before speaking but has depth
- Structured responses but with personal experience
- Can handle rapid follow-ups

**Action:** Continue normal interview, don't penalize communication style

---

## Best Practices for AI-Resistant Interviews

### 1. Fast-Paced Dialogue
- Keep questions coming
- Don't leave long gaps
- Make it conversational

### 2. Verbal Over Written
- "Tell me" not "Type it"
- Screen share over chat messages
- Live discussion over async

### 3. Depth Over Breadth
- Better to go deep on one topic
- Keep asking "why" and "how"
- Make them defend every answer

### 4. Experience-Based Questions
- "Tell me about a time..."
- "What have you built that..."
- "Walk me through debugging..."

### 5. Live Problem Solving
- Share screen with new code mid-interview
- Ask them to trace execution
- Request real-time analysis

---

## Remember

### Our Goal:
Assess the candidate's judgment and experience, not catch them cheating.

### The Balance:
- Be fair: Nervousness and communication styles vary
- Be rigorous: We need to trust they can operate independently
- Be respectful: End interview professionally regardless

### The Test:
Could this person:
- Review a junior's PR without AI?
- Debug production incident at 3 AM?
- Make architecture decisions independently?
- Teach others from their experience?

If AI-assisted in interview → Answer is probably no.

---

## Example: Distinguishing AI vs Nervousness

### Scenario: Long pause before answering

**AI-Assisted Pattern:**
```
[15 second pause - no visible thinking, just waiting]
Then: Perfect, structured answer that sounds written
Can't go deeper when asked
Multiple pauses at same points
```

**Nervous But Authentic:**
```
[15 second pause - visible thinking, "hmm", "let me see"]
Then: Conversational answer with some self-correction
Can elaborate when asked
Gets more comfortable as interview progresses
```

**Action:** Give benefit of doubt initially. Test with rapid follow-ups. Nervousness improves with rapport; AI usage doesn't.

---

## If You Must Ask Directly

**Professional approach:**
```
"I want to make sure we're assessing your independent judgment.
For the rest of the interview, please don't use any external
tools or references. Just your own knowledge and experience.
Does that work for you?"
```

**Don't:** Accuse them directly
**Do:** Set expectations clearly

Most honest candidates will appreciate the clarity. Those using AI will either:
- Stop and struggle (revealing gap)
- Continue and be more obvious (easier to catch)
- Admit they need tools (disqualifying for judgment assessment)

---

## Final Thought

The best defense against AI-assisted interviews is **good interview design**.

This framework's scenarios are designed to be AI-resistant because they require:
- Real-time analysis
- Rapid dialogue
- Depth of explanation
- Pattern recognition from experience
- Judgment calls with trade-offs

AI can help with facts. It can't replace judgment born from production scars.

**Trust your instincts. If something feels off, it probably is.**
