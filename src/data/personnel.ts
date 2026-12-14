export type LoginStatus = 'pending' | 'verified' | 'wrong' | 'updated';

export interface PersonnelRecord {
  no: number;
  nrp: string;
  defaultPassword: string;
  password: string;
  nama: string;
  pangkat: string;
  status: LoginStatus;
  updatedAt?: string;
}

export interface RawPersonnelSeed {
  no: number;
  nrp: string;
  defaultPassword: string;
  nama: string;
  pangkat: string;
}

export const DEFAULT_SIPK_PASSWORD = 'Semarang01';
export const SIPK_PORTAL_URL = 'https://sipk.polri.go.id/login';

export const INITIAL_PERSONNEL_SEED: readonly RawPersonnelSeed[] = [
  { no: 1, nrp: '73020406', defaultPassword: 'Semarang01', nama: 'RISMANTO,S.H.,M.H.', pangkat: 'KOMPOL' },
  { no: 2, nrp: '70100153', defaultPassword: 'Gin70100153', nama: 'GINYONO,S.H.', pangkat: 'AKP' },
  { no: 3, nrp: '71070044', defaultPassword: 'Semarang01', nama: 'KISWORO, S.H.', pangkat: 'IPTU' },
  { no: 4, nrp: '83120118', defaultPassword: 'Semarang01', nama: 'TEGUH SANTOSO,S.H.,M.M.', pangkat: 'IPDA' },
  { no: 5, nrp: '74080418', defaultPassword: 'Semarang01', nama: 'M. ALI MAGHFUR,S.H.', pangkat: 'IPTU' },
  { no: 6, nrp: '72100003', defaultPassword: 'Semarang01', nama: 'SUBIANTO, S.H.', pangkat: 'IPTU' },
  { no: 7, nrp: '72050205', defaultPassword: 'Semarang01', nama: 'Dr. TRI SUTRISNO,S.H.,M.H.', pangkat: 'IPTU' },
  { no: 8, nrp: '78081511', defaultPassword: 'Semarang01', nama: 'AGUS PURNOMO', pangkat: 'AIPTU' },
  { no: 9, nrp: '86121201', defaultPassword: 'Semarang01', nama: 'SARWO EDY', pangkat: 'AIPDA' },
  { no: 10, nrp: '84091593', defaultPassword: 'Semarang01', nama: 'PURBO DWI LAKSONO', pangkat: 'AIPDA' },
  { no: 11, nrp: '75050022', defaultPassword: 'Semarang01', nama: 'AHMAD SOKI', pangkat: 'AIPTU' },
  { no: 12, nrp: '80110655', defaultPassword: 'Semarang01', nama: 'TONO WIYONO', pangkat: 'AIPDA' },
  { no: 13, nrp: '72120148', defaultPassword: 'Semarang01', nama: 'ADI GESIT SATATA', pangkat: 'AIPTU' },
  { no: 14, nrp: '82090194', defaultPassword: 'Semarang01', nama: 'SUTADI DWI SETYONO', pangkat: 'AIPTU' },
  { no: 15, nrp: '85061749', defaultPassword: 'Semarang01', nama: 'DODIK EKO ARIPRABOWO, S.H.', pangkat: 'AIPDA' },
  { no: 16, nrp: '72100456', defaultPassword: 'Semarang01', nama: 'SUPRIYATNO', pangkat: 'AIPDA' },
  { no: 17, nrp: '76040696', defaultPassword: 'Semarang01', nama: 'TAUFIKURRAHMAN', pangkat: 'AIPTU' },
  { no: 18, nrp: '82050373', defaultPassword: 'Semarang01', nama: 'ARIEF MUNDRIANTO,S.H.', pangkat: 'AIPTU' },
  { no: 19, nrp: '85081180', defaultPassword: 'Semarang01', nama: 'ERI SETIAWAN, S.H.', pangkat: 'AIPDA' },
  { no: 20, nrp: '73050517', defaultPassword: 'Semarang01', nama: 'TRIMANTO', pangkat: 'AIPTU' },
  { no: 21, nrp: '84091212', defaultPassword: 'Semarang01', nama: 'CANDRA MARMESA, SH', pangkat: 'AIPDA' },
  { no: 22, nrp: '78041138', defaultPassword: 'Semarang01', nama: 'MUSLIH', pangkat: 'AIPDA' },
  { no: 23, nrp: '84030769', defaultPassword: 'Semarang01', nama: 'A ADI WIDYANTORO, SH.', pangkat: 'AIPTU' },
  { no: 24, nrp: '85090287', defaultPassword: 'Semarang01', nama: 'YUDHA SEPTYAWAN', pangkat: 'AIPDA' },
  { no: 25, nrp: '74020269', defaultPassword: 'Semarang01', nama: 'I YADI YANTO SUPYAN', pangkat: 'AIPTU' },
  { no: 26, nrp: '80040997', defaultPassword: 'Semarang01', nama: 'SUHARTANTO, S.H.', pangkat: 'AIPTU' },
  { no: 27, nrp: '73120096', defaultPassword: 'Semarang01', nama: 'ANDI SETIYANTO', pangkat: 'AIPTU' },
  { no: 28, nrp: '79051605', defaultPassword: 'Semarang01', nama: 'METRIZAL, SH', pangkat: 'AIPTU' },
  { no: 29, nrp: '86051244', defaultPassword: 'Semarang01', nama: 'ACHMAD ARWANI, S,Psi', pangkat: 'AIPDA' },
  { no: 30, nrp: '82120819', defaultPassword: 'Semarang01', nama: 'EDI BAMBANG MUDIONO', pangkat: 'AIPDA' },
  { no: 31, nrp: '80100908', defaultPassword: 'Semarang01', nama: 'ANTON RAHARDJO, S.H.', pangkat: 'AIPTU' },
  { no: 32, nrp: '88040065', defaultPassword: 'Semarang01', nama: 'HERRY PUSPITA WIJAYA, S.H.', pangkat: 'AIPDA' },
  { no: 33, nrp: '86020708', defaultPassword: 'Semarang01', nama: 'ARIS ARDIANSYAH, S.H.', pangkat: 'AIPDA' },
  { no: 34, nrp: '79010899', defaultPassword: 'Semarang01', nama: 'HARDIYANTO', pangkat: 'AIPTU' },
  { no: 35, nrp: '69010254', defaultPassword: 'Semarang01', nama: 'SUKIJAN', pangkat: 'AIPTU' },
  { no: 36, nrp: '84121525', defaultPassword: 'Semarang01', nama: 'AGUNG WITONO', pangkat: 'AIPDA' },
  { no: 37, nrp: '83070106', defaultPassword: 'Semarang01', nama: 'SINGGIH RIYADI', pangkat: 'AIPTU' },
  { no: 38, nrp: '85011391', defaultPassword: 'Semarang01', nama: 'IJMAL AKMAL, S.H.', pangkat: 'AIPDA' },
  { no: 39, nrp: '81070388', defaultPassword: 'Semarang01', nama: 'BAMBANG TYAS CAHYA YULIANTO, S.H', pangkat: 'AIPTU' },
  { no: 40, nrp: '81050986', defaultPassword: 'Semarang01', nama: 'EKO PRIYANTO, S.H.', pangkat: 'AIPTU' },
  { no: 41, nrp: '85020792', defaultPassword: 'Semarang01', nama: 'ACHMAD TAUFIK, SH', pangkat: 'AIPDA' },
  { no: 42, nrp: '95100760', defaultPassword: 'Semarang01', nama: 'MUNIFATUL LUTFIAH', pangkat: 'BRIGADIR' },
  { no: 43, nrp: '84081372', defaultPassword: 'Semarang01', nama: 'ANDI WIBAWA', pangkat: 'AIPDA' },
  { no: 44, nrp: '84120839', defaultPassword: 'Semarang01', nama: 'DEDY SETYO WIDODO', pangkat: 'AIPDA' },
  { no: 45, nrp: '79021084', defaultPassword: 'Semarang01', nama: 'AGUS PRASTYANTO', pangkat: 'AIPTU' },
  { no: 46, nrp: '84051714', defaultPassword: 'Semarang01', nama: 'JATMIKO NUR P, S.H.', pangkat: 'AIPDA' },
  { no: 47, nrp: '80030582', defaultPassword: 'Semarang01', nama: 'SYAIFUL BAHRI, S.H.', pangkat: 'AIPTU' },
  { no: 48, nrp: '87110151', defaultPassword: 'Semarang01', nama: 'HENGKI SETIAJI WIBOWO', pangkat: 'AIPDA' },
  { no: 49, nrp: '87070766', defaultPassword: 'Semarang01', nama: 'WAHYU ARIEF SETIAJI', pangkat: 'BRIPKA' },
  { no: 50, nrp: '83070934', defaultPassword: 'Semarang01', nama: 'BANGUN WASKITO, S.H.', pangkat: 'AIPTU' },
  { no: 51, nrp: '77070917', defaultPassword: 'Semarang01', nama: 'WIWIK HARYANTO', pangkat: 'BRIPKA' },
  { no: 52, nrp: '85041815', defaultPassword: 'Semarang01', nama: 'M. TOFIQ HIDAYAT, S.H.', pangkat: 'AIPDA' },
  { no: 53, nrp: '97040637', defaultPassword: 'Semarang01', nama: 'AFIF YUDHA PRATAMA', pangkat: 'BRIPTU' },
  { no: 54, nrp: '84050075', defaultPassword: 'Semarang01', nama: 'FERY EKO SAPUTRO', pangkat: 'AIPTU' },
  { no: 55, nrp: '83101282', defaultPassword: 'Semarang01', nama: 'WARDOYO', pangkat: 'AIPDA' },
  { no: 56, nrp: '84120677', defaultPassword: 'Semarang01', nama: 'SINAR EKO PANUNTUN', pangkat: 'AIPDA' },
  { no: 57, nrp: '79081059', defaultPassword: 'Semarang01', nama: 'ALI MAHFUD', pangkat: 'AIPTU' },
  { no: 58, nrp: '197906252014122003', defaultPassword: 'Semarang01', nama: 'YUNI KURNIA HAPSARI, S.H.', pangkat: 'PENGATUR' },
];
