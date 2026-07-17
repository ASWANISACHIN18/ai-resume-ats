import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "AI Resume Screening ATS"
    database_url: str = os.getenv(
        "DATABASE_URL",
        "postgresql://ats_user:ats_password@db:5432/ats_db",
    )
    secret_key: str = os.getenv("SECRET_KEY", "change-me-in-production")
    access_token_expire_minutes: int = 60 * 24
    anthropic_api_key: str | None = os.getenv("ANTHROPIC_API_KEY")
    cors_origins: list[str] = ["*"]
    upload_dir: str = os.getenv("UPLOAD_DIR", "/app/uploads")


settings = Settings()
