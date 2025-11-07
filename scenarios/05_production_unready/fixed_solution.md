# Fixed Solution: Production-Unready Payment Processing

## Critical Issues Fixed

### 🔴 Issue 1: No Error Handling (CRITICAL)
**Problem:** Any exception propagates uncaught - payment state unknown
**Impact:** Customer may be charged but system doesn't know, impossible to recover
**Severity:** CRITICAL - Financial system with unknown state is nightmare scenario

**Failure Scenarios:**
```python
# Payment gateway timeout
await httpx.post(...)  # → TimeoutException
# No handling → exception propagates
# Question: Was customer charged?
# Answer: Unknown. Need manual reconciliation.

# Payment gateway returns 500
response.json()  # → May work or raise exception
result['id']  # → KeyError if response format changed
# No handling → crash without recording what happened
```

---

### 🔴 Issue 2: No Idempotency (CRITICAL)
**Problem:** Client retry = customer charged twice
**Impact:** Financial harm to customers, refund overhead, reputation damage
**Severity:** CRITICAL - Will happen in production

**Attack Timeline:**
```
T1: Client sends payment request
T2: Server processes, charges customer
T3: Server prepares response
T4: Network timeout before response reaches client
T5: Client sees timeout error
T6: Client retries same request (reasonable behavior)
T7: Server charges customer AGAIN
Result: Customer charged twice for one order
```

---

### 🔴 Issue 3: Partial Failure Handling (CRITICAL)
**Problem:** Operations not atomic - payment can succeed while database fails
**Impact:** Money taken but no record, can't fulfill order, support nightmare
**Severity:** CRITICAL - Money lost, customer angry, manual reconciliation needed

**Nightmare Scenario:**
```python
# Step 1: Payment succeeds
response = await httpx.post(...)  # ✓ Customer charged $100

# Step 2: Database update
await db.orders.update_one(...)  # ✗ Database connection lost

# Step 3: Email send
# Never reached

Result:
- Customer: $100 charged ✓
- Database: No payment record ✗
- Customer: No confirmation email ✗
- Support: "We have no record of your payment"
- Engineering: 3 AM page to manually reconcile
```

---

### 🔴 Issue 4: No Logging/Observability (CRITICAL)
**Problem:** When failures occur, impossible to debug
**Impact:** Can't answer: Was payment processed? Why did it fail? Which customer?
**Severity:** CRITICAL - Violates PCI-DSS, makes debugging impossible

**3 AM Scenario:**
```
Oncall Engineer: "Customers reporting payment failures"
Engineer checks logs: <nothing>
Engineer checks database: Some orders paid, some not
Question: Which specific requests failed? At what step? Gateway error or DB error?
Answer: No idea. No logs. Have to ask customers to try again.
```

---

### 🟡 Issue 5: No Timeout Configuration (MEDIUM)
**Problem:** Payment gateway slow → request hangs indefinitely
**Impact:** Threads/workers exhausted, entire service hangs
**Severity:** MEDIUM - Can take down the service

---

### 🟡 Issue 6: Email Failure is Critical (MEDIUM)
**Problem:** If email send fails, entire payment operation fails
**Impact:** Payment succeeds but function returns error, confusing state
**Severity:** MEDIUM - Wrong error boundary

---

### 🟡 Issue 7: No Validation (MEDIUM)
**Problem:** Negative amounts, zero amounts processed without validation
**Impact:** Invalid transactions, potential fraud
**Severity:** MEDIUM - Business logic violation

---

## Fixed Version: Production-Ready

