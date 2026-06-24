from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "postgresql://adam_os:password@postgres:5432/adam_os"
    secret_key: str = "changeme-in-production"
    anthropic_api_key: str = ""
    google_client_id: str = ""
    google_client_secret: str = ""
    google_redirect_uri: str = "http://localhost:8000/api/auth/google/callback"
    redis_url: str = "redis://redis:6379"
    access_token_expire_minutes: int = 1440

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
