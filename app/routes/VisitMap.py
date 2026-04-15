from fastapi import APIRouter, Request
from fastapi.templating import Jinja2Templates
import os

router = APIRouter()

# Jinja2 のテンプレートディレクトリを指定
templates = Jinja2Templates(directory="app/templates")

@router.get("/visit-map") # GETパラメータで指定されたURL
async def map(request: Request):
    return templates.TemplateResponse("VisitMap.html", {"request": request})

@router.post("/map/api/notify-disconnect")
async def notify_disconnect(request: Request):
    raw_body = await request.body()
    id = raw_body.decode("utf-8").strip()
    
    if id is not None:
        try:
            os.remove(f"app/uploads/{id}_Region.json")
        except FileNotFoundError:
            print(f"[warn] {id}_Region.json not found")

        try:
            os.remove(f"app/uploads/{id}_Station.json")
        except FileNotFoundError:
            print(f"[warn] {id}_Station.json not found")

    return {"status": "ok"}
