# Fixed Solution: Unsafe Data Transformer

## Critical Issues Fixed

### 🔴 Issue 1: No Null/Undefined Handling (CRITICAL)
**Problem:** Assumes all nested fields always exist - crashes on first missing field
**Impact:** Entire sync job crashes, no customers synced, data inconsistency
**Severity:** CRITICAL - One bad record breaks everything

**Crash Examples:**
```python
# Individual customer without company
crm_data["company"]  # → None
crm_data["company"]["name"]  # → TypeError: 'NoneType' object is not subscriptable

# Incomplete address
crm_data["address"]  # → None
crm_data["address"]["street"]  # → TypeError

# Customer without tags
crm_data["tags"]  # → None
[tag["name"] for tag in crm_data["tags"]]  # → TypeError
```

---

### 🔴 Issue 2: No API Error Handling (CRITICAL)
**Problem:** Any API failure propagates as uncaught exception
**Impact:** 404, 401, 429, timeouts crash the sync job
**Severity:** CRITICAL - Production jobs failing silently

**Failure Scenarios:**
- Customer deleted from CRM → 404 → crash
- API key expired → 401 → crash
- Rate limit hit → 429 → crash
- Network timeout → TimeoutException → crash
- API returns 500 → crash

---

### 🔴 Issue 3: Type Conversion Assumptions (CRITICAL)
**Problem:** Assumes data can always be converted to expected types
**Impact:** NaN, Invalid Date written to database, corrupted analytics
**Severity:** CRITICAL - Silent data corruption

**Dangerous Conversions:**
```python
float("N/A")  # → NaN (not an error, but corrupts data)
float("$1,234.56")  # → ValueError
datetime.fromisoformat("TBD")  # → ValueError
datetime.fromisoformat("2024-13-45")  # → ValueError
phone.replace("-", "")  # → AttributeError if phone is None
```

---

### 🟡 Issue 4: Destructive Upsert (MEDIUM)
**Problem:** `$set` overwrites ALL fields, losing local-only data
**Impact:** Local enrichments, notes, internal IDs lost on each sync
**Severity:** MEDIUM - Data loss but recoverable from CRM

**Example:**
```python
# First sync: writes all CRM data + local fields
{"email": "...", "crm_id": "...", "internal_score": 95, "notes": "VIP"}

# Second sync: overwrites everything
{"email": "...", "crm_id": "..."}  # internal_score and notes GONE
```

---

### 🟡 Issue 5: No Validation Before Write (MEDIUM)
**Problem:** Invalid data gets written to database (empty emails, NaN values)
**Impact:** Breaks application logic, corrupts reports
**Severity:** MEDIUM - Garbage in, garbage out

---

### 🟡 Issue 6: No Logging/Observability (MEDIUM)
**Problem:** When sync fails, no way to know which customer or why
**Impact:** Debugging requires reproducing the issue
**Severity:** MEDIUM - Operational pain

---

## Fixed Version: Production-Ready

