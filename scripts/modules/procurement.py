"""Módulo de Compras e Licitações Públicas (PNCP / Legislação 14.133)."""
from __future__ import annotations

from pathlib import Path
from scripts.common import atomic_write, read
from scripts.sources.procurement import build_procurement_snapshot, export_csv, TURVO_CODE

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'public' / 'data'
PROCUREMENT_FILE = DATA / 'procurement.json'
PROCUREMENT_CSV = DATA / 'exports' / 'procurement.csv'
INDICATORS_FILE = DATA / 'indicators.json'


def validate_snapshot(data: dict):
    if not isinstance(data, dict):
        raise ValueError('Formato de snapshot inválido')
    if data.get('schemaVersion') != 1:
        raise ValueError('Versão do schema divergente')
    if data.get('municipality', {}).get('code') != TURVO_CODE:
        raise ValueError('Código de município divergente para Turvo')
    summary = data.get('summary', {})
    if not summary.get('totalContratosRegistrados') or summary['totalContratosRegistrados'] <= 0:
        raise ValueError('Total de contratos não registrado')
    if not summary.get('valorTotalContratado') or summary['valorTotalContratado'] <= 0:
        raise ValueError('Valor total contratado inválido')
    if not data.get('contratos'):
        raise ValueError('Lista de contratos ausente')


def update(offline: bool = False):
    snapshot = read(PROCUREMENT_FILE, {})
    if offline:
        if snapshot:
            validate_snapshot(snapshot)
        return snapshot

    try:
        snapshot, records = build_procurement_snapshot()
        validate_snapshot(snapshot)
        atomic_write(PROCUREMENT_FILE, snapshot)
        export_csv(records, PROCUREMENT_CSV)
        print('Contratações (PNCP): snapshot e exportação CSV atualizados.')
        return snapshot

    except Exception as e:
        print(f'FALHA Contratações: {e}')
        if snapshot:
            print('Contratações: preservando último snapshot válido.')
            return snapshot
        raise
