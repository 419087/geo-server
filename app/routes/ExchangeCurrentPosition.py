from fastapi import APIRouter, Response, WebSocket, WebSocketDisconnect, Query
from typing import Dict
from pydantic import BaseModel
import json
from uuid import uuid4

class Position(BaseModel):
    lat: str
    lon: str

position_data = {}

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}  # client_id: WebSocket

    async def connect(self, websocket: WebSocket, client_id: str):
        await websocket.accept()
        self.active_connections[client_id] = websocket
        print(f"WebScoket Connected: {client_id}")

    def disconnect(self, client_id: str):
        self.active_connections.pop(client_id, None)
        position_data.pop(client_id, None)
        print(f"WebScoket Disconnected: {client_id}")

    async def send_position(self, client_id: str, position: Position):
        websocket = self.active_connections.get(client_id)
        try:
            await websocket.send_text(position.model_dump_json())
        except Exception as e:
            print("WebSocket error:", e)

manager = ConnectionManager()

router = APIRouter()

@router.websocket("/send-current-position")
async def send_current_position(websocket: WebSocket):
    tmp_id = websocket.query_params.get("id")
    await manager.connect(websocket, tmp_id)
    await manager.send_position(tmp_id, position_data[tmp_id])
    try:
        while True:
            await websocket.receive_text()  # クライアントからの受信は今回は無視
    except WebSocketDisconnect:
        manager.disconnect(tmp_id)


@router.post("/receive-current-position")
async def receive_current_position(id = Query(None), position: Position = ...):
    if id is None:
        id = str(uuid4())
        position_data[id] = position
        print(id, position)
        
    else:
        position_data[id] = position
        await manager.send_position(id, position)
        print(position)
    
    return Response(content=id, media_type="text/plain")