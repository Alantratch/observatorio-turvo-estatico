"""Testes de validação dos novos módulos: Finanças (SICONFI), Contratações (PNCP) e Segurança Pública."""
import unittest
from pathlib import Path
from scripts.common import read
from scripts.modules.finances import validate_snapshot as validate_finances
from scripts.modules.procurement import validate_snapshot as validate_procurement
from scripts.modules.security import validate_snapshot as validate_security

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'public' / 'data'


class NewModulesTests(unittest.TestCase):
    def test_finances_snapshot_validates(self):
        finances = read(DATA / 'finances.json', {})
        self.assertIsNotNone(finances)
        validate_finances(finances)
        self.assertEqual(finances['municipality']['code'], '4127965')
        self.assertGreater(finances['summary']['receitasRealizadas'], 0)
        self.assertGreater(finances['summary']['despesasLiquidadas'], 0)
        self.assertIn('2024', finances['funcoesPorAno'])
        self.assertIn('Saúde', finances['funcoesPorAno']['2024'])
        self.assertIn('Educação', finances['funcoesPorAno']['2024'])
        self.assertIn('4109401', finances['peersComparison'])

    def test_procurement_snapshot_validates(self):
        proc = read(DATA / 'procurement.json', {})
        self.assertIsNotNone(proc)
        validate_procurement(proc)
        self.assertEqual(proc['municipality']['code'], '4127965')
        self.assertGreater(len(proc['contratos']), 0)
        self.assertGreater(proc['summary']['valorTotalContratado'], 0)
        self.assertTrue((DATA / 'exports' / 'procurement.csv').exists())

    def test_security_snapshot_validates(self):
        sec = read(DATA / 'security.json', {})
        self.assertIsNotNone(sec)
        validate_security(sec)
        self.assertEqual(sec['municipality']['code'], '4127965')
        self.assertGreater(sec['summary']['totalOcorrencias'], 0)
        self.assertGreater(sec['summary']['taxaPor100k'], 0)
        self.assertTrue((DATA / 'exports' / 'security.csv').exists())
        self.assertIn('4127965', sec['comparativoRegional'])


if __name__ == '__main__':
    unittest.main()
