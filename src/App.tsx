/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { CommandCenter } from './components/CommandCenter';
import { PersonnelTable } from './components/PersonnelTable';
import { PythonBotDialog } from './components/PythonBotDialog';
import { SourceImageDialog } from './components/SourceImageDialog';
import { SummaryStrip } from './components/SummaryStrip';
import { TopBar } from './components/TopBar';
import {
  SIPK_PORTAL_URL,
  type LoginStatus,
  type PersonnelRecord,
} from './data/personnel';
import {
  STORAGE_KEY,
  applyPasswordUpdate,
  applyStatusUpdate,
  buildPersonnelList,
  computeSummary,
  filterPersonnel,
  getUniqueRanks,
  resetSingleOverride,
  serializePersonnelToCsv,
  type FilterTab,
  type OverrideMap,
} from './utils/personnelLogic';

function loadStoredOverrides(): OverrideMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as OverrideMap;
    }
    return {};
  } catch {
    return {};
  }
}

const SELECTED_NRP_KEY = 'sipk_polri_selected_nrp_v1';

function loadSelectedNrp(): string {
  try {
    return window.localStorage.getItem(SELECTED_NRP_KEY) || '73020406';
  } catch {
    return '73020406';
  }
}

export default function App() {
  const [overrides, setOverrides] = useState<OverrideMap>(() => loadStoredOverrides());
  const [selectedNrp, setSelectedNrp] = useState<string>(() => loadSelectedNrp());
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [selectedRank, setSelectedRank] = useState('ALL');
  const [sourceDialogOpen, setSourceDialogOpen] = useState(false);
  const [pythonBotDialogOpen, setPythonBotDialogOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      // Ignore quota or storage unavailability errors
    }
  }, [overrides]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SELECTED_NRP_KEY, selectedNrp);
    } catch {
      // Ignore storage unavailability errors
    }
  }, [selectedNrp]);

  const personnelList = useMemo(() => buildPersonnelList(overrides), [overrides]);
  const summary = useMemo(() => computeSummary(personnelList), [personnelList]);
  const ranks = useMemo(() => getUniqueRanks(personnelList), [personnelList]);

  const filteredRecords = useMemo(
    () =>
      filterPersonnel(personnelList, {
        searchQuery,
        tab: activeTab,
        rank: selectedRank,
      }),
    [personnelList, searchQuery, activeTab, selectedRank]
  );

  const selectedRecord = useMemo(() => {
    return (
      personnelList.find((item) => item.nrp === selectedNrp) ?? personnelList[0]
    );
  }, [personnelList, selectedNrp]);

  function handleUpdatePassword(record: PersonnelRecord, newPassword: string) {
    const now = new Date().toISOString();
    setOverrides((prev) => applyPasswordUpdate(prev, record, newPassword, now));
  }

  function handleUpdateStatus(record: PersonnelRecord, status: LoginStatus) {
    const now = new Date().toISOString();
    setOverrides((prev) => applyStatusUpdate(prev, record, status, now));
  }

  function handleResetPassword(record: PersonnelRecord, toSemarangDefault = false) {
    setOverrides((prev) => resetSingleOverride(prev, record.nrp, toSemarangDefault));
  }

  function handleResetAllOverrides() {
    setOverrides({});
  }

  function handleExportCsv() {
    const csv = serializePersonnelToCsv(personnelList);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'daftar-nrp-password-sipk.csv';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar />

      <main>
        <CommandCenter
          selectedRecord={selectedRecord}
          onUpdatePassword={handleUpdatePassword}
          onUpdateStatus={handleUpdateStatus}
          onResetPassword={handleResetPassword}
          onOpenPythonBot={() => setPythonBotDialogOpen(true)}
        />

        <SummaryStrip
          total={summary.total}
          defaultCount={summary.defaultCount}
          editedCount={summary.editedCount}
          verifiedCount={summary.verifiedCount}
          wrongCount={summary.wrongCount}
        />

        <PersonnelTable
          records={filteredRecords}
          totalRecordsCount={personnelList.length}
          summary={summary}
          ranks={ranks}
          selectedNrp={selectedRecord.nrp}
          searchQuery={searchQuery}
          activeTab={activeTab}
          selectedRank={selectedRank}
          hasAnyOverrides={Object.keys(overrides).length > 0}
          onSearchChange={setSearchQuery}
          onTabChange={setActiveTab}
          onRankChange={setSelectedRank}
          onSelectRecord={(record) => setSelectedNrp(record.nrp)}
          onUpdatePassword={handleUpdatePassword}
          onUpdateStatus={handleUpdateStatus}
          onResetPassword={handleResetPassword}
          onResetAllOverrides={handleResetAllOverrides}
          onExportCsv={handleExportCsv}
          onOpenSourceImage={() => setSourceDialogOpen(true)}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            Portal Akses SIPK Polri · Perubahan password tersimpan lokal di browser ini.
          </p>
          <a
            href={SIPK_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-700 hover:underline underline-offset-2"
          >
            https://sipk.polri.go.id/login
          </a>
        </div>
      </footer>

      <SourceImageDialog
        open={sourceDialogOpen}
        onClose={() => setSourceDialogOpen(false)}
      />

      <PythonBotDialog
        open={pythonBotDialogOpen}
        onClose={() => setPythonBotDialogOpen(false)}
        records={personnelList}
        selectedRecord={selectedRecord}
      />
    </div>
  );
}
