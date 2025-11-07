from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional

app = FastAPI()

class EmailUpdate(BaseModel):
    email: str

@app.put("/api/users/{user_id}/email")
async def update_user_email(user_id: str, update: EmailUpdate):
    """Update a user's email address"""
    
    # Validate email format
    if '@' not in update.email:
        raise HTTPException(status_code=400, detail="Invalid email format")
    
    # Update in database
    result = await db.users.update_one(
        {"_id": user_id},
        {"$set": {"email": update.email}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"status": "success", "email": update.email}
