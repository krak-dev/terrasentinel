import os
from google import genai
from dotenv import load_dotenv
import traceback

load_dotenv()

def test_gemini():
    api_key = os.getenv("GEMINI_API_KEY")
    model_name = os.getenv("DEFAULT_MODEL", "gemini-3.1-flash-lite-preview")
    print(f"Testing with API Key: {api_key[:5]}...{api_key[-3:]}")
    print(f"Model: {model_name}")
    
    client = genai.Client(api_key=api_key)
    try:
        response = client.models.generate_content(
            model=model_name,
            contents="Say hello!"
        )
        print("SUCCESS!")
        print(f"Response: {response.text}")
    except Exception as e:
        print("FAILED!")
        print(f"Error: {e}")
        traceback.print_exc()

if __name__ == "__main__":
    test_gemini()
