import os
from google import genai
import chromadb
from dotenv import load_dotenv
import json
import asyncio

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
DEFAULT_MODEL = os.getenv("DEFAULT_MODEL", "gemini-3.1-flash-lite")

client = genai.Client(api_key=GEMINI_API_KEY)

class CausalReasoner:
    def __init__(self):
        self.chroma_client = chromadb.Client()
        self.collection = self.chroma_client.create_collection(name="ecological_history")
        self._seed_data()

    def _seed_data(self):
        summaries = [
            "2019: Severe brush fire in West African Sahel due to escaped agricultural clearing. Mitigation required 48h response.",
            "2021: Ivory Coast elephant corridor saw spike in acoustic anomalies; later confirmed as illegal logging activities.",
            "2022: Rainfall deficit in Burkina Faso led to NDVI drop of -0.4, causing increased conflict over water resources.",
            "2023: Successful thermal monitoring deployment in Ghana forest reserves reduced illegal charcoal burning by 40%.",
            "2020: Migration patterns of Loxodonta africana shifted 50km North due to thermal stress and habitat fragmentation."
        ]
        self.collection.add(
            documents=summaries,
            ids=[f"hist-{i}" for i in range(len(summaries))],
            metadatas=[{"type": "historical_event"} for _ in summaries]
        )

    async def synthesize(self, anomaly_data):
        """
        Agent 2: Contextual synthesis
        """
        metrics = anomaly_data.get('raw_metrics', {})
        query_text = f"Anomalies at {anomaly_data['coordinates']} with metrics {metrics}"
        
        results = await asyncio.to_thread(
            self.collection.query,
            query_texts=[query_text],
            n_results=2
        )
        context = " ".join(results['documents'][0])

        prompt = f"""
        Given the following anomaly data and historical context, provide a causal hypothesis and a draft intervention.
        
        Anomaly Data:
        {json.dumps(anomaly_data, indent=2)}
        
        Historical Context:
        {context}
        
        Output ONLY a JSON object:
        {{
            "hypothesis": "detailed causal explanation",
            "intervention_draft": "proposed steps",
            "supporting_evidence": ["fact 1", "fact 2"]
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
            print(f"Agent 2 Error: {e}", flush=True)
            return {
                "hypothesis": "Possible thermal event under investigation.",
                "intervention_draft": "Deploy field reconnaissance.",
                "supporting_evidence": ["Thermal spike detected"]
            }
