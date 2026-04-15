from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from routes import CurrentMap, VisitMap, SendCleanData, Upload, CurrentStation, ExchangeCurrentPosition
import uvicorn

app = FastAPI()

# ルーターを登録
app.include_router(CurrentMap.router)
app.include_router(ExchangeCurrentPosition.router)
app.include_router(VisitMap.router)
app.include_router(SendCleanData.router)
app.include_router(CurrentStation.router)
app.include_router(Upload.router)

# 静的ファイルを提供
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# アップロードされたファイルの保存フォルダを用意
app.mount("/uploads", StaticFiles(directory="app/uploads"), name="uploads")


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="debug")

# , ssl_certfile="certs/certfile.crt", ssl_keyfile="certs/keyfile.key"