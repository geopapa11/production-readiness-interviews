# Scenario 3: Race Condition Time Bomb

**Difficulty:** Medium-Hard  
**Time:** 15 minutes  
**Tests:** Concurrency understanding, debugging instinct

## Context
"Inventory management for processing orders. Works in testing. What could go wrong with multiple concurrent users?"

---

## Key Issues

🔴 **CRITICAL: Race Condition**
- Check-then-act pattern (read stock → update stock)
- Two concurrent orders can oversell
- Classic TOCTOU (Time Of Check, Time Of Use) bug

🔴 **CRITICAL: No Transaction/Atomicity**
- Fails mid-loop = inconsistent state
- Some inventory reduced, some not

🟡 **MEDIUM: No Idempotency**
- Retry = inventory reduced twice
- Critical for payment integrations

---

## Interview Script

### Opening
"Multiple users ordering simultaneously. What could go wrong?"

### If They Mention Race Condition:
✅ "Walk me through the timeline of two users ordering the same item"
- Have them trace the check-then-act pattern
- "How would you fix it?"

### If They Don't:
🚨 "One item in stock. User A and User B both order it. Walk through line by line."
```
User A: Read stock → 1
User B: Read stock → 1  ← Both see available!
User A: Write stock → 0
User B: Write stock → -1  ← Oversold!
```
"What just happened?"

### Digging Deeper:
- "How would you fix the race condition?"
  - Listen for: atomic operations, optimistic locking, pessimistic locking, transactions
- "Optimistic vs pessimistic locking - when would you use each?"
- "If crashes halfway, what's the database state?" (transactions)
- "Client retries - double charge?" (idempotency)

---

## Fixed Solution (Conceptual)

### Option A: Atomic Decrement (Recommended)
```python
# Single atomic operation - no race condition possible
result = await db.products.update_one(
    {
        "_id": product_id,
        "stock": {"$gte": quantity}  # Only update if enough stock
    },
    {"$inc": {"stock": -quantity}}  # Atomic decrement
)

if result.modified_count == 0:
    # Either not found or insufficient stock
    product = await db.products.find_one({"_id": product_id})
    if not product:
        return "product_not_found"
    else:
        return "insufficient_stock"
```

### Option B: Optimistic Locking
```python
# Read with version
product = await db.products.find_one({"_id": product_id})
current_version = product['version']

# Update only if version hasn't changed
result = await db.products.update_one(
    {
        "_id": product_id,
        "version": current_version,
        "stock": {"$gte": quantity}
    },
    {
        "$inc": {"stock": -quantity, "version": 1}
    }
)

if result.modified_count == 0:
    # Conflict - retry the whole operation
    return retry_order_processing()
```

### Option C: Database Transaction
```python
async with await db.start_session() as session:
    async with session.start_transaction():
        for item in items:
            # All operations in transaction - atomic
            result = await db.products.update_one(
                {
                    "_id": item['product_id'],
                    "stock": {"$gte": item['quantity']}
                },
                {"$inc": {"stock": -item['quantity']}},
                session=session
            )
            
            if result.modified_count == 0:
                # Rollback entire transaction
                await session.abort_transaction()
                return "insufficient_stock"
        
        # Create order
        await db.orders.insert_one(order_data, session=session)
        
        # Commit all or nothing
        await session.commit_transaction()
```

### Idempotency
```python
# Check if order already processed
existing_order = await db.orders.find_one({"order_id": order_id})
if existing_order:
    return existing_order  # Already processed, return cached result

# Process order...
# Use order_id as idempotency key
```

---

## What You're Listening For

### 🟢 Strong (Score 4-5)
- Identifies race condition quickly
- Can trace through timeline
- Proposes atomic solution
- Mentions transactions + idempotency

### 🟡 Adequate (Score 3)
- Recognizes with hints
- Understands when traced through
- One reasonable fix

### 🔴 Weak (Score 1-2)
- Doesn't see race condition with hints
- Says "add a lock" but can't explain
- Confuses concurrency with parallelism
