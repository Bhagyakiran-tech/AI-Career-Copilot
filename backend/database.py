from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

client = MongoClient(MONGO_URI)

db = client["ai_career_copilot"]

users_collection = db["users"]
career_profiles_collection = db["career_profiles"]

print("MongoDB connected successfully!")