#!/usr/bin/env python3
"""
Bot Auto-Login & Download Nilai Akhir SIPK Polri (https://sipk.polri.go.id/login)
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

LOGIN_URL = "https://sipk.polri.go.id/login"
PASSWORD_STORE_FILE = Path(__file__).with_name("sipk_passwords.json")
DOWNLOAD_DIR = Path(__file__).with_name("downloads")
AUTO_TARGET_NRP = None

PERSONEL_DATA = [
    {"no": 1, "nrp": "73020406", "password": "Semarang01", "nama": "RISMANTO,S.H.,M.H.", "pangkat": "KOMPOL"},
    {"no": 2, "nrp": "70100153", "password": "Gin70100153", "nama": "GINYONO,S.H.", "pangkat": "AKP"},
    {"no": 3, "nrp": "71070044", "password": "Semarang01", "nama": "KISWORO, S.H.", "pangkat": "IPTU"},
    {"no": 4, "nrp": "83120118", "password": "Semarang01", "nama": "TEGUH SANTOSO,S.H.,M.M.", "pangkat": "IPDA"},
    {"no": 5, "nrp": "74080418", "password": "Semarang01", "nama": "M. ALI MAGHFUR,S.H.", "pangkat": "IPTU"},
    {"no": 6, "nrp": "72100003", "password": "Semarang01", "nama": "SUBIANTO, S.H.", "pangkat": "IPTU"},
    {"no": 7, "nrp": "72050205", "password": "Semarang01", "nama": "Dr. TRI SUTRISNO,S.H.,M.H.", "pangkat": "IPTU"},
    {"no": 8, "nrp": "78081511", "password": "Semarang01", "nama": "AGUS PURNOMO", "pangkat": "AIPTU"},
    {"no": 9, "nrp": "86121201", "password": "Semarang01", "nama": "SARWO EDY", "pangkat": "AIPDA"},
    {"no": 10, "nrp": "84091593", "password": "Semarang01", "nama": "PURBO DWI LAKSONO", "pangkat": "AIPDA"},
    {"no": 11, "nrp": "75050022", "password": "Semarang01", "nama": "AHMAD SOKI", "pangkat": "AIPTU"},
    {"no": 12, "nrp": "80110655", "password": "Semarang01", "nama": "TONO WIYONO", "pangkat": "AIPDA"},
    {"no": 13, "nrp": "72120148", "password": "Semarang01", "nama": "ADI GESIT SATATA", "pangkat": "AIPTU"},
    {"no": 14, "nrp": "82090194", "password": "Semarang01", "nama": "SUTADI DWI SETYONO", "pangkat": "AIPTU"},
    {"no": 15, "nrp": "85061749", "password": "Semarang01", "nama": "DODIK EKO ARIPRABOWO, S.H.", "pangkat": "AIPDA"},
    {"no": 16, "nrp": "72100456", "password": "Semarang01", "nama": "SUPRIYATNO", "pangkat": "AIPDA"},
    {"no": 17, "nrp": "76040696", "password": "Semarang01", "nama": "TAUFIKURRAHMAN", "pangkat": "AIPTU"},
    {"no": 18, "nrp": "82050373", "password": "Semarang01", "nama": "ARIEF MUNDRIANTO,S.H.", "pangkat": "AIPTU"},
    {"no": 19, "nrp": "85081180", "password": "Semarang01", "nama": "ERI SETIAWAN, S.H.", "pangkat": "AIPDA"},
    {"no": 20, "nrp": "73050517", "password": "Semarang01", "nama": "TRIMANTO", "pangkat": "AIPTU"},
    {"no": 21, "nrp": "84091212", "password": "Semarang01", "nama": "CANDRA MARMESA, SH", "pangkat": "AIPDA"},
    {"no": 22, "nrp": "78041138", "password": "Semarang01", "nama": "MUSLIH", "pangkat": "AIPDA"},
    {"no": 23, "nrp": "84030769", "password": "Semarang01", "nama": "A ADI WIDYANTORO, SH.", "pangkat": "AIPTU"},
    {"no": 24, "nrp": "85090287", "password": "Semarang01", "nama": "YUDHA SEPTYAWAN", "pangkat": "AIPDA"},
    {"no": 25, "nrp": "74020269", "password": "Semarang01", "nama": "I YADI YANTO SUPYAN", "pangkat": "AIPTU"},
    {"no": 26, "nrp": "80040997", "password": "Semarang01", "nama": "SUHARTANTO, S.H.", "pangkat": "AIPTU"},
    {"no": 27, "nrp": "73120096", "password": "Semarang01", "nama": "ANDI SETIYANTO", "pangkat": "AIPTU"},
    {"no": 28, "nrp": "79051605", "password": "Semarang01", "nama": "METRIZAL, SH", "pangkat": "AIPTU"},
    {"no": 29, "nrp": "86051244", "password": "Semarang01", "nama": "ACHMAD ARWANI, S,Psi", "pangkat": "AIPDA"},
    {"no": 30, "nrp": "82120819", "password": "Semarang01", "nama": "EDI BAMBANG MUDIONO", "pangkat": "AIPDA"},
    {"no": 31, "nrp": "80100908", "password": "Semarang01", "nama": "ANTON RAHARDJO, S.H.", "pangkat": "AIPTU"},
    {"no": 32, "nrp": "88040065", "password": "Semarang01", "nama": "HERRY PUSPITA WIJAYA, S.H.", "pangkat": "AIPDA"},
    {"no": 33, "nrp": "86020708", "password": "Semarang01", "nama": "ARIS ARDIANSYAH, S.H.", "pangkat": "AIPDA"},
    {"no": 34, "nrp": "79010899", "password": "Semarang01", "nama": "HARDIYANTO", "pangkat": "AIPTU"},
    {"no": 35, "nrp": "69010254", "password": "Semarang01", "nama": "SUKIJAN", "pangkat": "AIPTU"},
    {"no": 36, "nrp": "84121525", "password": "Semarang01", "nama": "AGUNG WITONO", "pangkat": "AIPDA"},
    {"no": 37, "nrp": "83070106", "password": "Semarang01", "nama": "SINGGIH RIYADI", "pangkat": "AIPTU"},
    {"no": 38, "nrp": "85011391", "password": "Semarang01", "nama": "IJMAL AKMAL, S.H.", "pangkat": "AIPDA"},
    {"no": 39, "nrp": "81070388", "password": "Semarang01", "nama": "BAMBANG TYAS CAHYA YULIANTO, S.H", "pangkat": "AIPTU"},
    {"no": 40, "nrp": "81050986", "password": "Semarang01", "nama": "EKO PRIYANTO, S.H.", "pangkat": "AIPTU"},
    {"no": 41, "nrp": "85020792", "password": "Semarang01", "nama": "ACHMAD TAUFIK, SH", "pangkat": "AIPDA"},
    {"no": 42, "nrp": "95100760", "password": "Semarang01", "nama": "MUNIFATUL LUTFIAH", "pangkat": "BRIGADIR"},
    {"no": 43, "nrp": "84081372", "password": "Semarang01", "nama": "ANDI WIBAWA", "pangkat": "AIPDA"},
    {"no": 44, "nrp": "84120839", "password": "Semarang01", "nama": "DEDY SETYO WIDODO", "pangkat": "AIPDA"},
    {"no": 45, "nrp": "79021084", "password": "Semarang01", "nama": "AGUS PRASTYANTO", "pangkat": "AIPTU"},
    {"no": 46, "nrp": "84051714", "password": "Semarang01", "nama": "JATMIKO NUR P, S.H.", "pangkat": "AIPDA"},
    {"no": 47, "nrp": "80030582", "password": "Semarang01", "nama": "SYAIFUL BAHRI, S.H.", "pangkat": "AIPTU"},
    {"no": 48, "nrp": "87110151", "password": "Semarang01", "nama": "HENGKI SETIAJI WIBOWO", "pangkat": "AIPDA"},
    {"no": 49, "nrp": "87070766", "password": "Semarang01", "nama": "WAHYU ARIEF SETIAJI", "pangkat": "BRIPKA"},
    {"no": 50, "nrp": "83070934", "password": "Semarang01", "nama": "BANGUN WASKITO, S.H.", "pangkat": "AIPTU"},
    {"no": 51, "nrp": "77070917", "password": "Semarang01", "nama": "WIWIK HARYANTO", "pangkat": "BRIPKA"},
    {"no": 52, "nrp": "85041815", "password": "Semarang01", "nama": "M. TOFIQ HIDAYAT, S.H.", "pangkat": "AIPDA"},
    {"no": 53, "nrp": "97040637", "password": "Semarang01", "nama": "AFIF YUDHA PRATAMA", "pangkat": "BRIPTU"},
    {"no": 54, "nrp": "84050075", "password": "Semarang01", "nama": "FERY EKO SAPUTRO", "pangkat": "AIPTU"},
    {"no": 55, "nrp": "83101282", "password": "Semarang01", "nama": "WARDOYO", "pangkat": "AIPDA"},
    {"no": 56, "nrp": "84120677", "password": "Semarang01", "nama": "SINAR EKO PANUNTUN", "pangkat": "AIPDA"},
    {"no": 57, "nrp": "79081059", "password": "Semarang01", "nama": "ALI MAHFUD", "pangkat": "AIPTU"},
    {"no": 58, "nrp": "197906252014122003", "password": "Semarang01", "nama": "YUNI KURNIA HAPSARI, S.H.", "pangkat": "PENGATUR"},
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

    print("\n=== DAFTAR PERSONEL SIPK POLRI ===")
    for p in PERSONEL_DATA:
        pwd = get_effective_password(p, overrides)
        print(f"{p['no']:>2}. {p['nrp']:<18} | {p['pangkat']:<8} | {p['nama']} (pwd: {pwd})")

    while True:
        keyword = input("\nMasukkan Nomor Urut, NRP, atau Nama: ").strip().lower()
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

    print(f"\n[1/4] Membuka {LOGIN_URL} untuk {person['nama']} (NRP: {nrp})...")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        context = browser.new_context(accept_downloads=True)
        page = context.new_page()

        try:
            page.goto(LOGIN_URL, wait_until="domcontentloaded", timeout=30000)
            submit_login(page, nrp, password)
            page.wait_for_timeout(2500)

            while "/login" in page.url.lower():
                print("\nHalaman masih berada di /login (kemungkinan password salah atau butuh input tambahan).")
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
            print("\nSelesai. Browser tetap dibuka agar Anda dapat memeriksa hasilnya.")
        except PlaywrightTimeoutError:
            print("\nTimeout saat memuat halaman atau tombol SIPK. Periksa koneksi atau lanjutkan langsung di browser.")

        input("Tekan ENTER di terminal ini untuk menutup browser...")
        browser.close()


if __name__ == "__main__":
    main()