```python
from typing import Dict, Optional
import httpx
import logging
from datetime import datetime
from decimal import Decimal

logger = logging.getLogger(__name__)

class PaymentError(Exception):
    """Base class for payment errors"""
    pass

class PaymentGatewayError(PaymentError):
    """Payment gateway returned error"""
    def __init__(self, status_code: int, message: str):
        self.status_code = status_code
        self.message = message
        super().__init__(f"Gateway error {status_code}: {message}")

class PaymentTimeoutError(PaymentError):
    """Payment gateway timed out - state unknown"""
    pass

class DuplicatePaymentError(PaymentError):
    """Payment already processed"""
    pass


async def process_payment(
    order_id: str,
    amount: float,
    payment_method_id: str,
    customer_email: str,
    idempotency_key: str  # ✅ FIX 1: Required for retry safety
) -> Dict:
    """
    Process payment through external gateway with full error handling.

    Args:
        order_id: Unique order identifier
        amount: Payment amount in dollars
        payment_method_id: Payment method token
        customer_email: Customer email for receipt
        idempotency_key: Unique key for this payment attempt (prevents double-charging)

    Returns:
        {
            "success": True/False,
            "transaction_id": "...",
            "order_id": "...",
            "amount": 123.45
        }

    Raises:
        PaymentGatewayError: Gateway returned error
        PaymentTimeoutError: Gateway timed out (state unknown)
        ValueError: Invalid input parameters
    """

    # ✅ FIX 2: Input validation
    if not order_id or not payment_method_id or not customer_email:
        raise ValueError("Missing required parameters")

    if amount <= 0:
        logger.error(f"Invalid amount: {amount}")
        raise ValueError(f"Amount must be positive, got {amount}")

    if amount > 999999:  # Reasonable sanity check
        logger.error(f"Suspiciously large amount: {amount}")
        raise ValueError(f"Amount exceeds maximum: {amount}")

    # ✅ FIX 3: Idempotency check - prevent double charging
    existing_payment = await db.payments.find_one({
        "idempotency_key": idempotency_key
    })

    if existing_payment:
        logger.info(
            f"Payment already processed (idempotency)",
            extra={
                "idempotency_key": idempotency_key,
                "transaction_id": existing_payment.get("transaction_id"),
                "order_id": order_id
            }
        )
        return {
            "success": True,
            "transaction_id": existing_payment["transaction_id"],
            "order_id": order_id,
            "amount": existing_payment["amount"],
            "status": "duplicate"
        }

    # ✅ FIX 4: Comprehensive logging - start of payment
    logger.info(
        "Starting payment processing",
        extra={
            "order_id": order_id,
            "amount": amount,
            "payment_method_id": payment_method_id,
            "customer_email": customer_email,
            "idempotency_key": idempotency_key
        }
    )

    transaction_id = None

    try:
        # ✅ FIX 5: Call payment gateway with timeout and proper error handling
        response = await httpx.post(
            "https://api.paymentgateway.com/v1/charges",
            json={
                "amount": int(amount * 100),  # Convert to cents
                "currency": "usd",
                "payment_method": payment_method_id,
                "customer_email": customer_email,
                "idempotency_key": idempotency_key,  # Gateway-level idempotency
                "metadata": {
                    "order_id": order_id
                }
            },
            headers={
                "Authorization": f"Bearer {PAYMENT_API_KEY}",
                "Idempotency-Key": idempotency_key  # HTTP header for safety
            },
            timeout=httpx.Timeout(30.0, connect=5.0)  # ✅ FIX 6: Timeout protection
        )

        # ✅ FIX 7: Handle non-200 responses
        if response.status_code == 402:  # Payment required (card declined)
            logger.warning(
                "Payment declined",
                extra={
                    "order_id": order_id,
                    "reason": response.text
                }
            )
            raise PaymentGatewayError(402, "Card declined")

        if response.status_code == 429:  # Rate limit
            logger.warning("Payment gateway rate limit hit")
            raise PaymentGatewayError(429, "Rate limit exceeded")

        if response.status_code >= 500:  # Gateway server error
            logger.error(
                f"Payment gateway server error: {response.status_code}",
                extra={"response_body": response.text}
            )
            raise PaymentGatewayError(response.status_code, "Gateway server error")

        if response.status_code != 200:
            logger.error(
                f"Unexpected payment gateway response: {response.status_code}",
                extra={"response_body": response.text}
            )
            raise PaymentGatewayError(response.status_code, response.text)

        # ✅ Parse response safely
        try:
            result = response.json()
            transaction_id = result['id']
        except (KeyError, ValueError) as e:
            logger.error(
                "Failed to parse payment gateway response",
                extra={
                    "error": str(e),
                    "response_body": response.text
                }
            )
            raise PaymentGatewayError(500, "Invalid gateway response format")

        # ✅ FIX 8: Log successful charge
        logger.info(
            "Payment gateway charge succeeded",
            extra={
                "transaction_id": transaction_id,
                "order_id": order_id,
                "amount": amount
            }
        )

    except httpx.TimeoutException:
        # ✅ FIX 9: Timeout handling - payment state UNKNOWN
        logger.error(
            "PAYMENT GATEWAY TIMEOUT - STATE UNKNOWN",
            extra={
                "order_id": order_id,
                "amount": amount,
                "idempotency_key": idempotency_key,
                "customer_email": customer_email
            }
        )

        # ✅ Alert on-call engineer for manual reconciliation
        await alert_oncall(
            severity="critical",
            message="Payment gateway timeout - manual reconciliation needed",
            details={
                "order_id": order_id,
                "amount": amount,
                "idempotency_key": idempotency_key
            }
        )

        raise PaymentTimeoutError(
            "Payment gateway timed out. State unknown. Manual reconciliation required."
        )

    except httpx.HTTPError as e:
        # Network errors, connection failures
        logger.error(
            "Payment gateway HTTP error",
            extra={
                "error": str(e),
                "order_id": order_id
            }
        )
        raise PaymentGatewayError(0, f"Network error: {str(e)}")

    except PaymentGatewayError:
        # Already logged, re-raise
        raise

    except Exception as e:
        # Unexpected errors
        logger.error(
            "Unexpected error during payment processing",
            extra={
                "error": str(e),
                "order_id": order_id
            },
            exc_info=True
        )
        raise

    # ✅ FIX 10: Atomic database operations
    # At this point: Customer HAS been charged
    # Critical: Must record this even if subsequent operations fail
    try:
        # ✅ Store payment record with idempotency key
        payment_record = {
            "idempotency_key": idempotency_key,
            "order_id": order_id,
            "transaction_id": transaction_id,
            "amount": amount,
            "currency": "usd",
            "status": "succeeded",
            "payment_method_id": payment_method_id,
            "customer_email": customer_email,
            "processed_at": datetime.utcnow(),
            "gateway_response": {
                "transaction_id": transaction_id
            }
        }

        await db.payments.insert_one(payment_record)

        # ✅ Update order status
        await db.orders.update_one(
            {"order_id": order_id},
            {
                "$set": {
                    "payment_status": "paid",
                    "transaction_id": transaction_id,
                    "paid_at": datetime.utcnow()
                }
            }
        )

        logger.info(
            "Database updated successfully",
            extra={
                "order_id": order_id,
                "transaction_id": transaction_id
            }
        )

    except Exception as e:
        # ✅ FIX 11: CRITICAL ALERT - Payment succeeded but database failed
        logger.critical(
            "CRITICAL: DATABASE UPDATE FAILED AFTER SUCCESSFUL PAYMENT",
            extra={
                "order_id": order_id,
                "transaction_id": transaction_id,
                "amount": amount,
                "customer_email": customer_email,
                "error": str(e)
            },
            exc_info=True
        )

        # ✅ Immediate alert - requires manual intervention
        await alert_oncall(
            severity="critical",
            message="Payment succeeded but database update failed",
            details={
                "order_id": order_id,
                "transaction_id": transaction_id,
                "amount": amount,
                "error": str(e)
            }
        )

        # ✅ Don't raise exception - payment succeeded
        # Return success but log the database failure for manual fix
        # Alternative: Retry database operation, use dead letter queue

    # ✅ FIX 12: Email as non-critical operation (wrong error boundary before)
    try:
        await send_email(
            to=customer_email,
            subject="Payment Confirmation",
            body=f"Your payment of ${amount:.2f} was successful!",
            template_data={
                "order_id": order_id,
                "amount": amount,
                "transaction_id": transaction_id
            },
            idempotency_key=f"payment-email-{transaction_id}"
        )

        logger.info(
            "Confirmation email sent",
            extra={"order_id": order_id}
        )

    except Exception as e:
        # ✅ Log but don't fail - email is not critical to payment success
        logger.warning(
            "Failed to send confirmation email (non-critical)",
            extra={
                "order_id": order_id,
                "error": str(e)
            }
        )
        # Could queue for retry in background job

    # ✅ FIX 13: Emit metrics
    await metrics.increment("payments.processed", tags={"status": "success"})
    await metrics.histogram("payment.amount", amount)
    await metrics.timing("payment.duration", timer.elapsed())

    # ✅ Success response
    return {
        "success": True,
        "transaction_id": transaction_id,
        "order_id": order_id,
        "amount": amount
    }
```

