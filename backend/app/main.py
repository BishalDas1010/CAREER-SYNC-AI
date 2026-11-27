from fastapi import FastAPI

app = FastAPI(
    title="Career-Sync-AI",
    description="AI-powered ATS Resume Analyzer",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "Career-Sync-AI backend is running!"
    }