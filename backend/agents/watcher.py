import os
from google import genai
from dotenv import load_dotenv
import json
import asyncio

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
DEFAULT_MODEL = os.getenv("DEFAULT_MODEL", "gemini-3.1-flash-lite")

client = genai.Client(api_key=GEMINI_API_KEY)

class EcologicalWatcher:
    async def check_anomaly(self, telemetry_data):
        """
        Agent 1: Anomaly detection
        """
        lat = telemetry_data.get('lat')
        lng = telemetry_data.get('lng')
        brightness = telemetry_data.get('brightness', 0)
        frp = telemetry_data.get('frp', 0)
        audio_score = telemetry_data.get('audio_anomaly_score', 0)

        if brightness > 320 or frp > 20 or audio_score > 0.75:
            prompt = f"""
            Analyze the following ecological telemetry data and determine if it represents a significant ecological anomaly.
            Data:
            - Coordinates: [{lat}, {lng}]
            - Brightness: {brightness}K
            - FRP (Fire Radiative Power): {frp}
            - Audio Anomaly Score: {audio_score}
            - NDVI Delta: {telemetry_data.get('ndvi_delta')}
            - Species Flag: {telemetry_data.get('species_flag')}

            Output ONLY a JSON object:
            {{
                "anomaly_flag": boolean,
                "reasoning": "brief explanation",
                "severity_estimate": "low|medium|high|critical"
            }}
            """
            try:
                response = await asyncio.to_thread(
                    client.models.generate_content,
                    model=DEFAULT_MODEL,
                    contents=prompt
                )
                res_text = response.text.strip()
                if "```json" in res_text:
                    res_text = res_text.split("```json")[1].split("```")[0].strip()
                elif "```" in res_text:
                     res_text = res_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(res_text)
                return {
                    "anomaly_flag": result.get("anomaly_flag", True),
                    "coordinates": [lat, lng],
                    "raw_metrics": telemetry_data,
                    "watcher_reasoning": result.get("reasoning", "")
                }
            except Exception as e:
                print(f"Agent 1 Error: {e}", flush=True)
                return {
                    "anomaly_flag": True,
                    "coordinates": [lat, lng],
                    "raw_metrics": telemetry_data,
                    "watcher_reasoning": "Threshold exceeded (Fallback)"
                }
        
        return {"anomaly_flag": False}
