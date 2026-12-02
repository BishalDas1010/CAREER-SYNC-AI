from pathlib import Path
import sys
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.requests import Request
from fastapi.responses import JSONResponse

if __package__:
    from .routes.analysis import router as analysis_router
else:
    backend_dir = Path(__file__).resolve().parent.parent
    sys.path.insert(0, str(backend_dir))
    from app.routes.analysis import router as analysis_router

logger = logging.getLogger(__name__)

api = FastAPI(title="Career-Sync-AI API")


@api.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled API error for %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred. Please try again."},
    )


@api.get("/")
def home():
    return {"message": "Career-Sync-AI API is started"}


api.include_router(
    analysis_router,
    prefix="/api/v1",
    tags=["Analysis"],
)

# Wrap the whole app so even 500 responses carry CORS headers.
# uvicorn runs `app`, so keep this name.
app = CORSMiddleware(
    app=api,
    allow_origin_regex=(
        r"http://(localhost|127\.0\.0\.1"
        r"|10\.\d+\.\d+\.\d+"
        r"|192\.168\.\d+\.\d+"
        r"|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+):\d+"
    ),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)