from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from app.routes import router

app = FastAPI(
    title="BreatheWise API",
    description="Backend services for the BreatheWise eco-navigation platform",
    version="1.0.0"
)

# Configure CORS to allow local development testing if needed
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes
app.include_router(router, prefix="/api")

# Serve the static files
app.mount("/static", StaticFiles(directory="app/static"), name="static")

@app.get("/")
async def root():
    # Redirect base URL to the index.html page
    return RedirectResponse(url="/static/index.html")
