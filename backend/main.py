import os
import asyncio
import json
import uuid
import aiohttp
import pandas as pd
from io import StringIO
from datetime import datetime
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from backend.db.database import init_db, save_telemetry, save_anomaly_report, get_cached_anomaly
from backend.agents.regional_command import EcologicalCommand

load_dotenv()

app = FastAPI(title="TerraSentinel Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global State
DEMO_MODE = False
active_connections = []
command_center = EcologicalCommand()

# Env vars
NASA_FIRMS_API_KEY = os.getenv("NASA_FIRMS_API_KEY")
POLL_INTERVAL = int(os.getenv("POLL_INTERVAL_SECONDS", 120))

@app.on_event("startup")
async def startup_event():
    init_db()
    asyncio.create_task(poll_nasa_firms())

@app.post("/demo-mode")
async def toggle_demo_mode(enabled: bool):
    global DEMO_MODE
    DEMO_MODE = enabled
    if DEMO_MODE:
        asyncio.create_task(trigger_demo_anomaly())
    return {"demo_mode": DEMO_MODE}

async def trigger_demo_anomaly():
    try:
        with open("backend/mock_data/demo_responses.json", "r") as f:
            demo_responses = json.load(f)
            resp = demo_responses[0]
            resp['anomaly_id'] = f"demo-{str(uuid.uuid4())[:8]}"
            payload = {
                "event": "anomaly_detected",
                "anomaly_id": resp['anomaly_id'],
                "coordinates": resp['coordinates'],
                "severity": resp['severity'],
                "chain_of_thought_stream": resp['chain_of_thought'],
                "final_payload": resp
            }
            await broadcast_anomaly(payload)
    except Exception as e:
        print(f"Demo trigger error: {e}", flush=True)

@app.get("/status")
async def get_status():
    return {"demo_mode": DEMO_MODE, "status": "operational"}

@app.get("/api/tactical-assets")
async def get_tactical_assets():
    try:
        with open("backend/mock_data/tactical_assets.json", "r") as f:
            return json.load(f)
    except Exception as e:
        return {"rangers": [], "drones": []}

@app.get("/api/anomaly-reports")
async def get_anomaly_reports():
    try:
        from backend.db.database import get_connection, DB2_PATH
        conn = get_connection(DB2_PATH)
        cursor = conn.execute("SELECT * FROM anomaly_reports ORDER BY created_at DESC")
        reports = cursor.fetchall()
        conn.close()
        
        results = []
        for row in reports:
             results.append({
                 "anomaly_id": row['id'],
                 "coordinates": json.loads(row['coordinates']),
                 "risk_score": row['risk_score'],
                 "confidence_metric": row['confidence_metric'],
                 "verified_cause": row['verified_cause'],
                 "intervention_steps": json.loads(row['intervention_steps']),
                 "chain_of_thought": row['chain_of_thought'],
                 "severity": row['severity'],
                 "created_at": row['created_at'],
                 "status": "unresolved" # basic mock status
             })
        return results
    except Exception as e:
        print(f"Error fetching anomaly reports: {e}")
        return []

@app.get("/api/telemetry-events")
async def get_telemetry_events(limit: int = 20):
    try:
        from backend.db.database import get_connection, DB1_PATH
        conn = get_connection(DB1_PATH)
        cursor = conn.execute(f"SELECT * FROM telemetry_events ORDER BY created_at DESC LIMIT {limit}")
        events = cursor.fetchall()
        conn.close()
        
        results = []
        for row in events:
            # Reversing so time series charts look correct (oldest to newest in the limit)
            results.insert(0, {
                "id": row['id'],
                "lat": row['lat'],
                "lng": row['lng'],
                "brightness": row['brightness'],
                "frp": row['frp'],
                "confidence": row['confidence'],
                "timestamp": row['timestamp'],
                "audio_anomaly_score": row['audio_anomaly_score'],
                "ndvi_delta": row['ndvi_delta'],
                "species_flag": row['species_flag'],
                "created_at": row['created_at']
            })
        return results
    except Exception as e:
        print(f"Error fetching telemetry: {e}")
        return []

@app.websocket("/ws/anomalies")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    
    try:
        from backend.db.database import get_connection, DB2_PATH
        conn = get_connection(DB2_PATH)
        cursor = conn.execute("SELECT * FROM anomaly_reports ORDER BY created_at DESC LIMIT 5")
        recent = cursor.fetchall()
        conn.close()
        for row in recent:
            payload = {
                "event": "anomaly_detected",
                "anomaly_id": row['id'],
                "coordinates": json.loads(row['coordinates']),
                "severity": row['severity'],
                "chain_of_thought_stream": row['chain_of_thought'],
                "final_payload": {
                    "risk_score": row['risk_score'],
                    "confidence_metric": row['confidence_metric'],
                    "verified_cause": row['verified_cause'],
                    "intervention_steps": json.loads(row['intervention_steps']),
                    "chain_of_thought": row['chain_of_thought'],
                    "anomaly_id": row['id'],
                    "coordinates": json.loads(row['coordinates']),
                    "severity": row['severity']
                }
            }
            await websocket.send_json(payload)
    except Exception as e:
        print(f"Error sending catch-up: {e}", flush=True)

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        if websocket in active_connections:
            active_connections.remove(websocket)

async def broadcast_anomaly(payload):
    for connection in active_connections:
        try:
            await connection.send_json(payload)
        except Exception:
            if connection in active_connections:
                active_connections.remove(connection)

async def batch_process_incidents(incidents):
    if not incidents: return
    
    print(f"Batching {len(incidents)} incidents into regional analysis...", flush=True)
    results = await command_center.process_regional_incidents(incidents)
    
    for res in results:
        # Match back to original incident for coords
        inc_id = res.get('anomaly_id') or res.get('id')
        match = next((i for i in incidents if i['id'] == inc_id), incidents[0])
        
        report_id = match['id']
        risk_score = res.get('risk_score', 50)
        severity = res.get('severity', 'medium')
        
        report_payload = {
            "id": report_id,
            "coordinates": [match['lat'], match['lng']],
            "risk_score": risk_score,
            "confidence_metric": res.get('confidence_metric', 0.5),
            "verified_cause": res.get('verified_cause', 'Thermal Event'),
            "intervention_steps": res.get('intervention_steps', []),
            "chain_of_thought": res.get('chain_of_thought', ''),
            "severity": severity
        }
        
        save_anomaly_report(report_id, report_payload, is_cached=1)
        
        await broadcast_anomaly({
            "event": "anomaly_detected",
            "anomaly_id": report_id,
            "coordinates": [match['lat'], match['lng']],
            "severity": severity,
            "chain_of_thought_stream": res.get('chain_of_thought', ''),
            "final_payload": report_payload
        })

async def fetch_with_retry(session, url, retries=1):
    for i in range(retries + 1):
        try:
            async with session.get(url) as response:
                if response.status in [429, 503]:
                    if i < retries:
                        await asyncio.sleep(3)
                        continue
                response.raise_for_status()
                return await response.text()
        except Exception as e:
            if i < retries:
                await asyncio.sleep(3)
                continue
            raise e

async def poll_nasa_firms():
    url = f"https://firms.modaps.eosdis.nasa.gov/api/area/csv/{NASA_FIRMS_API_KEY}/VIIRS_SNPP_NRT/world/1"
    
    while True:
        try:
            print(f"Polling NASA FIRMS... {datetime.now().isoformat()}", flush=True)
            async with aiohttp.ClientSession() as session:
                csv_data = await fetch_with_retry(session, url)
                df = pd.read_csv(StringIO(csv_data))
                
                if df.empty:
                    print("No active fires detected.", flush=True)
                else:
                    new_incidents = []
                    for _, row in df.iterrows():
                        lat, lng = row['latitude'], row['longitude']
                        
                        # Threshold Check (Optimized for Demo)
                        if row['bright_ti4'] < 300 and row['frp'] < 1.0:
                            continue
                            
                        # Cache & Spatial Dedup
                        if any(abs(ni['lat'] - lat) < 0.1 and abs(ni['lng'] - lng) < 0.1 for ni in new_incidents):
                            continue
                        if get_cached_anomaly(lat, lng):
                            continue
                            
                        new_incidents.append({
                            "id": str(uuid.uuid4())[:8],
                            "lat": lat,
                            "lng": lng,
                            "brightness": row['bright_ti4'],
                            "frp": row['frp']
                        })
                    
                    if new_incidents:
                        # Batch call!
                        await batch_process_incidents(new_incidents[:10]) # Limit to 10 per batch for RPD
                        
        except Exception as e:
            print(f"Poll Error: {e}", flush=True)

        await asyncio.sleep(POLL_INTERVAL)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
