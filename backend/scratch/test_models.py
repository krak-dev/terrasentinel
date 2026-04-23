import os
from google import genai
from dotenv import load_dotenv
import traceback

load_dotenv()

def test_models():
    api_key = os.getenv("GEMINI_API_KEY")
    models_to_test = ["gemini-3.1-flash-lite-preview", "gemini-3.1-flash-lite"]
    
    client = genai.Client(api_key=api_key)
    
    for m in models_to_test:
        print(f"\n--- Testing model: {m} ---")
        try:
            response = client.models.generate_content(
                model=m,
                contents="Say 'OK' if you see this."
            )
            print(f"SUCCESS for {m}!")
            print(f"Response: {response.text}")
        except Exception as e:
            print(f"FAILED for {m}!")
            print(f"Error type: {type(e)}")
            print(f"Error message: {str(e)}")

if __name__ == "__main__":
    test_models()
