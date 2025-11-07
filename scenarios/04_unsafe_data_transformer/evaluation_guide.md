# Evaluation Guide: Unsafe Data Transformer

## Quick Reference

| Response Quality | Null Handling | API Error | Type Safety | Defensive Thinking | Questions Assumptions |
|-----------------|---------------|-----------|-------------|-------------------|----------------------|
| **Strong** | Spotted immediately | Mentioned unprompted | Knows NaN danger | "Real data is messy" | Wants to see API responses |
| **Adequate** | With light hints | When asked | Basic awareness | Some caution | Eventually questions |
| **Weak** | Can't see issue | No consideration | "It'll be fine" | Trusts blindly | "API docs say so" |

---

## Overall Assessment Matrix

### STRONG PASS ✅
- Within 60 seconds: "What if company is null?"
- Immediately identifies nested null danger: `company.name` crashes if `company` is null
- Mentions API error handling unprompted
- Identifies type conversion dangers (NaN from "N/A")
- Says "I'd want to see actual API responses before trusting this"
- Proposes defensive programming approach
- Questions destructive upsert behavior
- Shows pattern recognition from integration experience

**Recommendation:** Has real integration experience - knows real-world data is messy

---

### ADEQUATE PASS 🟡
- Recognizes null issues when prompted about individuals without companies
- Proposes basic error handling (try/catch)
- Understands data validation is needed
- Eventually sees the type conversion problem
- Can explain what defensive programming means

**Recommendation:** Solid fundamentals, may need mentoring on production integration patterns

---

### MAYBE ⚠️
- Takes significant prompting to see null issues
- Only focuses on obvious problems (API errors) but misses data validation
- Says "just add null checks" without thinking through what values to use
- Doesn't question the assumptions in the code
- No mention of logging or observability

**Recommendation:** Test on another scenario - may lack integration experience

---

### FAIL ❌
- Says "looks fine" or "types will catch this"
- When told company can be null: "Just check if it exists" (but doesn't see nested issue)
- Trusts TypeScript interfaces or API documentation blindly
- Says "the API wouldn't send bad data"
- Proposes wrapping entire function in try/catch and ignoring errors
- No understanding of defensive programming
- Can't articulate why integrations are different from internal code

**Recommendation:** Dangerous for integration work - will ship brittle code that crashes in production

---

## Key Quotes to Listen For

### Strong Responses:
- "What if company is null for individual customers? This will throw TypeError"
- "I'd want to see real API responses - documentation lies"
- "parseFloat of 'N/A' gives NaN, which corrupts the database"
- "This overwrites everything - what if we have local fields?"
- "No error handling for API timeouts or rate limits"
- "Real-world data is messy - need defensive programming"

### Adequate Responses:
- "Need to handle null values"
- "Should wrap the API call in try/catch"
- "Type conversion might fail"
- "Need validation before writing to database"

### Weak Responses:
- "Looks fine to me"
- "The TypeScript types will catch this"
- "The API documentation says these fields exist"
- "Just add some null checks"
- "We should test it" (without seeing the issues)

---

## Probing Questions & What to Listen For

### Q: "Would you ship this?"
**Strong:** "No - too many assumptions about data shape"
**Weak:** "Yes, looks good" or "After testing"

### Q: "What if customer is an individual without a company?"
**Strong:** Immediately traces: `crm_data["company"]` is null → `null["name"]` → TypeError → sync crashes
**Weak:** "Just check if company exists" (doesn't see the nested access)

### Q: "CRM sends lifetimeValue as 'N/A' for prospects. What happens?"
**Strong:** "parseFloat('N/A') returns NaN, which gets written to database and corrupts reporting"
**Weak:** "I'd validate it" (without specific concern)

### Q: "How would you make this production-ready?"
**Strong:** Defensive extraction, validation layer, error handling, logging, retries, monitoring
**Weak:** "Add try/catch" or "Test it more"

---

## Scoring Notes

**This is a MEDIUM-HARD scenario** - Requires experience with third-party integrations to recognize the patterns.

**For senior engineers:** Should immediately question assumptions and want to see real API responses

**For mid-level engineers:** Should recognize null dangers when prompted, propose basic defensive approach

**Critical gap:** Trusting external data blindly is dangerous - this tests whether they've learned that lesson

---

## This Tests:
- Defensive programming instincts
- Experience with messy real-world data
- Understanding that documentation != reality
- Null/undefined handling in nested structures
- Type coercion dangers
- API error handling
- Data validation before persistence
