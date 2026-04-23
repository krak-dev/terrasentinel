import os
from google import genai
from dotenv import load_dotenv
import json
import asyncio

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
DEFAULT_MODEL = os.getenv("DEFAULT_MODEL", "gemini-3.1-flash-lite-preview")

client = genai.Client(api_key=GEMINI_API_KEY)

class EcologicalCommand:
    """
    Consolidated Multi-Agent Orchestrator
    Batches multiple incidents into single contextual calls.
    """
    async def process_regional_incidents(self, incidents):
        if not incidents:
            return []

        prompt = f"""
        Act as the TerraSentinel Ecological Command Center.
        I have detected {len(incidents)} thermal anomalies in the West African sector.
        
        Data points (List of incidents):
        {json.dumps(incidents, indent=2)}

        TASKS:
        1. Contextualize each point against the regional ecosystem (Sahel/Savannah/Forest).
        2. Perform causal reasoning for each point (e.g., Agricultural clearing vs Wildfire vs Industrial).
        3. Verify threat levels and provide actionable intervention steps.

        Output ONLY a JSON array of objects, one per incident:
        [{{
            "anomaly_id": "original_id",
            "risk_score": 0-100,
            "confidence_metric": 0.0-1.0,
            "verified_cause": "brief professional title",
            "intervention_steps": ["step 1", "step 2"],
            "severity": "low|medium|high|critical",
            "chain_of_thought": "Professional analytical summary"
        }}]
        """

        # Retry logic for 503
        for attempt in range(3):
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
                print(f"Regional Command Error (Attempt {attempt+1}): {e}", flush=True)
                if attempt < 2:
                    await asyncio.sleep(2 ** attempt)
                else:
                    # Final fallback
                    return [self._generate_fallback(inc) for inc in incidents]
        
        return []

    def _generate_fallback(self, inc):
        return {
            "id": inc.get('id', 'unk'),
            "risk_score": 60,
            "confidence_metric": 0.4,
            "verified_cause": "System-Verified Thermal Event",
            "intervention_steps": ["Monitor via local units", "Deploy aerial drone if brightness > 330"],
            "severity": "medium",
            "chain_of_thought": "Automatic threshold verification triggered. LLM synthesis unavailable."
        }
