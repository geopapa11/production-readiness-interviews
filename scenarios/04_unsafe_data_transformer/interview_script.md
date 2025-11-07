# Scenario 4: Unsafe Data Transformer

**Difficulty:** Medium-Hard  
**Time:** 15 minutes  
**Tests:** Data validation, recognizing dangerous assumptions

## Context
"We're syncing customer data from our CRM to our database. Would you ship this?"

---

## Key Issues

🔴 **CRITICAL: No null/undefined handling**
- Assumes all fields always exist
- `company` might be null for individuals
- `address` might be incomplete
- One missing field crashes entire sync

🔴 **CRITICAL: No error handling for API call**
- CRM API fails → exception propagates
- No handling for 404, 401, 429, timeouts

🟡 **MEDIUM: Data type conversion assumptions**
- `lifetimeValue` might be "N/A" or "$1,234.56"
- `parseFloat("N/A")` = `NaN` → corrupted data
- Phone numbers might have extensions

🟡 **MEDIUM: Destructive upsert**
- Overwrites ALL fields
- Loses local data not in CRM

---

## Interview Script

### Opening
"Would you ship this CRM integration?"

### If They Say YES:
🚨 "Customer doesn't have a company (individual, not business). What happens?"
- Walk through: `crm_data["company"]["name"]` → `TypeError`
- "The sync crashed. What happened to all other customers?"

### If They Say NO:
✅ "What's your biggest concern?"
- Let them talk

### Digging Deeper:
- "How would you handle company being null?"
  - Want: "I'd ask - what SHOULD we do? Store null? Empty string? Skip?"
  
- "CRM sends lifetimeValue as string. What could go wrong?"
  - Want: Understanding that "N/A" → NaN corrupts database
  
- "How would you make this robust?"
  - Want: Defensive programming, validation, logging

### The Meta Question:
"This worked great in AI's testing. Why didn't it catch these issues?"
- Want: "AI trained on clean data. Real world is messy - nulls, wrong types"
- Want: "Need to validate assumptions with real API responses"

---

## Fixed Solution (Conceptual)

```python
async def sync_customer_from_crm(crm_customer_id: str) -> Dict:
    """Robust CRM sync with defensive programming"""
    
    try:
        # ERROR HANDLING for API call
        response = await httpx.get(
            f"https://api.crm-system.com/customers/{crm_customer_id}",
            headers={"Authorization": f"Bearer {CRM_API_KEY}"},
            timeout=10.0  # Timeout protection
        )
        
        # Handle different status codes
        if response.status_code == 404:
            logger.warning(f"Customer {crm_customer_id} not found in CRM")
            return {"error": "customer_not_found"}
        
        response.raise_for_status()
        crm_data = response.json()
        
    except httpx.TimeoutException:
        logger.error(f"CRM API timeout for {crm_customer_id}")
        return {"error": "api_timeout"}
    except httpx.HTTPError as e:
        logger.error(f"CRM API error: {e}")
        return {"error": "api_failure"}
    
    # DEFENSIVE NULL HANDLING
    customer_data = {
        "email": safe_email(crm_data.get("email")),
        "first_name": crm_data.get("firstName", ""),
        "last_name": crm_data.get("lastName", ""),
        "phone": safe_phone(crm_data.get("phone")),
        
        # Handle null company for individuals
        "company": crm_data.get("company", {}).get("name") if crm_data.get("company") else None,
        
        "job_title": crm_data.get("jobTitle"),
        
        # Safe address handling
        "address": extract_address(crm_data.get("address")),
        
        # Safe tags
        "tags": [tag.get("name") for tag in crm_data.get("tags", []) if tag.get("name")],
        
        # SAFE NUMERIC CONVERSION
        "lifetime_value": safe_float(crm_data.get("lifetimeValue"), default=0.0),
        
        # Safe date parsing
        "created_at": safe_date(crm_data.get("createdAt")),
        "last_contact": safe_date(crm_data.get("lastContactDate")),
        
        "crm_id": crm_customer_id
    }
    
    # VALIDATION before writing
    validation_errors = validate_customer_data(customer_data)
    if validation_errors:
        logger.warning(f"Validation failed: {validation_errors}")
        return {"error": "validation_failed", "details": validation_errors}
    
    # MERGE not replace (preserve local data)
    result = await db.customers.update_one(
        {"crm_id": crm_customer_id},
        {
            "$set": customer_data,
            "$setOnInsert": {"created_locally": datetime.utcnow()}
        },
        upsert=True
    )
    
    # LOGGING
    logger.info(f"Synced customer {crm_customer_id}")
    
    return {"crm_id": crm_customer_id, "synced": True}


def safe_float(value: str, default: float = 0.0) -> float:
    """Safely convert string to float"""
    if not value:
        return default
    
    # Strip currency symbols, commas
    cleaned = value.replace("$", "").replace(",", "").strip()
    
    if cleaned == "N/A" or cleaned == "":
        return default
    
    try:
        return float(cleaned)
    except ValueError:
        logger.warning(f"Could not convert '{value}' to float")
        return default


def safe_email(email: Optional[str]) -> Optional[str]:
    """Validate and normalize email"""
    if not email:
        return None
    
    email = email.lower().strip()
    
    # Basic validation
    if "@" not in email or "." not in email.split("@")[1]:
        logger.warning(f"Invalid email: {email}")
        return None
    
    return email
```

---

## What You're Listening For

### 🟢 Strong (Score 4-5)
- Immediately: "What if company is null?"
- "I'd want to see actual API responses before trusting this"
- Questions assumptions
- Thinks about real-world data mess
- Defensive programming instinct

### 🟡 Adequate (Score 3)
- Sees null issues with prompting
- Proposes basic fixes (try/catch, null checks)
- Understands real data is messy

### 🔴 Weak (Score 1-2)
- "Looks fine"
- "API docs say these fields exist" (trusts blindly)
- Can't articulate why integrations are tricky
