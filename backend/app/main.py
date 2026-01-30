"""
FastAPI main application for Secure Anonymous Voting System.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routes import register, login, vote, audit, admin

app = FastAPI(
    title="Secure Anonymous Voting System",
    description="Privacy-preserving e-voting system with cryptographic nullifiers and Merkle tree auditability",
    version="1.0.0"
)

# CORS middleware for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify actual frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(register.router, tags=["Registration"])
app.include_router(login.router, tags=["Authentication"])
app.include_router(vote.router, tags=["Voting"])
app.include_router(audit.router, tags=["Audit"])
app.include_router(admin.router, tags=["Admin"])


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "message": "Secure Anonymous Voting System API",
        "version": "1.0.0",
        "endpoints": {
            "register": "/register",
            "login": "/login",
            "vote": "/vote",
            "audit": "/audit",
            "admin": "/admin"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}
