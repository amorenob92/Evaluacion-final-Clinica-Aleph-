"""API Clínica Aleph · P1 Esperas y brechas.

Arranque:
    pip install fastapi uvicorn
    uvicorn main:app --reload --port 8000
"""

import sqlite3
from contextlib import closing
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

BASE = Path(__file__).resolve().parent / "datos" / "clinica_aleph.sqlite"

app = FastAPI(title="Clínica Aleph · P1 Esperas y brechas", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


def _consultar(sql: str, params: dict = {}) -> list[dict]:
    """Consulta de solo lectura contra la base SQLite."""
    try:
        with closing(sqlite3.connect(
            BASE.as_uri() + "?mode=ro", uri=True
        )) as conn:
            conn.row_factory = sqlite3.Row
            return [dict(r) for r in conn.execute(sql, params).fetchall()]
    except sqlite3.Error as e:
        raise HTTPException(status_code=503, detail="Base no disponible.") from e


@app.get("/api/salud")
def salud():
    """Estado del servicio."""
    filas = _consultar("SELECT COUNT(*) AS n FROM atenciones")
    return {"estado": "ok", "atenciones": filas[0]["n"]}


@app.get("/api/kpis")
def kpis(prevision: Optional[str] = None):
    """KPIs generales de espera."""
    filtro = "WHERE previsión = :prevision" if prevision else ""
    params = {"prevision": prevision} if prevision else {}
    sql = f"""
        SELECT COUNT(*) AS total_atenciones,
               ROUND(AVG(espera_min), 1) AS espera_promedio,
               MIN(espera_min) AS espera_minima,
               MAX(espera_min) AS espera_maxima
        FROM atenciones
        {filtro}
    """
    return _consultar(sql, params)[0]


@app.get("/api/espera-por-especialidad")
def espera_especialidad(prevision: Optional[str] = None):
    """Espera promedio por especialidad, con desglose Fonasa/Isapre."""
    filtro = "WHERE previsión = :prevision" if prevision else ""
    params = {"prevision": prevision} if prevision else {}
    sql = f"""
        SELECT especialidad_limpia AS especialidad,
               COUNT(*) AS atenciones,
               ROUND(AVG(espera_min), 1) AS promedio,
               ROUND(AVG(CASE WHEN previsión = 'Fonasa'
                   THEN espera_min END), 1) AS promedio_fonasa,
               ROUND(AVG(CASE WHEN previsión = 'Isapre'
                   THEN espera_min END), 1) AS promedio_isapre
        FROM atenciones
        {filtro}
        GROUP BY especialidad_limpia
        ORDER BY promedio DESC
    """
    return _consultar(sql, params)


@app.get("/api/brecha")
def brecha():
    """Brecha de espera Fonasa - Isapre por especialidad."""
    sql = """
        SELECT especialidad_limpia AS especialidad,
               ROUND(AVG(CASE WHEN previsión = 'Fonasa'
                   THEN espera_min END), 1) AS fonasa,
               ROUND(AVG(CASE WHEN previsión = 'Isapre'
                   THEN espera_min END), 1) AS isapre,
               ROUND(AVG(CASE WHEN previsión = 'Fonasa'
                   THEN espera_min END) -
                     AVG(CASE WHEN previsión = 'Isapre'
                   THEN espera_min END), 1) AS brecha_min
        FROM atenciones
        GROUP BY especialidad_limpia
        ORDER BY brecha_min DESC
    """
    return _consultar(sql)


@app.get("/api/evolucion-mensual")
def evolucion(prevision: Optional[str] = None):
    """Espera promedio mensual por previsión."""
    filtro = "AND previsión = :prevision" if prevision else ""
    params = {"prevision": prevision} if prevision else {}
    sql = f"""
        SELECT strftime('%Y-%m', fecha_reserva) AS mes,
               previsión AS prevision,
               COUNT(*) AS atenciones,
               ROUND(AVG(espera_min), 1) AS espera_promedio
        FROM atenciones
        WHERE 1=1 {filtro}
        GROUP BY mes, previsión
        ORDER BY mes
    """
    return _consultar(sql, params)