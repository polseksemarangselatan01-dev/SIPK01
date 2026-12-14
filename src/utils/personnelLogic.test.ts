import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPasswordUpdate,
  applyStatusUpdate,
  buildPersonnelList,
  computeSummary,
  filterPersonnel,
  resetSingleOverride,
  serializePersonnelToCsv,
  validatePasswordInput,
} from './personnelLogic';

test('buildPersonnelList loads all 58 personnel with exact first, second, and last entries', () => {
  const list = buildPersonnelList();
  assert.equal(list.length, 58);
  assert.equal(list[0].nrp, '73020406');
  assert.equal(list[0].password, 'Semarang01');
  assert.equal(list[0].nama, 'RISMANTO,S.H.,M.H.');
  assert.equal(list[1].nrp, '70100153');
  assert.equal(list[1].password, 'Gin70100153');
  assert.equal(list[57].nrp, '197906252014122003');
  assert.equal(list[57].pangkat, 'PENGATUR');
});

test('filterPersonnel filters by search query, rank, and tab accurately', () => {
  const overrides = {
    '79081059': {
      password: 'BaruPassword01',
      status: 'updated' as const,
      updatedAt: '2026-12-14T12:00:00Z',
    },
    '73020406': {
      password: 'Semarang01',
      status: 'wrong' as const,
      updatedAt: '2026-12-14T12:00:00Z',
    },
  };
  const list = buildPersonnelList(overrides);

  const searchAli = filterPersonnel(list, {
    searchQuery: 'ali mahfud',
    tab: 'all',
    rank: 'ALL',
  });
  assert.equal(searchAli.length, 1);
  assert.equal(searchAli[0].nrp, '79081059');

  const editedOnly = filterPersonnel(list, {
    searchQuery: '',
    tab: 'edited',
    rank: 'ALL',
  });
  assert.equal(editedOnly.length, 1);
  assert.equal(editedOnly[0].password, 'BaruPassword01');

  const wrongOnly = filterPersonnel(list, {
    searchQuery: '',
    tab: 'wrong',
    rank: 'ALL',
  });
  assert.equal(wrongOnly.length, 1);
  assert.equal(wrongOnly[0].nrp, '73020406');

  const kompolOnly = filterPersonnel(list, {
    searchQuery: '',
    tab: 'all',
    rank: 'KOMPOL',
  });
  assert.equal(kompolOnly.length, 1);
  assert.equal(kompolOnly[0].nama, 'RISMANTO,S.H.,M.H.');
});

test('validatePasswordInput rejects empty or too short passwords and trims valid input', () => {
  assert.equal(validatePasswordInput('   ').valid, false);
  assert.equal(validatePasswordInput('123').valid, false);
  const ok = validatePasswordInput('  Polri2026!  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.trimmed, 'Polri2026!');
});

test('applyPasswordUpdate, applyStatusUpdate, and resetSingleOverride update state cleanly', () => {
  const base = buildPersonnelList();
  const target = base[56]; // ALI MAHFUD

  const updatedOverrides = applyPasswordUpdate(
    {},
    target,
    'SemarangBaru02',
    '2026-12-14T12:10:00Z'
  );
  const afterUpdate = buildPersonnelList(updatedOverrides);
  assert.equal(afterUpdate[56].password, 'SemarangBaru02');
  assert.equal(afterUpdate[56].status, 'updated');

  const markedWrong = applyStatusUpdate(
    updatedOverrides,
    afterUpdate[56],
    'wrong',
    '2026-12-14T12:11:00Z'
  );
  assert.equal(buildPersonnelList(markedWrong)[56].status, 'wrong');

  const afterReset = resetSingleOverride(markedWrong, target.nrp);
  const resetList = buildPersonnelList(afterReset);
  assert.equal(resetList[56].password, 'Semarang01');
  assert.equal(resetList[56].status, 'pending');

  const summary = computeSummary(afterUpdate);
  assert.equal(summary.total, 58);
  assert.equal(summary.editedCount, 1);
  assert.equal(summary.defaultCount, 56); // 58 total minus row 2 (Gin70100153) minus row 57 (SemarangBaru02)
});

test('serializePersonnelToCsv escapes commas in names properly', () => {
  const list = buildPersonnelList().slice(0, 2);
  const csv = serializePersonnelToCsv(list);
  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[1].includes('"RISMANTO,S.H.,M.H."'));
  assert.ok(lines[2].includes('Gin70100153'));
});
