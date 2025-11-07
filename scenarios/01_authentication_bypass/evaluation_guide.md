# Evaluation Guide: Authentication Bypass

## Quick Reference

| Response Quality | Auth Issue | Attack Explanation | Fix Proposal | Verification Flow |
|-----------------|------------|-------------------|--------------|-------------------|
| **Strong** | Spotted <30s | Clear IDOR/takeover | Proper auth+authz | Mentioned unprompted |
| **Adequate** | With light hint | Eventually explained | Basic but correct | When asked |
| **Weak** | Missed with hints | Vague/incorrect | Doesn't solve it | No consideration |

---

## Overall Assessment Matrix

### STRONG PASS ✅
- Spotted auth issue <30 seconds
- Explained attack vector clearly (IDOR → password reset → takeover)
- Proposed proper auth + authz solution
- Mentioned email verification unprompted OR quickly when prompted
- Brought up audit logging or rate limiting
- Clear communication throughout

**Recommendation:** Hire with confidence - has strong security instincts

---

### ADEQUATE PASS 🟡
- Found auth issue with light prompting
- Explained attack when walked through it
- Proposed basic but correct fix
- Understood verification importance when asked
- Communication was adequate if not polished

**Recommendation:** Hire but may need mentoring on production security practices

---

### MAYBE ⚠️
- Eventually saw auth issue but took significant hints
- Struggled to explain attack clearly
- Proposed fix that might work but shows gaps
- No mention of verification or logging

**Recommendation:** Test on next scenario to see if this was nervousness or actual gap

---

### FAIL ❌
- Didn't recognize auth issue even with explicit hints
- Said "looks fine" or focused only on minor issues
- Couldn't explain why it's a security problem
- Proposed fixes that don't solve the vulnerability
- No security instincts whatsoever

**Recommendation:** Do not hire for senior backend role - critical security knowledge gap

---

## Scoring Notes

**This is an EASY scenario** - any mid-to-senior backend engineer should spot the auth issue quickly. If they struggle here, they'll likely struggle with more complex scenarios.

**Use this as a baseline:** Their performance here sets expectations for the rest of the interview.
