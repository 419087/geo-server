from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse
import geopandas as gpd
from geopy.distance import geodesic

router = APIRouter()

@router.get("/current-station")
async def current_station(
    lat: float,
    lon: float,
    radius: float = Query(1.0, gt=0, description="検索半径(km)")
):
    gdf = gpd.read_file("app/static/data/station.geojson")
    point = (lat, lon)

    gdf["within_radius"] = gdf["geometry"].apply(
        lambda geom: is_within_radius(geom, point, radius)
    )

    within_radius_gdf = gdf[gdf["within_radius"]]

    nearby_stations = {
        "radius_km": radius,
        "results": [
            {
                "LineName": row["LineName"],
                "RailwayOperator": row["RailwayOperator"],
                "StationName": row["StationName"],
                "StationCode": row["StationCode"],
            }
            for _, row in within_radius_gdf.iterrows()
        ],
    }

    return JSONResponse(content=nearby_stations)


def is_within_radius(geom, point, radius_km: float) -> bool:
    if geom.geom_type != "Point":
        return False

    location = (geom.y, geom.x)  # (lat, lon)
    distance = geodesic(point, location).km
    return distance <= radius_km
