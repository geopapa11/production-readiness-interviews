from typing import Dict, List, Optional
from datetime import datetime
import httpx

async def sync_customer_from_crm(crm_customer_id: str) -> Dict:
    """Fetch customer from CRM API and sync to our database"""
    
    # Fetch from CRM API
    response = await httpx.get(
        f"https://api.crm-system.com/customers/{crm_customer_id}",
        headers={"Authorization": f"Bearer {CRM_API_KEY}"}
    )
    
    crm_data = response.json()
    
    # Transform CRM format to our format
    customer_data = {
        "email": crm_data["email"].lower().strip(),
        "first_name": crm_data["firstName"],
        "last_name": crm_data["lastName"],
        "phone": crm_data["phone"].replace("-", "").replace(" ", ""),
        "company": crm_data["company"]["name"],
        "job_title": crm_data["jobTitle"],
        "address": {
            "street": crm_data["address"]["street"],
            "city": crm_data["address"]["city"],
            "state": crm_data["address"]["state"],
            "zip": crm_data["address"]["zipCode"],
            "country": crm_data["address"]["country"]
        },
        "tags": [tag["name"] for tag in crm_data["tags"]],
        "lifetime_value": float(crm_data["lifetimeValue"]),
        "created_at": datetime.fromisoformat(crm_data["createdAt"]),
        "last_contact": datetime.fromisoformat(crm_data["lastContactDate"]),
        "crm_id": crm_customer_id
    }
    
    # Upsert to our database
    result = await db.customers.update_one(
        {"crm_id": crm_customer_id},
        {"$set": customer_data},
        upsert=True
    )
    
    return {
        "crm_id": crm_customer_id,
        "email": customer_data["email"],
        "synced": True
    }
