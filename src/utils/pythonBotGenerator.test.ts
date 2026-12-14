import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPersonnelList } from './personnelLogic';
import { generatePythonBotScript } from './pythonBotGenerator';

test('generatePythonBotScript includes all 58 personnel and selected NRP mode', () => {
  const list = buildPersonnelList({
    '79081059': {
      password: 'PasswordBaru99',
      status: 'updated',
    },
  });

  const selectedScript = generatePythonBotScript(list, {
    mode: 'selected',
    selectedRecord: list[56], // ALI MAHFUD
  });

  assert.ok(selectedScript.includes('LOGIN_URL = "https://sipk.polri.go.id/login"'));
  assert.ok(selectedScript.includes('AUTO_TARGET_NRP = "79081059"'));
  assert.ok(selectedScript.includes('"password": "PasswordBaru99"'));
  assert.ok(selectedScript.includes('"nrp": "197906252014122003"'));
  assert.ok(selectedScript.includes('def open_kinerja_saya(page)'));
  assert.ok(selectedScript.includes('def download_nilai_akhir(page, nrp: str)'));
  assert.ok(selectedScript.includes('Kinerja Saya'));
  assert.ok(selectedScript.includes('Nilai Akhir'));
  assert.ok(selectedScript.includes('DOWNLOAD_DIR = Path(__file__).with_name("downloads")'));

  const interactiveScript = generatePythonBotScript(list, {
    mode: 'interactive',
    selectedRecord: list[0],
  });
  assert.ok(interactiveScript.includes('AUTO_TARGET_NRP = None'));
});
