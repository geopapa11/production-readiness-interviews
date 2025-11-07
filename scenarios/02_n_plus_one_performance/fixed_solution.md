# Fixed Solution: N+1 Performance

## Problems Fixed

🔴 **CRITICAL: N+1 Query** - 1 + (orders × items) queries  
🔴 **CRITICAL: No Pagination** - Fetches unlimited data  
🟡 **MEDIUM: App-level Sorting** - Should use database  
🟡 **MEDIUM: No Caching** - Refetches static product data  

## Solution A: Batch Query with Pagination

```python
async def get_user_order_history(
    user_id: str,
    page: int = 1,
    page_size: int = 20
) -> Dict:
    """Fetch paginated orders with efficient product loading"""
    
    skip = (page - 1) * page_size
    
    # ✅ FIX 1: Pagination + sort in database
    orders = await db.orders.find(
        {"user_id": user_id}
    ).sort("created_at", -1).skip(skip).limit(page_size).to_list()
    
    # ✅ FIX 2: Collect all product IDs FIRST
    product_ids = list(set(
        item['product_id'] 
        for order in orders 
        for item in order['items']
    ))
    
    # ✅ FIX 3: Single batch query for all products
    products = await db.products.find(
        {"_id": {"$in": product_ids}}
    ).to_list()
    
    # Create lookup map
    product_map = {p['_id']: p for p in products}
    
    # Enrich orders with product data
    for order in orders:
        order['items_detailed'] = [
            {
                **item,
                **(product_map.get(item['product_id'], {}))
            }
            for item in order['items']
        ]
    
    total_count = await db.orders.count_documents({"user_id": user_id})
    
    return {
        "orders": orders,
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total": total_count,
            "has_more": (skip + page_size) < total_count
        }
    }
```

## Solution B: MongoDB Aggregation Pipeline

```python
# ✅ Single aggregation query joins everything in database
pipeline = [
    {"$match": {"user_id": user_id}},
    {"$sort": {"created_at": -1}},
    {"$skip": skip},
    {"$limit": page_size},
    {"$lookup": {
        "from": "products",
        "localField": "items.product_id",
        "foreignField": "_id",
        "as": "product_details"
    }},
    {"$addFields": {
        "items_detailed": {
            "$map": {
                "input": "$items",
                "as": "item",
                "in": {
                    "$mergeObjects": [
                        "$$item",
                        {
                            "$arrayElemAt": [
                                {"$filter": {
                                    "input": "$product_details",
                                    "as": "prod",
                                    "cond": {"$eq": ["$$prod._id", "$$item.product_id"]}
                                }},
                                0
                            ]
                        }
                    ]
                }
            }
        }
    }}
]
```

## Solution C: Add Caching Layer

```python
# ✅ Cache product data (changes rarely)
async def get_product_cached(product_id: str):
    cache_key = f"product:{product_id}"
    
    # Try cache first
    cached = await redis.get(cache_key)
    if cached:
        return json.loads(cached)
    
    # Cache miss - fetch from DB
    product = await db.products.find_one({"_id": product_id})
    
    # Cache for 1 hour
    await redis.setex(cache_key, 3600, json.dumps(product))
    
    return product

# Use batch fetching + caching
product_ids = list(set(...))
products = await asyncio.gather(*[
    get_product_cached(pid) for pid in product_ids
])
```

## Trade-off Analysis

| Approach | Queries | Complexity | When to Use |
|----------|---------|------------|-------------|
| **Batch Query** | 2 | Low | Simple, works everywhere |
| **Aggregation** | 1 | Medium | MongoDB-specific, most efficient |
| **Caching** | Variable | High | High-read, low-write product data |

## Strong Candidate:
- Identifies N+1 in <30 seconds
- Proposes batch query or aggregation
- Mentions pagination unprompted
- Discusses caching trade-offs (stale data, invalidation)

## Adequate Candidate:
- Sees N+1 with hint about scale
- Proposes one working solution
- Acknowledges pagination when asked

## Weak Candidate:
- Doesn't recognize N+1 pattern
- Suggests "add index" (wrong solution)
- No consideration of scale