```python
from typing import Dict, List, Optional
from datetime import datetime
import httpx
import logging
from pydantic import BaseModel, validator, EmailStr

logger = logging.getLogger(__name__)

# ✅ FIX 1: Define expected structure with validation
class CustomerData(BaseModel):
    email: EmailStr
    first_name: str
    last_name: str
    phone: Optional[str] = None
    company: Optional[str] = None
    job_title: Optional[str] = None
    address: Optional[Dict[str, str]] = None
    tags: List[str] = []
    lifetime_value: float = 0.0
    created_at: Optional[datetime] = None
    last_contact: Optional[datetime] = None
    crm_id: str

    @validator('lifetime_value', pre=True)
    def validate_lifetime_value(cls, v):
        """Handle various lifetime value formats"""
        if v is None or v == "":
            return 0.0

        if isinstance(v, (int, float)):
            return float(v)

        if isinstance(v, str):
            # Clean currency formatting
            cleaned = v.replace("$", "").replace(",", "").strip()

            if cleaned in ["N/A", "TBD", "Unknown", ""]:
                return 0.0

            try:
                return float(cleaned)
            except ValueError:
                logger.warning(f"Could not parse lifetime_value: {v}")
                return 0.0

        return 0.0


async def sync_customer_from_crm(crm_customer_id: str) -> Dict:
    """
    Fetch customer from CRM API and sync to our database.

    Returns:
        - {"status": "success", "crm_id": "...", "email": "..."}
        - {"status": "error", "error_type": "...", "message": "..."}
    """

    # ✅ FIX 2: Comprehensive error handling for API call
    try:
        response = await httpx.get(
            f"https://api.crm-system.com/customers/{crm_customer_id}",
            headers={"Authorization": f"Bearer {CRM_API_KEY}"},
            timeout=httpx.Timeout(10.0, connect=5.0)  # Timeout protection
        )

        # ✅ Handle specific status codes
        if response.status_code == 404:
            logger.warning(f"Customer {crm_customer_id} not found in CRM")
            return {
                "status": "error",
                "error_type": "not_found",
                "message": "Customer not found in CRM"
            }

        if response.status_code == 401:
            logger.error(f"CRM API authentication failed")
            return {
                "status": "error",
                "error_type": "auth_failed",
                "message": "CRM API authentication failed"
            }

        if response.status_code == 429:
            logger.warning(f"CRM API rate limit hit")
            return {
                "status": "error",
                "error_type": "rate_limited",
                "message": "Rate limit exceeded",
                "retry_after": response.headers.get("Retry-After", 60)
            }

        response.raise_for_status()
        crm_data = response.json()

    except httpx.TimeoutException:
        logger.error(f"CRM API timeout for customer {crm_customer_id}")
        return {
            "status": "error",
            "error_type": "timeout",
            "message": "API request timed out"
        }

    except httpx.HTTPError as e:
        logger.error(f"CRM API HTTP error for {crm_customer_id}: {e}")
        return {
            "status": "error",
            "error_type": "http_error",
            "message": str(e)
        }

    except Exception as e:
        logger.error(f"Unexpected error syncing {crm_customer_id}: {e}", exc_info=True)
        return {
            "status": "error",
            "error_type": "unknown",
            "message": "Unexpected error during sync"
        }

    # ✅ FIX 3: Safe extraction with null handling
    try:
        customer_data_dict = {
            "email": safe_extract_email(crm_data),
            "first_name": crm_data.get("firstName", ""),
            "last_name": crm_data.get("lastName", ""),
            "phone": safe_extract_phone(crm_data.get("phone")),
            "company": safe_extract_company(crm_data.get("company")),
            "job_title": crm_data.get("jobTitle"),
            "address": safe_extract_address(crm_data.get("address")),
            "tags": safe_extract_tags(crm_data.get("tags", [])),
            "lifetime_value": crm_data.get("lifetimeValue"),  # Pydantic will validate
            "created_at": safe_parse_datetime(crm_data.get("createdAt")),
            "last_contact": safe_parse_datetime(crm_data.get("lastContactDate")),
            "crm_id": crm_customer_id
        }

        # ✅ FIX 4: Validate with Pydantic
        customer_data = CustomerData(**customer_data_dict)

    except Exception as e:
        logger.error(f"Data extraction/validation failed for {crm_customer_id}: {e}")
        return {
            "status": "error",
            "error_type": "validation_failed",
            "message": f"Data validation failed: {str(e)}"
        }

    # ✅ FIX 5: Safe database write with merge strategy
    try:
        # Use $set for CRM fields, $setOnInsert for local-only fields
        result = await db.customers.update_one(
            {"crm_id": crm_customer_id},
            {
                "$set": customer_data.dict(exclude_none=True),
                "$setOnInsert": {
                    "created_locally": datetime.utcnow(),
                    "internal_score": None,  # Preserve local fields
                    "notes": None
                }
            },
            upsert=True
        )

        # ✅ FIX 6: Comprehensive logging
        action = "created" if result.upserted_id else "updated"
        logger.info(
            f"Customer {action}",
            extra={
                "crm_id": crm_customer_id,
                "email": customer_data.email,
                "action": action
            }
        )

        return {
            "status": "success",
            "crm_id": crm_customer_id,
            "email": customer_data.email,
            "action": action
        }

    except Exception as e:
        logger.error(f"Database write failed for {crm_customer_id}: {e}")
        return {
            "status": "error",
            "error_type": "db_write_failed",
            "message": "Failed to write to database"
        }


# ✅ Helper functions for safe extraction

def safe_extract_email(crm_data: Dict) -> str:
    """Extract and validate email"""
    email = crm_data.get("email", "").lower().strip()

    if not email:
        raise ValueError("Email is required")

    # Pydantic EmailStr will do full validation
    return email


def safe_extract_phone(phone: Optional[str]) -> Optional[str]:
    """Safely normalize phone number"""
    if not phone:
        return None

    if not isinstance(phone, str):
        return None

    # Remove common separators
    normalized = phone.replace("-", "").replace(" ", "").replace("(", "").replace(")", "")

    # Remove extension (e.g., "555-1234 ext 123")
    if "ext" in normalized.lower():
        normalized = normalized.lower().split("ext")[0].strip()

    return normalized if normalized else None


def safe_extract_company(company_data: Optional[Dict]) -> Optional[str]:
    """Safely extract company name from nested structure"""
    if not company_data:
        return None

    if isinstance(company_data, dict):
        return company_data.get("name")

    # Sometimes CRM returns string directly
    if isinstance(company_data, str):
        return company_data

    return None


def safe_extract_address(address_data: Optional[Dict]) -> Optional[Dict[str, str]]:
    """Safely extract address, handling missing fields"""
    if not address_data or not isinstance(address_data, dict):
        return None

    # Only include fields that exist and are non-empty
    address = {}
    for field in ["street", "city", "state", "country"]:
        value = address_data.get(field)
        if value:
            address[field] = str(value)

    # Handle zipCode → zip mapping
    zip_code = address_data.get("zipCode") or address_data.get("zip")
    if zip_code:
        address["zip"] = str(zip_code)

    return address if address else None


def safe_extract_tags(tags_data: Optional[List]) -> List[str]:
    """Safely extract tag names"""
    if not tags_data or not isinstance(tags_data, list):
        return []

    tags = []
    for tag in tags_data:
        if isinstance(tag, dict) and tag.get("name"):
            tags.append(tag["name"])
        elif isinstance(tag, str):
            tags.append(tag)

    return tags


def safe_parse_datetime(date_str: Optional[str]) -> Optional[datetime]:
    """Safely parse datetime string"""
    if not date_str:
        return None

    if not isinstance(date_str, str):
        return None

    try:
        return datetime.fromisoformat(date_str.replace("Z", "+00:00"))
    except (ValueError, AttributeError) as e:
        logger.warning(f"Could not parse datetime: {date_str}")
        return None
```

