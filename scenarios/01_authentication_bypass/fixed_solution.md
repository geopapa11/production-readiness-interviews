# Fixed Solution: Authentication Bypass

## Critical Issues Fixed

### 🔴 Issue 1: No Authentication (CRITICAL)
**Problem:** Anyone can update anyone else's email address  
**Impact:** Complete account takeover via password reset  
**Severity:** CRITICAL - Immediate security vulnerability

### 🔴 Issue 2: No Authorization Check (CRITICAL)
**Problem:** Even with auth, need to verify user can only modify their own email  
**Impact:** Authenticated users can still attack each other  
**Severity:** CRITICAL - IDOR vulnerability

### 🟡 Issue 3: No Email Verification (MEDIUM)
**Problem:** Email changes immediately without confirmation  
**Impact:** Attacker can lock out legitimate user  
**Severity:** MEDIUM - Security and UX issue

### 🟡 Issue 4: No Audit Logging (MEDIUM)
**Problem:** No record of who changed what when  
**Impact:** Cannot investigate security incidents  
**Severity:** MEDIUM - Compliance and forensics

### 🟡 Issue 5: No Rate Limiting (MEDIUM)
**Problem:** Can spam email change requests  
**Impact:** DoS or abuse  
**Severity:** MEDIUM - Defense in depth

---

## Fixed Version (Pseudocode)

```python
# CONCEPTUAL FIX - Focus on security patterns, not exact syntax

@app.put("/api/users/{user_id}/email")
async def update_user_email(
    user_id: str, 
    update: EmailUpdate,
    current_user: User = Depends(get_authenticated_user)  # ✅ FIX 1: Require authentication
):
    """Update a user's email address with proper security"""
    
    # ✅ FIX 2: Authorization - user can only update their own email
    if current_user.id != user_id:
        audit_log.warning(f"User {current_user.id} tried to update {user_id}'s email")
        raise HTTPException(403, "Can only update your own email")
    
    # ✅ FIX 3: Get old email for verification and audit
    user = await db.users.find_one({"_id": user_id})
    if not user:
        raise HTTPException(404, "User not found")
    
    old_email = user["email"]
    
    # ✅ FIX 4: Don't change email immediately - require verification
    verification_token = generate_secure_token()
    
    await db.email_change_requests.insert_one({
        "user_id": user_id,
        "old_email": old_email,
        "new_email": update.email,
        "token": verification_token,
        "created_at": now(),
        "expires_at": now() + timedelta(hours=24)
    })
    
    # ✅ FIX 5: Audit logging
    await db.audit_log.insert_one({
        "user_id": user_id,
        "action": "email_change_requested",
        "old_value": old_email,
        "new_value": update.email,
        "requested_by": current_user.id,
        "ip_address": request.client.host,
        "timestamp": now()
    })
    
    # ✅ FIX 6: Send verification to BOTH emails
    await send_verification_email(
        to=update.email,
        subject="Verify your new email",
        verification_link=f"/verify-email/{verification_token}"
    )
    
    await send_notification_email(
        to=old_email,
        subject="Email change requested",
        message="If this wasn't you, secure your account immediately"
    )
    
    # ✅ FIX 7: Rate limiting (done at middleware/decorator level)
    # @rate_limit(max_requests=3, window=3600)  # 3 per hour
    
    return {
        "status": "verification_sent",
        "message": "Check your new email to confirm the change"
    }


# Separate endpoint to complete verification
@app.post("/api/verify-email/{token}")
async def verify_email_change(token: str):
    """Complete the email change after verification"""
    
    request = await db.email_change_requests.find_one({
        "token": token,
        "expires_at": {"$gt": now()}
    })
    
    if not request:
        raise HTTPException(400, "Invalid or expired token")
    
    # Actually update the email now
    await db.users.update_one(
        {"_id": request["user_id"]},
        {"$set": {
            "email": request["new_email"],
            "email_verified": True
        }}
    )
    
    # Log the completion
    await db.audit_log.insert_one({
        "user_id": request["user_id"],
        "action": "email_change_completed",
        "new_value": request["new_email"],
        "timestamp": now()
    })
    
    # Clean up the request
    await db.email_change_requests.delete_one({"_id": request["_id"]})
    
    return {"status": "success", "email": request["new_email"]}
```

---

## Alternative Approaches & Trade-offs

### Approach A: Immediate Change with Notification (What we show above)
**Pros:**
- Best security - prevents immediate takeover
- User maintains control via old email
- Industry standard for sensitive changes

**Cons:**
- More complex (two endpoints, tokens, expiry)
- Slower UX (requires email check)

**When to use:** Financial services, healthcare, anything security-sensitive

---

### Approach B: Immediate Change with 24hr Rollback Window
```python
# Change email immediately but keep old email with ability to revert

await db.users.update_one(
    {"_id": user_id},
    {"$set": {
        "email": new_email,
        "previous_email": old_email,
        "email_change_date": now(),
        "rollback_token": generate_token()
    }}
)

# Send rollback link to OLD email
await send_email(
    to=old_email,
    message="Your email was changed. Click here to undo within 24 hours"
)
```

**Pros:**
- Faster UX (immediate change)
- Still recoverable if attacked
- Simpler flow

**Cons:**
- 24hr window where attacker could do damage
- Relies on old email still being accessible

**When to use:** Lower-risk applications where UX matters more than security

---

### Approach C: Two-Factor Confirmation
```python
# Require current password or 2FA code to change email

if not verify_password(current_user, provided_password):
    raise HTTPException(401, "Password required to change email")

# Then proceed with change...
```

**Pros:**
- Additional security layer
- Prevents session hijacking attacks
- No email verification needed (though still recommended)

**Cons:**
- More friction for legitimate user
- Doesn't help if attacker has password

**When to use:** In combination with Approach A for maximum security

---

## What Makes A "Strong" Fix?

Candidate should propose solution that includes:
1. ✅ **Authentication** - Verify who is making the request
2. ✅ **Authorization** - Verify they can only modify their own account
3. ✅ **Verification** - Confirm they control the new email
4. ✅ **Notification** - Alert old email about the change
5. ✅ **Audit Trail** - Log for security investigations

**Bonus points for mentioning:**
- Rate limiting
- Token expiry
- Rollback mechanism
- Password/2FA confirmation
- IP address logging

---

## What Makes An "Adequate" Fix?

Minimum acceptable:
- Adds authentication middleware
- Checks user_id matches authenticated user
- Mentions email verification (even if doesn't implement)

---

## What Makes A "Weak" Fix?

Red flags:
- Just adds try/catch without fixing security
- Adds API key validation but not user-specific auth
- Focuses only on email format validation
- Can't explain why auth isn't enough (needs authz too)
- Proposes solutions that don't actually prevent the attack

---

## Common Misconceptions to Correct

❌ **"Just add JWT and it's secure"**
→ Need to also verify the user_id in URL matches JWT claim

❌ **"Email validation solves this"**
→ Validation ensures format is correct, doesn't prevent unauthorized access

❌ **"Rate limiting is the fix"**
→ Rate limiting is defense-in-depth, not the primary control

❌ **"Just check if they're logged in"**
→ Need to check they're logged in AS THE USER being modified

---

## Key Takeaway

This scenario tests: **Do they understand the difference between authentication (who are you?) and authorization (what can you do?)**

Many developers confuse these. A senior engineer should:
- Recognize IDOR vulnerabilities instantly
- Know that authentication alone isn't enough
- Think about verification flows
- Consider audit trails for sensitive operations

If they miss this even with hints, it's a critical gap for a senior role.
