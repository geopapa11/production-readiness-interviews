# Evaluation Guide: N+1 Performance

## Quick Assessment

**STRONG PASS ✅**
- Identifies N+1 within 30 seconds
- Can calculate query count (1 + orders × items)
- Proposes batch query or aggregation
- Mentions pagination and caching

**ADEQUATE PASS 🟡**
- Recognizes N+1 with "100 orders, 5 items each" prompt
- Proposes basic fix (batch or join)
- Understands the performance impact

**FAIL ❌**
- Can't identify N+1 even with explicit calculation
- Suggests "add index" or "increase connections"
- No understanding of scale implications

## Key Quotes to Listen For

**Strong:** "This will do one query per product - classic N+1 problem. With 100 orders and 5 items each, that's 501 database queries."

**Weak:** "It looks fine. Maybe we need a faster database?"

## This tests: Database fundamentals and scale thinking
**For mid-to-senior backend:** Should spot immediately. N+1 is a classic problem.