---

## Fixed Version: TypeScript

```typescript
import { z } from 'zod';
import axios, { AxiosError } from 'axios';
import { logger } from './logger';

// ✅ FIX 1: Runtime validation schema
const CustomerDataSchema = z.object({
    email: z.string().email().toLowerCase(),
    firstName: z.string().default(''),
    lastName: z.string().default(''),
    phone: z.string().nullable().optional(),
    company: z.string().nullable().optional(),
    jobTitle: z.string().nullable().optional(),
    address: z.object({
        street: z.string(),
        city: z.string(),
        state: z.string(),
        zip: z.string(),
        country: z.string()
    }).nullable().optional(),
    tags: z.array(z.string()).default([]),
    lifetimeValue: z.number().default(0),
    createdAt: z.date().nullable().optional(),
    lastContact: z.date().nullable().optional(),
    crmId: z.string()
});

type CustomerData = z.infer<typeof CustomerDataSchema>;

interface SyncResult {
    status: 'success' | 'error';
    crmId?: string;
    email?: string;
    errorType?: string;
    message?: string;
}

async function syncCustomerFromCRM(crmCustomerId: string): Promise<SyncResult> {
    // ✅ FIX 2: Comprehensive error handling
    try {
        const response = await axios.get(
            `https://api.crm-system.com/customers/${crmCustomerId}`,
            {
                headers: {
                    'Authorization': `Bearer ${process.env.CRM_API_KEY}`
                },
                timeout: 10000
            }
        );

        const crmData = response.data;

        // ✅ FIX 3: Safe extraction with null handling
        const customerDataRaw = {
            email: safeExtractEmail(crmData),
            firstName: crmData.firstName ?? '',
            lastName: crmData.lastName ?? '',
            phone: safeExtractPhone(crmData.phone),
            company: safeExtractCompany(crmData.company),
            jobTitle: crmData.jobTitle ?? null,
            address: safeExtractAddress(crmData.address),
            tags: safeExtractTags(crmData.tags),
            lifetimeValue: safeParseFloat(crmData.lifetimeValue),
            createdAt: safeParseDate(crmData.createdAt),
            lastContact: safeParseDate(crmData.lastContactDate),
            crmId: crmCustomerId
        };

        // ✅ FIX 4: Runtime validation
        const customerData = CustomerDataSchema.parse(customerDataRaw);

        // ✅ FIX 5: Merge strategy (preserve local fields)
        await prisma.customer.upsert({
            where: { crmId: crmCustomerId },
            update: {
                ...customerData,
                updatedAt: new Date()
                // Don't overwrite local-only fields like internalScore, notes
            },
            create: {
                ...customerData,
                createdAt: new Date(),
                internalScore: null,
                notes: null
            }
        });

        // ✅ FIX 6: Logging
        logger.info('Customer synced', {
            crmId: crmCustomerId,
            email: customerData.email
        });

        return {
            status: 'success',
            crmId: crmCustomerId,
            email: customerData.email
        };

    } catch (error) {
        if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError;

            if (axiosError.response?.status === 404) {
                logger.warn(`Customer ${crmCustomerId} not found in CRM`);
                return {
                    status: 'error',
                    errorType: 'not_found',
                    message: 'Customer not found in CRM'
                };
            }

            if (axiosError.response?.status === 401) {
                logger.error('CRM API authentication failed');
                return {
                    status: 'error',
                    errorType: 'auth_failed',
                    message: 'Authentication failed'
                };
            }

            if (axiosError.response?.status === 429) {
                logger.warn('CRM API rate limit hit');
                return {
                    status: 'error',
                    errorType: 'rate_limited',
                    message: 'Rate limit exceeded'
                };
            }

            if (axiosError.code === 'ECONNABORTED') {
                logger.error(`Timeout syncing ${crmCustomerId}`);
                return {
                    status: 'error',
                    errorType: 'timeout',
                    message: 'Request timed out'
                };
            }
        }

        if (error instanceof z.ZodError) {
            logger.error(`Validation failed for ${crmCustomerId}`, error.errors);
            return {
                status: 'error',
                errorType: 'validation_failed',
                message: `Validation failed: ${error.message}`
            };
        }

        logger.error(`Unexpected error syncing ${crmCustomerId}`, error);
        return {
            status: 'error',
            errorType: 'unknown',
            message: 'Unexpected error'
        };
    }
}

