import { SIPK_PORTAL_URL, type PersonnelRecord } from '../data/personnel';

export type PythonBotMode = 'selected' | 'interactive';

function pyEscape(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '');
}

export function generatePythonBotScript(
  records: readonly PersonnelRecord[],
  options: {
    mode: PythonBotMode;
    selectedRecord: PersonnelRecord;
  }
): string {
  const { mode, selectedRecord } = options;

  const dataEntries = records
    .map(
      (r) =>
        `    {"no": ${r.no}, "nrp": "${pyEscape(r.nrp)}", "password": "${pyEscape(r.password)}", "nama": "${pyEscape(r.nama)}", "pangkat": "${pyEscape(r.pangkat)}"},`
    )
    .join('\n');

  const autoTargetNrp = mode === 'selected' ? `"${pyEscape(selectedRecord.nrp)}"` : 'None';

  return `#!/usr/bin/env python3
"""
Bot Auto-Login & Download Nilai Akhir SIPK Polri (${SIPK_PORTAL_URL})
Alur otomatis:
1. Login di sipk.polri.go.id/login menggunakan NRP & Password
2. Pilih menu "Kinerja Saya"
3. Masuk ke halaman Penilaian Kinerja dan klik tombol "Download" pada bagian "Nilai Akhir"

Instalasi awal:
    pip install playwright
    playwright install chromium
Jalankan:
    python sipk_bot.py
"""

import json
from pathlib import Path
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError

LOGIN_URL = "${SIPK_PORTAL_URL}"
PASSWORD_STORE_FILE = Path(__file__).with_name("sipk_passwords.json")
DOWNLOAD_DIR = Path(__file__).with_name("downloads")
AUTO_TARGET_NRP = ${autoTargetNrp}

PERSONEL_DATA = [
${dataEntries}
]


def load_saved_passwords() -> dict[str, str]:
    if not PASSWORD_STORE_FILE.exists():
        return {}
    try:
        data = json.loads(PASSWORD_STORE_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def save_password_override(nrp: str, new_password: str) -> None:
    overrides = load_saved_passwords()
    overrides[nrp] = new_password
    PASSWORD_STORE_FILE.write_text(
        json.dumps(overrides, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )


def get_effective_password(person: dict, overrides: dict[str, str]) -> str:
    return overrides.get(person["nrp"], person["password"])


def choose_person(overrides: dict[str, str]) -> dict:
    if AUTO_TARGET_NRP:
        for p in PERSONEL_DATA:
            if p["nrp"] == AUTO_TARGET_NRP:
                return p

    print("\\n=== DAFTAR PERSONEL SIPK POLRI ===")
    for p in PERSONEL_DATA:
        pwd = get_effective_password(p, overrides)
        print(f"{p['no']:>2}. {p['nrp']:<18} | {p['pangkat']:<8} | {p['nama']} (pwd: {pwd})")

    while True:
        keyword = input("\\nMasukkan Nomor Urut, NRP, atau Nama: ").strip().lower()
        if not keyword:
            continue

        matches = [
            p
            for p in PERSONEL_DATA
            if str(p["no"]) == keyword
            or p["nrp"].lower() == keyword
            or keyword in p["nama"].lower()
        ]
        if len(matches) == 1:
            return matches[0]
        if len(matches) > 1:
            print(f"Ditemukan {len(matches)} hasil:")
            for m in matches:
                print(f"  [{m['no']}] {m['nrp']} - {m['nama']}")
            continue
        print("Personel tidak ditemukan, silakan coba lagi.")


def submit_login(page, nrp: str, password: str) -> None:
    username_input = page.locator(
        'input[placeholder*="Username" i], input[name*="user" i], input[name*="nrp" i], input[type="text"]'
    ).first
    password_input = page.locator(
        'input[placeholder*="Password" i], input[type="password"]'
    ).first
    login_button = page.locator(
        'button:has-text("Login"), button[type="submit"], input[type="submit"]'
    ).first

    username_input.wait_for(state="visible", timeout=20000)
    username_input.fill(nrp)
    password_input.fill(password)
    login_button.click()


def open_kinerja_saya(page) -> None:
    print("[2/4] Menunggu halaman utama dan memilih menu 'Kinerja Saya'...")
    page.get_by_text("Kinerja Saya", exact=False).first.wait_for(
        state="visible", timeout=30000
    )
    clickable = page.locator(
        'a:has-text("Kinerja Saya"), button:has-text("Kinerja Saya"), [role="button"]:has-text("Kinerja Saya")'
    )
    target = (
        clickable.first
        if clickable.count() > 0
        else page.get_by_text("Kinerja Saya", exact=False).first
    )
    target.scroll_into_view_if_needed()
    target.click()


def download_nilai_akhir(page, nrp: str) -> None:
    print("[3/4] Menunggu halaman Penilaian Kinerja & bagian 'Nilai Akhir'...")
    page.get_by_text("Nilai Akhir", exact=False).first.wait_for(
        state="visible", timeout=30000
    )

    nilai_akhir_download = page.locator(
        'xpath=(//*[contains(normalize-space(.), "Nilai Akhir") and not(.//*[contains(normalize-space(.), "Nilai Akhir")])])[1]/following::*[self::button or self::a or @role="button"][contains(normalize-space(.), "Download")][1]'
    )
    if nilai_akhir_download.count() == 0:
        nilai_akhir_download = page.locator(
            'button:has-text("Download"), a:has-text("Download"), [role="button"]:has-text("Download")'
        )

    download_btn = nilai_akhir_download.first
    download_btn.wait_for(state="visible", timeout=20000)
    download_btn.scroll_into_view_if_needed()

    print("[4/4] Mengklik tombol 'Download' pada Nilai Akhir...")
    try:
        with page.expect_download(timeout=15000) as download_info:
            download_btn.click()
        download = download_info.value
        DOWNLOAD_DIR.mkdir(parents=True, exist_ok=True)
        suggested = download.suggested_filename or f"{nrp}_nilai_akhir.pdf"
        target_path = DOWNLOAD_DIR / f"{nrp}_{suggested}"
        download.save_as(target_path)
        print(f"Berhasil! File Nilai Akhir disimpan ke: {target_path}")
    except PlaywrightTimeoutError:
        print("Tombol Download Nilai Akhir sudah diklik (cek tab baru atau folder unduhan browser).")


def main() -> None:
    overrides = load_saved_passwords()
    person = choose_person(overrides)
    nrp = person["nrp"]
    password = get_effective_password(person, overrides)

    print(f"\\n[1/4] Membuka {LOGIN_URL} untuk {person['nama']} (NRP: {nrp})...")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        context = browser.new_context(accept_downloads=True)
        page = context.new_page()

        try:
            page.goto(LOGIN_URL, wait_until="domcontentloaded", timeout=30000)
            submit_login(page, nrp, password)
            page.wait_for_timeout(2500)

            while "/login" in page.url.lower():
                print("\\nHalaman masih berada di /login (kemungkinan password salah atau butuh input tambahan).")
                new_pwd = input(
                    "Masukkan password baru untuk dicoba ulang (atau tekan ENTER jika sudah login manual di browser): "
                ).strip()
                if not new_pwd:
                    break
                password = new_pwd
                save_password_override(nrp, password)
                print(f"Password baru untuk {nrp} disimpan ke {PASSWORD_STORE_FILE.name}. Mencoba login ulang...")
                submit_login(page, nrp, password)
                page.wait_for_timeout(2500)

            open_kinerja_saya(page)
            download_nilai_akhir(page, nrp)
            print("\\nSelesai. Browser tetap dibuka agar Anda dapat memeriksa hasilnya.")
        except PlaywrightTimeoutError:
            print("\\nTimeout saat memuat halaman atau tombol SIPK. Periksa koneksi atau lanjutkan langsung di browser.")

        input("Tekan ENTER di terminal ini untuk menutup browser...")
        browser.close()


if __name__ == "__main__":
    main()
`;
}
