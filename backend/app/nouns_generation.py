from __future__ import annotations

import json
import os
import random
import unicodedata
from typing import List, Optional, Tuple

# Optional OpenAI integration
try:
    from openai import OpenAI  # type: ignore
except Exception:  # pragma: no cover - optional dependency
    OpenAI = None  # type: ignore


def strip_diacritics(text: str) -> str:
    # Remove combining marks while keeping base characters
    nfkd = unicodedata.normalize("NFD", text)
    without_marks = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    return unicodedata.normalize("NFC", without_marks)


def normalize_word(s: str) -> str:
    return strip_diacritics(s.strip().lower())


def unique_normalized(words: List[str]) -> List[str]:
    seen = set()
    out: List[str] = []
    for w in words:
        if not isinstance(w, str):
            continue
        n = normalize_word(w)
        if not n:
            continue
        if n not in seen:
            seen.add(n)
            out.append(n)
    return out


def get_fallback_ukrainian_nouns() -> List[str]:
    # Safety pool of common Ukrainian nouns (singular, nominative). ~200 items.
    pool = [
        "дім","стіл","книга","вікно","місто","машина","хліб","рука","вода","море",
        "рік","ніч","сонце","друг","сім'я","школа","вчитель","міст","дорога","ліс",
        "гора","поле","яблуко","слово","серце","думка","пісня","музика","час","робота",
        "дитина","мати","батько","сніг","дощ","вітер","квітка","сад","ключ","світ",
        "осінь","весна","літо","зима","місяць","тінь","звук","птах","риба","молоко",
        "м'яч","вухо","око","ніс","рот","ніж","ложка","тарілка","стілець","крісло",
        "кімната","квартіра","будинок","двері","стіна","підлога","стеля","лампа","ліжко","шафа",
        "комп'ютер","телефон","екран","клавіатура","миша","кава","чай","цукор","сіль","перець",
        "сир","м'ясо","риба","яйце","каша","борщ","суп","сирник","варення","олія",
        "магазин","ринок","банк","пошта","вулиця","площа","парк","сквер","театр","кіно",
        "музей","бібліотека","книга","газета","журнал","лист","конверт","марка","поїзд","літак",
        "автобус","трамвай","таксі","велосипед","зупинка","станція","квиток","дорога","міст","тунель",
        "берег","пісок","камінь","трава","листя","дерево","кущ","ягода","гриб","полуниця",
        "малина","смородина","вишня","черешня","слива","груша","персик","перчина","огірок","помідор",
        "морква","буряк","картопля","капуста","цибуля","часник","кабачок","гарбуз","соняшник","насіння",
        "зерно","жито","пшениця","ячмінь","овес","кукурудза","млин","борошно","тісто","паляниця",
        "зошит","ручка","олівець","лінійка","щоденник","урок","клас","учень","завдання","контрольна",
        "викладач","ректор","університет","інститут","академія","книжка","карта","глобус","лабораторія","дослід",
        "лікар","медсестра","лікарня","аптека","таблетка","шприц","щеплення","термометр","маска","здоров'я",
        "спорт","гра","команда","м'яч","ворота","поле","суддя","перемога","поразка","рахунок",
        "радість","сміх","сльоза","любов","дружба","правда","мрія","надія","щастя","думка",
        "слухач","читач","глядач","актер","співак","художник","скульптор","письменник","режисер","диригент",
        "пісня","вірш","казка","роман","новела","картина","фільм","спектакль","концерт","сцена",
        "інтернет","сайт","сторінка","повідомлення","файл","папка","мережа","сервер","дані","код",
        "програма","додаток","браузер","пошта","листування","чат","новина","репортаж","стаття","фотографія",
        "камера","мікрофон","колонка","наушники","ноутбук","планшет","годинник","квитанція","рахунок","договір",
    ]
    # Deduplicate and keep order
    pool = list(dict.fromkeys(pool))
    return pool


async def generate_ua_nouns_via_openai(count: int) -> Optional[List[str]]:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key or OpenAI is None:
        return None
    try:
        client = OpenAI(api_key=api_key)
        system = (
            "You output only a JSON array of exactly N Ukrainian common nouns. "
            "Rules: singular; nominative; everyday words; lowercase; no numbering; no extra text; no duplicates, no proper names, no verbs/adjectives."
        )
        user = (
            f"N={count}. Respond with ONLY a JSON array of {count} Ukrainian nouns."
        )
        # Prefer Responses API, fallback to Chat Completions
        text: Optional[str] = None
        try:
            resp = client.responses.create(
                model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                input=[{"role": "system", "content": system}, {"role": "user", "content": user}],
                temperature=0.7,
            )
            text = resp.output_text if hasattr(resp, "output_text") else None
        except Exception:
            chat = client.chat.completions.create(
                model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
                temperature=0.7,
            )
            if chat and getattr(chat, "choices", None):
                text = chat.choices[0].message.content

        if not text:
            return None

        start = text.find("[")
        end = text.rfind("]")
        if start == -1 or end == -1 or end <= start:
            return None
        arr_text = text[start : end + 1]
        nouns = json.loads(arr_text)
        if not isinstance(nouns, list):
            return None
        cleaned: List[str] = []
        for n in nouns:
            if isinstance(n, str):
                norm = normalize_word(n)
                if norm:
                    cleaned.append(norm)
        # De-duplicate while preserving order, and ensure exactly count
        uniq = list(dict.fromkeys(cleaned))
        return uniq[:count]
    except Exception:
        # Don't leak API key or details
        return None


def choose_from_fallback(count: int) -> List[str]:
    pool = get_fallback_ukrainian_nouns()
    if len(pool) < count:
        raise ValueError("Not enough nouns in fallback pool")
    return random.sample(pool, count)


def generate_nouns(count: int) -> Tuple[List[str], str]:
    """High-level generator: try OpenAI, fallback to safety list.
    Returns (nouns, source)."""
    # This wrapper remains synchronous externally; the FastAPI route can await the async when needed.
    # Provided for compatibility if used outside async contexts.
    raise NotImplementedError("Use async_generate_nouns in async contexts")


async def async_generate_nouns(count: int) -> Tuple[List[str], str]:
    nouns = await generate_ua_nouns_via_openai(count)
    if nouns:
        return nouns, "openai"
    return choose_from_fallback(count), "fallback"
