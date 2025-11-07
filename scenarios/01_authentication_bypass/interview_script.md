# Interview Script: Authentication Bypass

## Scenario Overview
- **Difficulty:** Easy
- **Time:** 10-12 minutes
- **Tests:** Security awareness, production readiness thinking

## Context to Give Candidate
"We used AI to help write an endpoint for updating user email addresses. Take a look at this code and tell me what you think."

---

## Opening (Let them lead first)

**Show the code** (either Python or TypeScript based on their preference)

**Wait 30-60 seconds** for them to review

**Then ask:** "What's your initial reaction?"

---

## If They Spot Authentication Issue Immediately ✅

**Follow-up Questions:**
1. "Great catch. Can you explain the attack vector?"
   - Listen for: IDOR, account takeover, password reset abuse
   
2. "How would you fix it?"
   - Listen for: JWT/OAuth, session-based auth, middleware
   
3. "What else concerns you about this flow?"
   - Listen for: email verification, audit logging, rate limiting

**What to probe:**
- "Walk me through exactly what an attacker could do"
- "What's the difference between authentication and authorization here?"
- "After we add auth, what other security concerns remain?"

---

## If They DON'T Spot Authentication Issue 🚨

**Gentle hint:** "Let's think about who can call this endpoint..."

*Still nothing?*

**More direct:** "If I know your user ID, can I change your email address?"

**Watch their reaction:**
- Should have "oh shit" moment
- If still confused, this is a major red flag

**Then probe:** "What could an attacker do with this?"
- Want to hear: Take over account → request password reset to new email

---

## Digging Deeper (Time Permitting)

### On Authentication Implementation:
**Q:** "You mentioned adding JWT auth. Walk me through what that middleware would check."
- Looking for: Token validity, user claim extraction, user_id matching

**Q:** "What if we just required an API key in the header?"
- Looking for: Distinction between authenticating the APP vs. the USER

### On Email Verification:
**Q:** "After we fix auth, should the email change immediately?"
- Looking for: Verification flow, confirmation to old email

**Q:** "What happens if someone changes email but never verifies?"
- Looking for: TTL on unverified changes, reverting, account state

### On Audit Trail:
**Q:** "Why does audit logging matter for email changes specifically?"
- Looking for: Security investigations, compliance (GDPR), account recovery

---

## Common Wrong Answers to Watch For

❌ **"Just check if they're logged in"**
- Too vague - what does "logged in" mean? Cookie? Token?

❌ **"Add user validation"**
- This IS the authentication issue, just renamed

❌ **"Make sure the email format is correct"**
- Focuses on validation, misses security entirely

❌ **"Add rate limiting"**
- Good secondary defense, but doesn't prevent the attack

---

## Red Flags

🚩 Doesn't recognize auth issue even with explicit hints  
🚩 Says "looks fine" or only mentions email validation  
🚩 Can't explain WHY it's a security problem  
🚩 Suggests solutions that don't actually solve it  
🚩 No mention of verification or audit logging when prompted  

---

## Green Flags

✅ Spots IDOR vulnerability in < 30 seconds  
✅ Explains attack clearly: "I can takeover anyone's account"  
✅ Proposes proper auth pattern (JWT, OAuth, session)  
✅ Mentions email verification unprompted  
✅ Brings up audit logging or rate limiting  
✅ Asks questions: "Should old email be notified?"  

---

## Time Management

- **First 2 mins:** Review + initial reaction
- **Next 5 mins:** Discuss authentication fix
- **Next 3 mins:** Explore email verification, logging, other concerns
- **Last 2 mins:** Wrap up or transition to next scenario

If they're strong on auth quickly, use extra time to go deep on verification flow or audit requirements.

---

## Transitioning to Next Scenario

**If they did well:**
"Great security instincts. Let's shift gears and look at a performance problem..."

**If they struggled:**
(Still be professional and give them a chance on next scenario)
"Okay, let's move on to a different type of issue..."

---

## Notes Section (Fill During Interview)

**What they spotted unprompted:**
- [ ] Authentication missing
- [ ] Authorization check needed
- [ ] Email verification flow
- [ ] Audit logging
- [ ] Rate limiting
- [ ] Other: ___________

**Quality of explanations:**
- Clear and specific? Y / N
- Could articulate attack? Y / N
- Proposed valid solution? Y / N

**Overall impression:**
[ ] Strong - Security awareness is solid  
[ ] Adequate - Eventually got there  
[ ] Weak - Struggled even with hints  