---

## Alternative Approaches & Trade-offs

### Approach A: Synchronous State Recording (Shown Above)
**Pros:**
- Immediate consistency
- Payment and record created together
- Simple to reason about

**Cons:**
- If database is slow, payment hangs
- Database failure blocks payment confirmation

**When to use:** Most cases, prioritize data integrity

---

### Approach B: Asynchronous Database Write (Queue-Based)
```python
# Charge customer
transaction_id = await charge_payment_gateway(...)

# Queue database write
await payment_write_queue.enqueue({
    "order_id": order_id,
    "transaction_id": transaction_id,
    "amount": amount
})

# Return immediately
return {"success": True, "transaction_id": transaction_id}
```

**Pros:**
- Fast response time
- Database issues don't block payment confirmation
- Can retry failed database writes

**Cons:**
- Eventually consistent (order may not show as paid immediately)
- More complex architecture
- Need dead letter queue for failed writes

**When to use:** High throughput systems, acceptable eventual consistency

---

### Approach C: Webhook-Based Reconciliation
```python
# Just charge - don't update database yet
transaction_id = await charge_payment_gateway(...)

# Return immediately
# Database updates happen via webhook from payment gateway
return {"success": True, "transaction_id": transaction_id}
```

**Pros:**
- Payment gateway is source of truth
- Automatic reconciliation
- Handles timeout cases automatically

