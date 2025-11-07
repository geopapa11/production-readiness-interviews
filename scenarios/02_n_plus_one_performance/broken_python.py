from typing import List, Dict
from datetime import datetime

async def get_user_order_history(user_id: str) -> List[Dict]:
    """Fetch all orders for a user with complete product details"""
    
    # Get all user orders
    orders = await db.orders.find({"user_id": user_id}).to_list(length=None)
    
    # Enrich each order with product details
    for order in orders:
        order['items_detailed'] = []
        
        for item in order['items']:
            # Fetch product details for each item
            product = await db.products.find_one({"_id": item['product_id']})
            
            if product:
                order['items_detailed'].append({
                    "product_id": item['product_id'],
                    "quantity": item['quantity'],
                    "price_at_purchase": item['price'],
                    "product_name": product['name'],
                    "product_description": product['description'],
                    "current_price": product['price'],
                    "image_url": product['image_url']
                })
    
    # Sort by date, most recent first
    orders.sort(key=lambda x: x['created_at'], reverse=True)
    
    return orders
