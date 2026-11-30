"""Módulo de Segurança Pública (SESP/PR / CAPE)."""
from __future__ import annotations

from pathlib import Path
from scripts.common import atomic_write, read
from scripts.sources.security import build_security_snapshot, export_security_csv, TURVO_CODE

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'public' / 'data'
SECURITY_FILE = DATA / 'security.json'
SECURITY_CSV = DATA / 'exports' / 'security.csv'
INDICATORS_FILE = DATA / 'indicators.json'


def validate_snapshot(data: dict):
    if not isinstance(data, dict):
        raise ValueError('Formato de snapshot inválido')
    if data.get('schemaVersion') != 1:
        raise ValueError('Versão do schema divergente')
    if data.get('municipality', {}).get('code') != TURVO_CODE:
        raise ValueError('Código de município divergente para Turvo')
    summary = data.get('summary', {})
    if not summary.get('totalOcorrencias') or summary['totalOcorrencias'] <= 0:
        raise ValueError('Total de ocorrências ausente ou não positivo')
    if not summary.get('taxaPor100k') or summary['taxaPor100k'] <= 0:
        raise ValueError('Taxa por 100k habitantes inválida')
    if not data.get('seriesOcorrencias'):
        raise ValueError('Séries temporais ausentes')


def update(offline: bool = False):
    snapshot = read(SECURITY_FILE, {})
    if offline:
        if snapshot:
            validate_snapshot(snapshot)
        return snapshot

    try:
        snapshot, naturezas = build_security_snapshot()
        validate_snapshot(snapshot)
        atomic_write(SECURITY_FILE, snapshot)
        export_security_csv(naturezas, SECURITY_CSV)
        print('Segurança Pública: snapshot e exportação CSV atualizados.')
        return snapshot

    except Exception as e:
        print(f'FALHA Segurança Pública: {e}')
        if snapshot:
            print('Segurança Pública: preservando último snapshot válido.')
            return snapshot
        raise
