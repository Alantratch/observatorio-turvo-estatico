"""Módulo de Finanças Públicas (SICONFI / Tesouro Nacional)."""
from __future__ import annotations

import copy
from datetime import datetime, timezone
from pathlib import Path
from scripts.common import atomic_write, read
from scripts.sources.siconfi import extract_finances_data, fetch_peers_finances, TURVO_CODE

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'public' / 'data'
FINANCES_FILE = DATA / 'finances.json'
INDICATORS_FILE = DATA / 'indicators.json'
COMPARISON_FILE = DATA / 'comparison.json'


def validate_snapshot(data: dict):
    if not isinstance(data, dict):
        raise ValueError('Formato de snapshot inválido')
    if data.get('schemaVersion') != 1:
        raise ValueError('Versão do schema divergente')
    if data.get('municipality', {}).get('code') != TURVO_CODE:
        raise ValueError('Código de município divergente para Turvo')
    summary = data.get('summary', {})
    if not summary.get('receitasRealizadas') or summary['receitasRealizadas'] <= 0:
        raise ValueError('Receitas realizadas ausentes ou não positivas')
    if not summary.get('despesasLiquidadas') or summary['despesasLiquidadas'] <= 0:
        raise ValueError('Despesas liquidadas ausentes ou não positivas')


def update(offline: bool = False):
    snapshot = read(FINANCES_FILE, {})
    if offline:
        if snapshot:
            validate_snapshot(snapshot)
        return snapshot

    try:
        now = datetime.now(timezone.utc).isoformat()
        finances = extract_finances_data(TURVO_CODE)
        peers = fetch_peers_finances(int(finances['latestYear']))

        snapshot = {
            'schemaVersion': 1,
            'module': 'finances',
            'municipality': {'code': TURVO_CODE, 'name': 'Turvo', 'state': 'PR'},
            'source': 'Secretaria do Tesouro Nacional / SICONFI (DCA - Declaração de Contas Anuais)',
            'agency': 'STN',
            'url': 'https://siconfi.tesouro.gov.br/',
            'collectedAt': now,
            'latestYear': finances['latestYear'],
            'summary': finances['summary'],
            'series': finances['series'],
            'funcoesPorAno': finances['funcoesPorAno'],
            'peersComparison': peers,
        }

        validate_snapshot(snapshot)
        atomic_write(FINANCES_FILE, snapshot)
        print('Finanças (SICONFI): snapshot atualizado com sucesso.')
        return snapshot

    except Exception as e:
        print(f'FALHA SICONFI: {e}')
        if snapshot:
            print('Finanças: preservando último snapshot válido.')
            return snapshot
        raise
