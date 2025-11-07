# Scenario 5: Production-Unready Payment Processing

**Difficulty:** Medium  
**Time:** 15 minutes  
**Tests:** Production readiness, operational thinking, observability

## Context
"Payment processing code. Works perfectly in testing. Would you deploy it to production?"

---

## Key Issues

🔴 **CRITICAL: No error handling**
- Payment API fails → exception propagates
- Database update after failed payment
- Email sends even if database fails

🔴 **CRITICAL: No idempotency**
- Timeout → client retries → charge customer twice
- No check if order already paid

🔴 **CRITICAL: No transaction/atomicity**
- Payment succeeds but database fails → money taken, no record

🟡 **MEDIUM: No logging/observability**
- Can't debug failures
- No audit trail
- PCI compliance requires logging

🟡 **MEDIUM: No timeout configured**
- Payment gateway slow → hangs forever

🟡 **MEDIUM: Email failure isn't critical**
- Email send failure shouldn't fail payment

---

## Interview Script

### Opening
"Would you be comfortable deploying this to production?"

### If YES:
🚨 "Payment gateway times out. What happens?"
- Trace: exception thrown → database not updated → was customer charged?
- "How would you know? How would you fix it?"

### If NO:
✅ "Good instinct. What concerns you most?"

### Digging Deeper:
- "Payment succeeds but database crashes. What state?"
  - Want: Money taken, no record (nightmare scenario)
  
- "Customer gets timeout, retries. What happens?"
  - Want: Charged twice (need idempotency)
  
- "3 AM, this is failing. How do you debug?"
  - Want: Need logging/observability
  
- "How would you make this production-ready?"

---

## Fixed Solution (Conceptual)

```python
import logging

logger = logging.getLogger(__name__)

async def process_payment(
    order_id: str,
    amount: float,
    payment_method_id: str,
    customer_email: str,
    idempotency_key: str  # For retry safety
) -> Dict:
    """Production-ready payment processing"""
    
    # CHECK IDEMPOTENCY - prevent double charging
    existing = await db.payments.find_one({"idempotency_key": idempotency_key})
    if existing:
        logger.info(f"Payment {idempotency_key} already processed")
        return existing  # Return cached result
    
    # VALIDATION
    if amount <= 0:
        logger.error(f"Invalid amount: {amount}")
        raise ValueError("Amount must be positive")
    
    # LOG START
    logger.info(
        "Processing payment",
        extra={
            "order_id": order_id,
            "amount": amount,
            "idempotency_key": idempotency_key
        }
    )
    
    try:
        # CALL PAYMENT API with timeout and retry
        response = await httpx.post(
            "https://api.paymentgateway.com/v1/charges",
            json={
                "amount": int(amount * 100),
                "currency": "usd",
                "payment_method": payment_method_id,
                "customer_email": customer_email,
                "idempotency_key": idempotency_key  # Gateway's idempotency
            },
            headers={"Authorization": f"Bearer {PAYMENT_API_KEY}"},
            timeout=30.0  # Don't hang forever
        )
        
        # Handle failure responses
        if response.status_code != 200:
            logger.error(
                f"Payment gateway error: {response.status_code}",
                extra={"response": response.text}
            )
            raise PaymentGatewayError(response.status_code, response.text)
        
        result = response.json()
        transaction_id = result['id']
        
        # LOG SUCCESS
        logger.info(
            "Payment gateway success",
            extra={
                "transaction_id": transaction_id,
                "order_id": order_id
            }
        )
        
    except httpx.TimeoutException:
        # Payment state is unknown - need manual reconciliation
        logger.error(
            "Payment gateway timeout - MANUAL REVIEW NEEDED",
            extra={
                "order_id": order_id,
                "amount": amount,
                "idempotency_key": idempotency_key
            }
        )
        # Alert on-call engineer
        await alert_oncall("Payment timeout requires reconciliation", order_id)
        raise PaymentTimeoutError("Gateway timeout")
        
    except Exception as e:
        logger.error(
            "Payment processing failed",
            extra={"error": str(e), "order_id": order_id}
        )
        raise
    
    # ATOMIC DATABASE UPDATE
    try:
        # Store payment record with idempotency key
        payment_record = {
            "idempotency_key": idempotency_key,
            "order_id": order_id,
            "transaction_id": transaction_id,
            "amount": amount,
            "status": "succeeded",
            "processed_at": datetime.utcnow()
        }
        
        await db.payments.insert_one(payment_record)
        
        # Update order
        await db.orders.update_one(
            {"order_id": order_id},
            {"$set": {
                "payment_status": "paid",
                "transaction_id": transaction_id,
                "paid_at": datetime.utcnow()
            }}
        )
        
        logger.info(f"Database updated for order {order_id}")
        
    except Exception as e:
        # CRITICAL: Money taken but database failed
        logger.critical(
            "DATABASE UPDATE FAILED AFTER PAYMENT SUCCESS",
            extra={
                "order_id": order_id,
                "transaction_id": transaction_id,
                "error": str(e)
            }
        )
        # Alert immediately
        await alert_oncall("CRITICAL: Payment succeeded but DB failed", order_id)
        # Don't raise - payment succeeded, just log failed
    
    # EMAIL (non-critical, don't fail on email error)
    try:
        await send_email(
            to=customer_email,
            subject="Payment Confirmation",
            body=f"Your payment of ${amount} was successful!",
            idempotency_key=f"email-{transaction_id}"
        )
    except Exception as e:
        # Log but don't fail payment
        logger.warning(f"Email send failed: {e}")
    
    # METRICS
    await metrics.increment("payments.processed", tags={"status": "success"})
    
    return {
        "success": True,
        "transaction_id": transaction_id,
        "order_id": order_id
    }
```

---

## What You're Listening For

### 🟢 Strong (Score 4-5)
- Immediately says "Not production-ready"
- Lists: error handling, idempotency, logging
- Explains impact: "Double charge, no record of payment"
- Operational thinking: "How do I debug at 3 AM?"
- Prioritizes: "Fix idempotency + error handling first"

### 🟡 Adequate (Score 3)
- Recognizes not production-ready
- Identifies error handling + logging
- Can explain one issue deeply

### 🔴 Weak (Score 1-2)
- "Looks fine"
- Only mentions minor issues
- "Just wrap in try/catch" without thinking through partial failures
- No mention of observability
