from fastapi import APIRouter
from fastapi.responses import JSONResponse
import json

router = APIRouter()

@router.get("/clean-data/region")
async def send_clean_data():
    with open("app/resources/CleanData/RegionVisitDates.json", mode="r", encoding="utf-8") as f:
        region_data = json.load(f)
    return JSONResponse(content=region_data)
    
@router.get("/clean-data/station")
async def send_clean_data():
    with open("app/resources/cleanData/stationVisitDates.json", mode="r", encoding="utf-8") as f:
        station_data = json.load(f)
    return JSONResponse(content=station_data)