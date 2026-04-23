import sqlite3
import json
import os
from datetime import datetime

DB1_PATH = "backend/db/raw_telemetry.db"
DB2_PATH = "backend/db/causal_insights.db"

def get_connection(db_path):
    conn = sqlite3.connect(db_path)
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    # DB 1 - Raw Telemetry
    conn1 = get_connection(DB1_PATH)
    conn1.execute("""
        CREATE TABLE IF NOT EXISTS telemetry_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            lat REAL,
            lng REAL,
            audio_anomaly_score REAL,
            ndvi_delta REAL,
            species_flag TEXT,
            brightness REAL,
            frp REAL,
            confidence TEXT,
            source TEXT DEFAULT 'nasa_firms'
        )
    """)
    conn1.commit()
    conn1.close()

    # DB 2 - Causal Insights
    conn2 = get_connection(DB2_PATH)
    conn2.execute("""
        CREATE TABLE IF NOT EXISTS anomaly_reports (
            id TEXT PRIMARY KEY,
            created_at TEXT NOT NULL,
            coordinates TEXT,
            risk_score INTEGER,
            confidence_metric REAL,
            verified_cause TEXT,
            intervention_steps TEXT,
            chain_of_thought TEXT,
            severity TEXT,
            status TEXT DEFAULT 'active',
            cached INTEGER DEFAULT 0
        )
    """)
    conn2.commit()
    conn2.close()

def save_telemetry(data):
    conn = get_connection(DB1_PATH)
    conn.execute("""
        INSERT INTO telemetry_events (
            timestamp, lat, lng, audio_anomaly_score, ndvi_delta, 
            species_flag, brightness, frp, confidence, source
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.get('timestamp', datetime.utcnow().isoformat()),
        data.get('lat'), data.get('lng'),
        data.get('audio_anomaly_score'), data.get('ndvi_delta'),
        data.get('species_flag'), data.get('brightness'),
        data.get('frp'), data.get('confidence'),
        data.get('source', 'nasa_firms')
    ))
    conn.commit()
    conn.close()

def save_anomaly_report(report_id, report_data, is_cached=0):
    conn = get_connection(DB2_PATH)
    conn.execute("""
        INSERT OR REPLACE INTO anomaly_reports (
            id, created_at, coordinates, risk_score, confidence_metric,
            verified_cause, intervention_steps, chain_of_thought, severity, status, cached
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        report_id,
        datetime.utcnow().isoformat(),
        json.dumps(report_data.get('coordinates')),
        report_data.get('risk_score'),
        report_data.get('confidence_metric'),
        report_data.get('verified_cause'),
        json.dumps(report_data.get('intervention_steps')),
        report_data.get('chain_of_thought'),
        report_data.get('severity'),
        report_data.get('status', 'active'),
        is_cached
    ))
    conn.commit()
    conn.close()

def get_cached_anomaly(lat, lng, radius=0.5):
    conn = get_connection(DB2_PATH)
    cursor = conn.execute("SELECT * FROM anomaly_reports")
    rows = cursor.fetchall()
    conn.close()
    
    for row in rows:
        coords = json.loads(row['coordinates'])
        alat, alng = coords[0], coords[1]
        if abs(alat - lat) <= radius and abs(alng - lng) <= radius:
            return dict(row)
    return None

if __name__ == "__main__":
    init_db()
