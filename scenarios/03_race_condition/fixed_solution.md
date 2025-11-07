# Fixed Solution: Race Condition

## Critical Issues Fixed

### 🔴 Issue 1: Race Condition / TOCTOU Bug (CRITICAL)
**Problem:** Check-then-act pattern - read stock, then update stock in separate operations
**Impact:** Two concurrent orders can both read `stock=1`, both pass the check, both write updates → overselling
**Severity:** CRITICAL - Can result in negative inventory, overselling, revenue loss, angry customers

**Timeline of Attack:**
```
Time  | User A Thread              | User B Thread              | DB Stock
------|----------------------------|----------------------------|----------
T1    | Read stock → 1             |                            | 1
T2    |                            | Read stock → 1             | 1
T3    | Check: 1 >= 1 ✓            | Check: 1 >= 1 ✓            | 1
T4    | Calculate: new_stock = 0   | Calculate: new_stock = 0   | 1
T5    | Write stock = 0            |                            | 0
T6    |                            | Write stock = 0            | 0
------|----------------------------|----------------------------|----------
Result: Both orders confirmed, but only 1 item was in stock!
```

---

### 🔴 Issue 2: No Transaction Boundary (CRITICAL)
**Problem:** Loop processes items one-by-one, then creates order - if it crashes mid-loop, inventory is reduced but no order record exists
**Impact:** Inventory deducted but money never collected, data inconsistency
**Severity:** CRITICAL - Financial loss, impossible to reconcile

**Failure Scenario:**
```python
# Process item 1: Inventory reduced ✓
# Process item 2: Inventory reduced ✓
# Process item 3: Inventory reduced ✓
# <CRASH> Server dies here
# Order record never created ❌
# Result: Lost 3 items from inventory with no payment
```

---

### 🔴 Issue 3: No Idempotency (CRITICAL)
**Problem:** If client retries (network timeout, 500 error), inventory gets deducted multiple times
**Impact:** Customer charged once but inventory reduced twice
**Severity:** CRITICAL - Especially dangerous with payment processing

**Attack Vector:**
```
Client sends order → Server processes → Response lost in network
Client retries (same order_id) → Server processes AGAIN
Result: Double-deduction of inventory for single payment
```

---

### 🟡 Issue 4: No Pessimistic Locking Option (MEDIUM)
**Problem:** For high-contention scenarios (flash sales), atomic operations may not be enough
**Impact:** Retry storms, poor user experience
**Severity:** MEDIUM - Performance issue under specific conditions

---

## Fixed Version: Option A - Atomic Operations (Recommended)

```python
from typing import Dict, List
import asyncio
from datetime import datetime

async def process_order(order_id: str, items: List[Dict]) -> Dict:
    """Process order with atomic inventory updates - prevents race conditions"""

    # ✅ FIX 1: Idempotency check - prevent double processing
    existing_order = await db.orders.find_one({"order_id": order_id})
    if existing_order:
        return {
            "order_id": order_id,
            "successful": existing_order["items"],
            "failed": [],
            "status": "already_processed"
        }

    successful_items = []
    failed_items = []

    # ✅ FIX 2: Use transaction for atomicity
    async with await db.client.start_session() as session:
        async with session.start_transaction():

            for item in items:
                product_id = item['product_id']
                quantity = item['quantity']

                # ✅ FIX 3: Atomic compare-and-decrement
                # This single operation prevents race conditions:
                # - Only updates if stock >= quantity
                # - Decrements stock atomically
                # - Returns modified_count=0 if condition fails
                result = await db.products.update_one(
                    {
                        "_id": product_id,
                        "stock": {"$gte": quantity}  # Only update if enough stock
                    },
                    {
                        "$inc": {"stock": -quantity}  # Atomic decrement
                    },
                    session=session  # Part of transaction
                )

                if result.modified_count == 1:
                    # Successfully reserved inventory
                    successful_items.append(product_id)
                else:
                    # Either product not found OR insufficient stock
                    product = await db.products.find_one(
                        {"_id": product_id},
                        session=session
                    )

                    if not product:
                        failed_items.append({
                            "product_id": product_id,
                            "reason": "Product not found"
                        })
                    else:
                        failed_items.append({
                            "product_id": product_id,
                            "reason": f"Insufficient stock. Available: {product['stock']}, Requested: {quantity}"
                        })

            # ✅ FIX 4: All-or-nothing order creation
            # If this fails, transaction rolls back all inventory changes
            if successful_items:
                await db.orders.insert_one(
                    {
                        "order_id": order_id,
                        "items": successful_items,
                        "status": "confirmed" if not failed_items else "partial",
                        "created_at": datetime.utcnow(),
                        "processed_at": datetime.utcnow()
                    },
                    session=session
                )

            # ✅ FIX 5: Commit transaction
            # Either everything succeeds or everything rolls back
            await session.commit_transaction()

    # ✅ FIX 6: Audit logging (outside transaction for performance)
    await db.audit_log.insert_one({
        "order_id": order_id,
        "action": "order_processed",
        "successful_items": len(successful_items),
        "failed_items": len(failed_items),
        "timestamp": datetime.utcnow()
    })

    return {
        "order_id": order_id,
        "successful": successful_items,
        "failed": failed_items
    }
```

