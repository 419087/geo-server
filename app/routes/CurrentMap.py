from fastapi import APIRouter, Request
from fastapi.templating import Jinja2Templates
import os

router = APIRouter()

# Jinja2 のテンプレートディレクトリを指定
templates = Jinja2Templates(directory="app/templates")

@router.get("/current-map") # GETパラメータで指定されたURL
async def map(request: Request):
    return templates.TemplateResponse("CurrentMap.html", {"request": request})