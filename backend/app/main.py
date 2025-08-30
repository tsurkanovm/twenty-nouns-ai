from __future__ import annotations

import os
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .nouns_generation import (
    async_generate_nouns,
    unique_normalized,
    normalize_word,
)


class NounsRequest(BaseModel):
    count: int = Field(20, ge=1, le=50, description="Number of nouns to return (max 50)")


class NounsResponse(BaseModel):
    nouns: List[str]
    source: str


class GradeRequest(BaseModel):
    target: Optional[List[str]] = None
    expected: Optional[List[str]] = None  # backward-compat
    answers: List[str]


app = FastAPI(title="Twenty Nouns API", version="0.1.0")

# CORS for local frontend
origins = ["http://localhost:5173", "http://127.0.0.1:5173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/nouns", response_model=NounsResponse)
async def get_nouns(req: NounsRequest):
    count = req.count
    nouns, source = await async_generate_nouns(count)
    # ensure exactly count
    nouns = nouns[:count]
    return NounsResponse(nouns=nouns, source=source)


@app.post("/grade")
async def grade(req: GradeRequest):
    # Accept both `target` and legacy `expected`
    target_raw: List[str] = (req.target or req.expected or [])
    answers_raw: List[str] = req.answers or []

    # Normalize with diacritic removal
    target_norm = [normalize_word(w) for w in target_raw if isinstance(w, str)]
    answers_norm = [normalize_word(w) for w in answers_raw if isinstance(w, str)]

    # Keep original target index map for matchIndex
    index_map = {}
    for idx, w in enumerate(target_norm):
        if w not in index_map:
            index_map[w] = idx

    target_set = set(target_norm)

    # presence-based matching; first occurrence counts, duplicates become extra
    matched: set[str] = set()
    results = []
    correct_list: List[str] = []
    extra_list: List[str] = []

    for ans in answers_norm:
        if ans in target_set and ans not in matched:
            matched.add(ans)
            results.append({"word": ans, "status": "correct", "matchIndex": index_map.get(ans, None)})
            correct_list.append(ans)
        else:
            results.append({"word": ans, "status": "extra", "matchIndex": None})
            if ans:
                extra_list.append(ans)

    missed_list: List[str] = [w for w in target_norm if w not in matched]
    for w in missed_list:
        results.append({"word": w, "status": "missed", "matchIndex": index_map.get(w, None)})

    score = len(correct_list)

    # Return both the new schema and legacy fields for compatibility with current frontend
    return {
        "results": results,
        "score": score,
        "correct": sorted(set(correct_list)),
        "missed": sorted(set(missed_list)),
        "extra": sorted(set(extra_list)),
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=int(os.getenv("PORT", 8000)), reload=True)