**Cons:**
- Delay before order marked as paid
- Need webhook infrastructure
- Need idempotency on webhook endpoint

**When to use:** Complex payment flows, multiple payment states

---

### Approach D: Saga Pattern (Distributed Transaction)
```python
# Define compensation actions
saga = Saga()
saga.add_step(
    action=charge_payment,
    compensation=refund_payment
)
saga.add_step(
    action=update_order,
    compensation=revert_order_status
)

# Execute with automatic rollback on failure
await saga.execute()
```

**Pros:**
- Automatic rollback on partial failure
- Handles complex multi-step transactions
- Can span multiple services

**Cons:**
- Complex to implement
- Refunds have their own failure modes
- Not instant rollback

**When to use:** Multi-service transactions, complex business flows

---

## What Makes A "Strong" Fix?

Candidate should propose solution that includes:
1. ✅ **Idempotency** - Prevent double charging on retry
2. ✅ **Comprehensive error handling** - Gateway errors, timeouts, network failures
3. ✅ **Detailed logging** - Every step, successes and failures
4. ✅ **Timeout configuration** - Don't hang forever
5. ✅ **Partial failure handling** - Payment succeeds but database fails
6. ✅ **Alerting** - Critical issues notify on-call engineer
7. ✅ **Input validation** - Prevent invalid amounts
8. ✅ **Correct error boundaries** - Email failure shouldn't fail payment

**Bonus points for mentioning:**
- PCI-DSS compliance requirements
- Metrics/monitoring
- Retry strategies
- Dead letter queues
- Webhook reconciliation
- Manual reconciliation procedures
- Circuit breaker for gateway failures

---

## What Makes An "Adequate" Fix?

Minimum acceptable:
- Adds error handling for API calls
- Mentions idempotency concern
- Proposes logging for debugging
- Understands timeout risk
- Recognizes partial failure problem

---

## What Makes A "Weak" Fix?

Red flags:
- "Just wrap everything in try/catch"
- Catches exceptions but doesn't log them
- No mention of idempotency even when prompted
- Doesn't see partial failure risk
- "If it fails, user can try again" (misses double-charge)
- No consideration of debugging/observability
- "The payment gateway is reliable" (naive trust)

---

## Common Misconceptions to Correct

❌ **"Try/catch solves error handling"**
→ Need granular handling: What failed? Was payment charged? How to recover?

❌ **"If exception is thrown, nothing happened"**
→ With external APIs, exception might mean: payment succeeded, failed, or unknown

❌ **"Database transaction handles everything"**
→ Database transaction doesn't cover external API calls (payment gateway)

❌ **"Idempotency is the gateway's problem"**
→ Need application-level idempotency key to track our state

❌ **"Email failure should fail the payment"**
→ Wrong error boundary - payment succeeded, email is secondary

❌ **"We'll fix problems when they happen"**
→ By then, customers are angry and money is lost

---

## Key Takeaway

This scenario tests: **Do they understand production operations, partial failures, and financial system requirements?**

A senior engineer should:
- Recognize multiple production readiness gaps immediately
- Think operationally (debugging, alerting, monitoring)
- Understand idempotency is critical for financial systems
- Consider partial failure scenarios
- Know what needs logging for 3 AM debugging
- Prioritize: idempotency + error handling + observability

If they say "looks fine" or only add basic try/catch, they lack production experience with financial systems.
