import redis
from config import settings

r = redis.from_url(settings.REDIS_URL or "redis://localhost:6379/0", decode_responses=True)