---

## Fixed Version: Option B - Optimistic Locking

```python
async def process_order_optimistic(order_id: str, items: List[Dict], max_retries: int = 3) -> Dict:
    """Use version numbers to detect conflicts"""

    # Idempotency check
    existing_order = await db.orders.find_one({"order_id": order_id})
    if existing_order:
        return existing_order

    for attempt in range(max_retries):
        try:
            successful_items = []
            failed_items = []

            async with await db.client.start_session() as session:
                async with session.start_transaction():

                    for item in items:
                        product_id = item['product_id']
                        quantity = item['quantity']

                        # Read product with version
                        product = await db.products.find_one(
                            {"_id": product_id},
                            session=session
                        )

                        if not product:
                            failed_items.append({
                                "product_id": product_id,
                                "reason": "Product not found"
                            })
                            continue

                        current_version = product.get('version', 0)
                        current_stock = product['stock']

                        if current_stock < quantity:
                            failed_items.append({
                                "product_id": product_id,
                                "reason": f"Insufficient stock"
                            })
                            continue

                        # ✅ Update only if version hasn't changed
                        result = await db.products.update_one(
                            {
                                "_id": product_id,
                                "version": current_version,  # Must match current version
                                "stock": {"$gte": quantity}
                            },
                            {
                                "$inc": {
                                    "stock": -quantity,
                                    "version": 1  # Increment version
                                }
                            },
                            session=session
                        )

                        if result.modified_count == 0:
                            # Version conflict - another transaction modified this product
                            raise OptimisticLockException(f"Conflict on product {product_id}")

                        successful_items.append(product_id)

                    # Create order
                    if successful_items:
                        await db.orders.insert_one({
                            "order_id": order_id,
                            "items": successful_items,
                            "status": "confirmed" if not failed_items else "partial",
                            "created_at": datetime.utcnow()
                        }, session=session)

                    await session.commit_transaction()

                    return {
                        "order_id": order_id,
                        "successful": successful_items,
                        "failed": failed_items
                    }

        except OptimisticLockException as e:
            if attempt == max_retries - 1:
                # Exhausted retries
                raise Exception(f"Failed to process order after {max_retries} attempts due to conflicts")
            # Retry with exponential backoff
            await asyncio.sleep(0.1 * (2 ** attempt))

    raise Exception("Should not reach here")
```

---

## Fixed Version: Option C - Pessimistic Locking (For High Contention)

```python
async def process_order_pessimistic(order_id: str, items: List[Dict]) -> Dict:
    """Lock products before checking - prevents any concurrent access"""

    # Idempotency check
    existing_order = await db.orders.find_one({"order_id": order_id})
    if existing_order:
        return existing_order

    successful_items = []
    failed_items = []

    # Sort product IDs to prevent deadlocks
    sorted_items = sorted(items, key=lambda x: x['product_id'])

    async with await db.client.start_session() as session:
        async with session.start_transaction():

            # ✅ FIX: Acquire locks on all products first (SELECT FOR UPDATE equivalent)
            product_ids = [item['product_id'] for item in sorted_items]

            # MongoDB doesn't have SELECT FOR UPDATE, but we can simulate with findAndModify
            # or use a separate locks collection
            for product_id in product_ids:
                await db.locks.insert_one(
                    {
                        "_id": f"product_{product_id}_{order_id}",
                        "locked_at": datetime.utcnow(),
                        "order_id": order_id
                    },
                    session=session
                )

            # Now process items - no other transaction can interfere
            for item in sorted_items:
                product_id = item['product_id']
                quantity = item['quantity']

                product = await db.products.find_one(
                    {"_id": product_id},
                    session=session
                )

                if not product:
                    failed_items.append({
                        "product_id": product_id,
                        "reason": "Product not found"
                    })
                    continue

                if product['stock'] >= quantity:
                    await db.products.update_one(
                        {"_id": product_id},
                        {"$inc": {"stock": -quantity}},
                        session=session
                    )
                    successful_items.append(product_id)
                else:
                    failed_items.append({
                        "product_id": product_id,
                        "reason": f"Insufficient stock"
                    })

            # Create order
            if successful_items:
                await db.orders.insert_one({
                    "order_id": order_id,
                    "items": successful_items,
                    "status": "confirmed" if not failed_items else "partial",
                    "created_at": datetime.utcnow()
                }, session=session)

            # Clean up locks
            await db.locks.delete_many(
                {"order_id": order_id},
                session=session
            )

            await session.commit_transaction()

    return {
        "order_id": order_id,
        "successful": successful_items,
        "failed": failed_items
    }
```