// ✅ Helper functions

function safeExtractEmail(email: any): string {
    if (typeof email !== 'string' || !email) {
        throw new Error('Email is required');
    }
    return email.toLowerCase().trim();
}

function safeExtractPhone(phone: any): string | null {
    if (!phone || typeof phone !== 'string') return null;

    const normalized = phone
        .replace(/[-\s()]/g, '')
        .split('ext')[0]  // Remove extensions
        .trim();

    return normalized || null;
}

function safeExtractCompany(company: any): string | null {
    if (!company) return null;

    if (typeof company === 'object' && company.name) {
        return company.name;
    }

    if (typeof company === 'string') {
        return company;
    }

    return null;
}

function safeExtractAddress(address: any): CustomerData['address'] {
    if (!address || typeof address !== 'object') return null;

    const hasRequiredFields = address.street && address.city && address.state;
    if (!hasRequiredFields) return null;

    return {
        street: address.street,
        city: address.city,
        state: address.state,
        zip: address.zipCode ?? address.zip ?? '',
        country: address.country ?? ''
    };
}

function safeExtractTags(tags: any): string[] {
    if (!Array.isArray(tags)) return [];

    return tags
        .map(tag => {
            if (typeof tag === 'object' && tag.name) return tag.name;
            if (typeof tag === 'string') return tag;
            return null;
        })
        .filter((tag): tag is string => tag !== null);
}

