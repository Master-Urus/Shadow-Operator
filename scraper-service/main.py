import asyncio
import re
import time
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import instaloader
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Shadow Operator Scraper")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ScrapeRequest(BaseModel):
    handle: str

class ScrapeResponse(BaseModel):
    handle: str
    follower_count: int
    bio: str
    is_private: bool
    captions: list[str]
    hashtags: list[str]
    top_comments: list[str]

def extract_hashtags(captions: list[str]) -> list[str]:
    all_hashtags = []
    for caption in captions:
        tags = re.findall(r'#(\w+)', caption)
        all_hashtags.extend(tags)
    return list(set(all_hashtags))[:20]

def extract_comments(post) -> list[str]:
    comments = []
    try:
        for comment in post.get_comments():
            if len(comments) >= 10:
                break
            comments.append(comment.text)
    except:
        pass
    return comments

async def scrape_profile(handle: str) -> ScrapeResponse:
    # Clean handle
    handle = handle.replace('@', '').replace('instagram.com/', '').strip()
    
    L = instaloader.Instaloader()
    
    try:
        profile = instaloader.Profile.from_username(L.context, handle)
    except instaloader.exceptions.ProfileNotExistsException:
        raise HTTPException(status_code=404, detail="Profile not found")
    except instaloader.exceptions.LoginRequiredException:
        raise HTTPException(status_code=403, detail="Profile is private and requires login")
    
    # Extract captions from recent posts
    captions = []
    post_comments = []
    
    for i, post in enumerate(profile.get_posts()):
        if i >= 12:  # Get last 12 posts
            break
        
        # Add delay to avoid rate limiting
        await asyncio.sleep(2)
        
        if post.caption:
            captions.append(post.caption)
        
        # Get comments for this post
        comments = extract_comments(post)
        post_comments.extend(comments)
        if len(post_comments) >= 10:
            break
    
    hashtags = extract_hashtags(captions)
    
    return ScrapeResponse(
        handle=handle,
        follower_count=profile.followers,
        bio=profile.biography or "",
        is_private=profile.is_private,
        captions=captions,
        hashtags=hashtags,
        top_comments=post_comments[:10]
    )

@app.post("/scrape")
async def scrape(request: ScrapeRequest):
    return await scrape_profile(request.handle)

@app.get("/health")
async def health():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