---

## Alternative Approaches & Trade-offs

### Approach A: Atomic Operations (RECOMMENDED)
**Pros:**
- Simple and efficient
- No retry logic needed
- Works well under normal load
- Single database operation per item

**Cons:**
- Requires database support for atomic updates
- Can't lock multiple items together

**When to use:** Most e-commerce scenarios, normal traffic patterns

---

### Approach B: Optimistic Locking
**Pros:**
- Better concurrency - doesn't block
- Works across any database
- Automatic conflict detection

**Cons:**
- Requires retry logic
- Can waste work on high contention
- Needs version field on all products

**When to use:** High read-to-write ratio, low conflict probability

---

### Approach C: Pessimistic Locking
**Pros:**
- Guarantees no conflicts
- Predictable behavior
- Good for high-contention scenarios (flash sales)

**Cons:**
- Serializes access - lower throughput
- Risk of deadlocks (mitigated by sorting)
- Locks held longer

**When to use:** Flash sales, limited inventory drops, high-value items

---

### Approach D: Reservation Pattern (Two-Phase)
```python
# Phase 1: Reserve inventory (soft lock)
await db.reservations.insert_one({
    "order_id": order_id,
    "product_id": product_id,
    "quantity": quantity,
    "expires_at": now() + timedelta(minutes=10)
})

# Update stock to account for reservation
await db.products.update_one(
    {"_id": product_id, "available_stock": {"$gte": quantity}},
    {"$inc": {"available_stock": -quantity, "reserved_stock": quantity}}
)

# Phase 2: Confirm or release reservation (after payment)
# Convert reserved → sold, or release back to available
```

**Pros:**
- Handles payment processing gracefully
- User has time to complete checkout
- Can show "X users have this in cart"

**Cons:**
- More complex state management
- Need background job to expire reservations
- Two-step process

**When to use:** Shopping cart systems, payment processing, concert tickets

---

## What Makes A "Strong" Fix?

Candidate should propose solution that includes:
1. ✅ **Atomicity** - Single operation that checks and updates
2. ✅ **Transaction** - All-or-nothing across multiple items
3. ✅ **Idempotency** - Safe to retry
4. ✅ **Audit Trail** - Log all inventory changes

**Bonus points for mentioning:**
- Version-based optimistic locking
- Deadlock prevention (sorting IDs)
- Different approaches for different scenarios
- Reservation patterns for complex flows
- Monitoring for negative inventory

---

## What Makes An "Adequate" Fix?

Minimum acceptable:
- Recognizes the race condition exists
- Proposes atomic update pattern
- Mentions transactions for consistency
- Understands why check-then-act fails

---

## What Makes A "Weak" Fix?

Red flags:
- "Just add a mutex" (doesn't work across servers)
- "Make it synchronous" (misunderstands concurrency)
- "Add database index" (wrong problem)
- "Increase connection pool" (makes it worse)
- Proposes locking without considering deadlocks
- No mention of idempotency
- Can't explain TOCTOU even when walked through

---

## Common Misconceptions to Correct

❌ **"Adding await makes it thread-safe"**
→ `await` just yields control, doesn't prevent races

❌ **"In-memory lock solves this"**
→ Only works on single server, not horizontally scaled systems

❌ **"Database transactions automatically prevent this"**
→ Transactions provide isolation, but check-then-act is still two operations

❌ **"SELECT FOR UPDATE is always best"**
→ Reduces throughput, can cause deadlocks, not supported in all databases

❌ **"This only matters at huge scale"**
→ Can happen with just 2 concurrent users, especially common on flash sales

---

## Key Takeaway

This scenario tests: **Do they understand that separate read + write operations create race conditions, even with async/await?**

A senior engineer should:
- Recognize TOCTOU bugs immediately
- Propose atomic solutions
- Consider transaction boundaries
- Think about idempotency
- Understand trade-offs between locking strategies

If they don't see the race condition or propose solutions that don't address it, that's a critical gap for production systems handling money or inventory.
