from typing import Dict, List
import asyncio
from datetime import datetime

async def process_order(order_id: str, items: List[Dict]) -> Dict:
    """Process an order by reducing inventory for each item"""
    
    successful_items = []
    failed_items = []
    
    for item in items:
        product_id = item['product_id']
        quantity = item['quantity']
        
        # Check current inventory
        product = await db.products.find_one({"_id": product_id})
        
        if not product:
            failed_items.append({
                "product_id": product_id,
                "reason": "Product not found"
            })
            continue
        
        current_stock = product['stock']
        
        # Check if enough stock
        if current_stock >= quantity:
            # Reduce inventory
            new_stock = current_stock - quantity
            await db.products.update_one(
                {"_id": product_id},
                {"$set": {"stock": new_stock}}
            )
            
            successful_items.append(product_id)
        else:
            failed_items.append({
                "product_id": product_id,
                "reason": f"Insufficient stock. Available: {current_stock}, Requested: {quantity}"
            })
    
    # Create order record
    if successful_items:
        await db.orders.insert_one({
            "order_id": order_id,
            "items": successful_items,
            "status": "confirmed" if not failed_items else "partial",
            "created_at": datetime.utcnow()
        })
    
    return {
        "order_id": order_id,
        "successful": successful_items,
        "failed": failed_items
    }
