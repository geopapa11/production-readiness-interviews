# Interview Script: N+1 Performance Problem

## Context
"This code fetches a user's order history with product details. It works fine in testing. What concerns do you have about production?"

## Key Issues
1. **N+1 Query Problem** - One query for orders, then one per product
2. **No Pagination** - Fetches ALL orders at once
3. **Sorting in App** - Should sort in database
4. **No Caching** - Product data fetched every time

## If They Spot N+1 Immediately ✅
- "How many database queries does this make?"
- "How would you fix it?"
- "What's the trade-off between your solutions?"

## If They DON'T Spot It 🚨
- "User has 100 orders with 5 items each. How many queries?"
- Calculate: 1 + (100 × 5) = 501 queries
- "What happens to response time? Database connections?"

## Strong Candidate Proposes:
**Option A: Batch Query**
```python
# Collect all product IDs
product_ids = [item['product_id'] for order in orders for item in order['items']]
# Fetch all at once
products = await db.products.find({"_id": {"$in": product_ids}})
```

**Option B: Aggregation Pipeline**
```python
# Use $lookup to join in database
pipeline = [
    {"$match": {"user_id": user_id}},
    {"$lookup": {
        "from": "products",
        "localField": "items.product_id",
        "foreignField": "_id",
        "as": "product_details"
    }}
]
```

## Deep Dive Questions:
- "100 orders is one thing. What if user has 10,000 orders?" → Pagination
- "Product data probably doesn't change often. Optimization?" → Caching
- "If we cache products, what's the downside?" → Stale prices, invalidation complexity
- "Why sort in database vs app?" → Indexes, memory efficiency

## Red Flags:
- Suggests "add an index" (doesn't solve N+1)
- "Just increase connection pool" (treats symptom)
- Can't calculate query count even with help
- No mention of pagination for large datasets

## Time: 15 minutes