function safeParseFloat(value: any): number {
    if (typeof value === 'number') return value;
    if (!value) return 0;

    if (typeof value === 'string') {
        const cleaned = value.replace(/[$,]/g, '').trim();

        if (['N/A', 'TBD', 'Unknown', ''].includes(cleaned)) {
            return 0;
        }

        const parsed = parseFloat(cleaned);
        return isNaN(parsed) ? 0 : parsed;
    }

    return 0;
}

function safeParseDate(dateStr: any): Date | null {
    if (!dateStr || typeof dateStr !== 'string') return null;

    try {
        const date = new Date(dateStr);
        return isNaN(date.getTime()) ? null : date;
    } catch {
        return null;
    }
}
```

---

## Alternative Approaches & Trade-offs

### Approach A: Fail Fast (Recommended for Critical Syncs)
```python
# If ANY validation fails, abort entire sync
if not customer_data.email:
    raise ValueError("Email required")

# Pros: Data integrity guaranteed
# Cons: One bad record blocks all syncs
# Use when: Data quality matters more than throughput
```

---

### Approach B: Best Effort (Recommended for Bulk Syncs)
```python
# Skip invalid records, continue syncing others
try:
    sync_customer(customer_id)
except Exception as e:
    logger.error(f"Failed to sync {customer_id}: {e}")
    failed_customers.append(customer_id)
    continue  # Keep going

# Pros: Resilient to individual failures
# Cons: Partial success harder to reason about
# Use when: Throughput matters, can retry failed records later
```

---

### Approach C: Staged Validation (Recommended for Production)
```python
# Stage 1: Extract and validate (no side effects)
customer_data = extract_and_validate(crm_data)

# Stage 2: Write to database
write_to_database(customer_data)

# Pros: Separates concerns, easier to test
# Cons: More code
# Use when: Need testability and clarity
```

---

## What Makes A "Strong" Fix?

Candidate should propose solution that includes:
1. ✅ **Null-safe extraction** - Handle missing nested fields
2. ✅ **API error handling** - 404, 429, timeouts, auth failures
3. ✅ **Type validation** - Prevent NaN, Invalid Date from corrupting DB
4. ✅ **Defensive extraction helpers** - Centralized safe parsing
5. ✅ **Logging** - Track what succeeded/failed and why

**Bonus points for mentioning:**
- Pydantic/Zod for runtime validation
- Merge strategy to preserve local fields
- Retry logic with exponential backoff
- Dead letter queue for failed records
- Monitoring/alerting on sync failures

---

## What Makes An "Adequate" Fix?

Minimum acceptable:
- Recognizes null dangers in nested access
- Proposes try/catch around API call
- Mentions need for data validation
- Understands type coercion can fail

---

## What Makes A "Weak" Fix?

Red flags:
- "Just wrap it in try/catch and ignore errors"
- "TypeScript types will catch this" (confuses compile-time with runtime)
- "The API documentation says these fields exist" (blind trust)
- Adds null checks but doesn't specify fallback values
- No consideration of data corruption (NaN, Invalid Date)
- Doesn't question the destructive upsert

---

## Common Misconceptions to Correct

❌ **"TypeScript interfaces protect us"**
→ TypeScript types only exist at compile time, not runtime. API responses need runtime validation.

❌ **"API documentation is accurate"**
→ Documentation lies. Fields marked "required" can be null. Always code defensively.

❌ **"Just add null checks everywhere"**
→ Not enough - need to decide: throw error? use default? skip field? Different per field.

❌ **"Wrapping in try/catch fixes it"**
→ Catching errors is good, but swallowing them silently is dangerous. Need logging and proper error handling.

❌ **"parseFloat returns null on error"**
→ No - it returns `NaN`, which silently corrupts data when written to DB

---

## Key Takeaway

This scenario tests: **Do they have experience with messy real-world data from third-party APIs?**

A senior engineer should:
- Question assumptions immediately
- Want to see actual API responses before trusting code
- Propose defensive extraction patterns
- Consider what happens when things fail
- Think about observability (logging, monitoring)

If they trust external data blindly or think TypeScript types are enough, that's a dangerous gap for integration work.
