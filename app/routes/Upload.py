from fastapi import APIRouter, Request, Response
from fastapi.responses import JSONResponse
import json
from uuid import uuid4

router = APIRouter()

@router.post("/upload")
async def upload(request: Request):
    form_data = await request.form()

    tmp_id = str(uuid4())

    for key in form_data:
        with open(f"app/uploads/{tmp_id}_{key}.json", mode="w") as f:
            f.write(form_data[key])
    
    return Response(content=tmp_id, media_type="text/plain")