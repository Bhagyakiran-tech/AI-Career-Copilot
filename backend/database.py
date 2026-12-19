
from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

if not MONGO_URI:
    raise ValueError("MONGO_URI is not configured")

client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=10000
)

# Verify MongoDB connection
client.admin.command("ping")

db = client["ai_career_copilot"]

users_collection = db["users"]
career_profiles_collection = db["career_profiles"]

print("MongoDB connected successfully!")
