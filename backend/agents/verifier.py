import os
from google import genai
from dotenv import load_dotenv
import json
import asyncio

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
DEFAULT_MODEL = os.getenv("DEFAULT_MODEL", "gemini-3.1-flash-lite")

client = genai.Client(api_key=GEMINI_API_KEY)

class AdversarialVerifier:
    async def verify(self, anomaly_data, hypothesis_data):
        """
        Agent 3: Adversarial Verifier
        """
        prompt = f"""
        Act as an Adversarial Verifier. Your job is to red-team the following hypothesis and metrics to ensure zero hallucinations and high confidence.
        
        Metrics: {json.dumps(anomaly_data.get('raw_metrics'), indent=2)}
        Hypothesis: {hypothesis_data.get('hypothesis')}
        Proposed Intervention: {hypothesis_data.get('intervention_draft')}
        
        Evaluate the risk score (0-100), confidence (0.0-1.0), and provide refined intervention steps.
        
        Output ONLY a JSON object:
        {{
            "risk_score": 0-100,
            "confidence_metric": 0.0-1.0,
            "verified_cause": "string",
            "intervention_steps": ["step 1", "step 2"],
            "chain_of_thought": "Your internal verification reasoning process"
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
            
            return json.loads(res_text)
        except Exception as e:
            print(f"Agent 3 Error: {e}", flush=True)
            return {
                "risk_score": 50,
                "confidence_metric": 0.5,
                "verified_cause": "Unverified event",
                "intervention_steps": ["Maintain standard alert status"],
                "chain_of_thought": f"Verification failed/throttled: {str(e)}"
            }
