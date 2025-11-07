import httpx
from typing import Dict
from datetime import datetime

async def process_payment(
    order_id: str,
    amount: float,
    payment_method_id: str,
    customer_email: str
) -> Dict:
    """Process a payment through external payment gateway"""
    
    # Call payment gateway API
    response = await httpx.post(
        "https://api.paymentgateway.com/v1/charges",
        json={
            "amount": int(amount * 100),  # Convert to cents
            "currency": "usd",
            "payment_method": payment_method_id,
            "customer_email": customer_email
        },
        headers={
            "Authorization": f"Bearer {PAYMENT_API_KEY}"
        }
    )
    
    result = response.json()
    
    # Update order status
    await db.orders.update_one(
        {"order_id": order_id},
        {"$set": {
            "payment_status": "paid",
            "transaction_id": result['id'],
            "paid_at": datetime.utcnow()
        }}
    )
    
    # Send confirmation email
    await send_email(
        to=customer_email,
        subject="Payment Confirmation",
        body=f"Your payment of ${amount} was successful!"
    )
    
    return {
        "success": True,
        "transaction_id": result['id']
    }
