"""LaundryLink: Smart Hostel & Campus Laundry Management Backend.

Zero-dependency Python 3 server (http.server + sqlite3 + json) providing
static file hosting and REST APIs for 4 separate hostels (3 Girls + 1 Boys),
machine slot booking, scheduled appointments, 4-stage cycle tracking,
smart auto-waitlist, QR/4-digit OTP verification, and operator fault management.
"""

from __future__ import annotations

import json
import os
import random
import sqlite3
import time
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "laundrylink.db"
HOST = "127.0.0.1"
PORT = int(os.environ.get("PORT", "8000"))

WASH_STAGES = ["Queued", "Washing", "Rinsing", "Spinning", "Ready", "Completed"]
HOSTELS = [
    "Hostel 1 (Girls)",
    "Hostel 2 (Girls)",
    "Hostel 3 (Girls)",
    "Hostel 4 (Boys)",
]


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create tables and seed 4 hostels (3 Girls, 1 Boys) + appointments if empty or outdated."""
    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS machines (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                block TEXT NOT NULL,
                floor TEXT NOT NULL,
                machine_type TEXT NOT NULL,
                capacity_kg INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'Available',
                fault_note TEXT DEFAULT '',
                total_cycles INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS bookings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                bag_token TEXT NOT NULL UNIQUE,
                otp_code TEXT NOT NULL,
                student_name TEXT NOT NULL,
                register_number TEXT NOT NULL,
                block TEXT NOT NULL,
                machine_id TEXT NOT NULL,
                slot_time TEXT NOT NULL,
                wash_mode TEXT NOT NULL,
                care_tag TEXT NOT NULL DEFAULT 'Standard',
                garment_count INTEGER NOT NULL,
                stage TEXT NOT NULL DEFAULT 'Queued',
                eta_minutes INTEGER NOT NULL DEFAULT 45,
                created_at INTEGER NOT NULL,
                FOREIGN KEY (machine_id) REFERENCES machines(id)
            );

            CREATE TABLE IF NOT EXISTS waitlist (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_name TEXT NOT NULL,
                register_number TEXT NOT NULL,
                block TEXT NOT NULL,
                machine_type TEXT NOT NULL,
                preferred_slot TEXT NOT NULL,
                created_at INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS appointments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                appointment_code TEXT NOT NULL UNIQUE,
                student_name TEXT NOT NULL,
                register_number TEXT NOT NULL,
                block TEXT NOT NULL,
                service_type TEXT NOT NULL,
                appointment_date TEXT NOT NULL,
                appointment_time TEXT NOT NULL,
                machine_pref TEXT NOT NULL,
                notes TEXT DEFAULT '',
                status TEXT NOT NULL DEFAULT 'Scheduled',
                created_at INTEGER NOT NULL
            );
            """
        )

        # Ensure care_tag column exists if upgrading from older DB
        cols = [r["name"] for r in conn.execute("PRAGMA table_info(bookings)")]
        if "care_tag" not in cols:
            conn.execute("ALTER TABLE bookings ADD COLUMN care_tag TEXT NOT NULL DEFAULT 'Standard'")

        # Re-seed if machines table is empty or still using legacy block names
        existing_blocks = {r[0] for r in conn.execute("SELECT DISTINCT block FROM machines")}
        if not existing_blocks or not existing_blocks.issubset(set(HOSTELS)):
            conn.executescript(
                """
                DELETE FROM bookings;
                DELETE FROM waitlist;
                DELETE FROM machines;
                DELETE FROM appointments;
                """
            )
            machines = [
                # Hostel 1 (Girls)
                ("G1-W1", "Washer G1-1", "Hostel 1 (Girls)", "Ground Floor", "Washer", 8, "In Use", "", 154),
                ("G1-W2", "Washer G1-2", "Hostel 1 (Girls)", "1st Floor", "Washer", 8, "Available", "", 132),
                ("G1-D1", "Dryer G1-1", "Hostel 1 (Girls)", "Ground Floor", "Dryer", 10, "Available", "", 98),
                # Hostel 2 (Girls)
                ("G2-W1", "Washer G2-1", "Hostel 2 (Girls)", "Ground Floor", "Washer", 8, "Available", "", 141),
                ("G2-W2", "Washer G2-2", "Hostel 2 (Girls)", "1st Floor", "Washer", 8, "In Use", "", 119),
                ("G2-D1", "Dryer G2-1", "Hostel 2 (Girls)", "1st Floor", "Dryer", 10, "Fault", "Lint sensor check", 84),
                # Hostel 3 (Girls)
                ("G3-W1", "Washer G3-1", "Hostel 3 (Girls)", "Ground Floor", "Washer", 9, "Available", "", 110),
                ("G3-W2", "Washer G3-2", "Hostel 3 (Girls)", "2nd Floor", "Washer", 9, "Available", "", 105),
                ("G3-D1", "Dryer G3-1", "Hostel 3 (Girls)", "Ground Floor", "Dryer", 10, "In Use", "", 77),
                # Hostel 4 (Boys)
                ("B4-W1", "Washer B4-1", "Hostel 4 (Boys)", "Ground Floor", "Washer", 9, "In Use", "", 168),
                ("B4-W2", "Washer B4-2", "Hostel 4 (Boys)", "1st Floor", "Washer", 9, "Available", "", 146),
                ("B4-D1", "Dryer B4-1", "Hostel 4 (Boys)", "Ground Floor", "Dryer", 10, "Available", "", 112),
            ]
            conn.executemany(
                """
                INSERT INTO machines (id, name, block, floor, machine_type, capacity_kg, status, fault_note, total_cycles)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                machines,
            )

            now = int(time.time())
            bookings = [
                ("LL-20494-G1", "4821", "Varsha S S", "2117250020494", "Hostel 1 (Girls)", "G1-W1", "08:00 - 08:45", "Cotton Eco", "Allergy-Free Rinse", 12, "Washing", 26, now - 1100),
                ("LL-20526-G2", "6102", "Yohitha R S", "2117250020526", "Hostel 2 (Girls)", "G2-W2", "08:00 - 08:45", "Delicates", "Cold Water Only", 9, "Rinsing", 14, now - 1500),
                ("LL-20486-G3", "3319", "Thulasi M", "2117250020486", "Hostel 3 (Girls)", "G3-D1", "08:45 - 09:30", "Spin & Dry", "Low Heat", 10, "Ready", 0, now - 2500),
                ("LL-20476-B4", "7390", "Tharanish V", "2117250020476", "Hostel 4 (Boys)", "B4-W1", "08:00 - 08:45", "Quick 30", "Standard", 8, "Washing", 22, now - 800),
            ]
            conn.executemany(
                """
                INSERT INTO bookings (bag_token, otp_code, student_name, register_number, block, machine_id, slot_time, wash_mode, care_tag, garment_count, stage, eta_minutes, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                bookings,
            )

            waitlist = [
                ("Varshinipriya K", "2117250020496", "Hostel 1 (Girls)", "Washer", "08:45 - 09:30", now - 400),
                ("Yogash Elumalai", "2117250020525", "Hostel 4 (Boys)", "Washer", "09:30 - 10:15", now - 250),
            ]
            conn.executemany(
                """
                INSERT INTO waitlist (student_name, register_number, block, machine_type, preferred_slot, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                waitlist,
            )

            appointments = [
                ("APT-4091", "Vankiraju Bhavana", "2117250020491", "Hostel 2 (Girls)", "Scheduled Wash & Dry", "2026-12-14", "17:00", "Washer G2-1 (G2-W1)", "Blanket + bedsheet load", "Scheduled", now - 600),
                ("APT-4092", "Yogash Elumalai", "2117250020525", "Hostel 4 (Boys)", "Express Drop-Off & Fold", "2026-12-14", "18:30", "Washer B4-2 (B4-W2)", "Sports jerseys, cold wash", "Confirmed", now - 300),
            ]
            conn.executemany(
                """
                INSERT INTO appointments (appointment_code, student_name, register_number, block, service_type, appointment_date, appointment_time, machine_pref, notes, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                appointments,
            )


class LaundryLinkHandler(SimpleHTTPRequestHandler):
    """Serves static files from BASE_DIR and JSON REST APIs under /api/."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def log_message(self, format: str, *args) -> None:
        return

    def _send_json(self, payload: dict | list, status: int = HTTPStatus.OK) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json({"status": "ok", "service": "LaundryLink", "hostels": HOSTELS})
            return

        if parsed.path == "/api/state":
            with get_db() as conn:
                machines = [dict(r) for r in conn.execute("SELECT * FROM machines ORDER BY block, id")]
                bookings = [dict(r) for r in conn.execute("SELECT * FROM bookings ORDER BY created_at DESC")]
                waitlist = [dict(r) for r in conn.execute("SELECT * FROM waitlist ORDER BY created_at ASC")]
                appointments = [dict(r) for r in conn.execute("SELECT * FROM appointments ORDER BY appointment_date ASC, appointment_time ASC")]
            self._send_json({
                "machines": machines,
                "bookings": bookings,
                "waitlist": waitlist,
                "appointments": appointments,
            })
            return

        if parsed.path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        try:
            data = self._read_json()
        except json.JSONDecodeError:
            self._send_json({"error": "Invalid JSON payload"}, HTTPStatus.BAD_REQUEST)
            return

        if parsed.path == "/api/bookings":
            self._handle_create_booking(data)
            return
        if parsed.path == "/api/bookings/advance":
            self._handle_advance_booking(data)
            return
        if parsed.path == "/api/bookings/verify-otp":
            self._handle_verify_otp(data)
            return
        if parsed.path == "/api/waitlist":
            self._handle_join_waitlist(data)
            return
        if parsed.path == "/api/machines/fault":
            self._handle_toggle_fault(data)
            return
        if parsed.path == "/api/appointments":
            self._handle_create_appointment(data)
            return
        if parsed.path == "/api/appointments/status":
            self._handle_update_appointment_status(data)
            return

        self._send_json({"error": "Endpoint not found"}, HTTPStatus.NOT_FOUND)

    def _handle_create_booking(self, data: dict) -> None:
        required = ["student_name", "register_number", "machine_id", "slot_time", "wash_mode", "garment_count"]
        missing = [k for k in required if not data.get(k)]
        if missing:
            self._send_json({"error": f"Missing fields: {', '.join(missing)}"}, HTTPStatus.BAD_REQUEST)
            return

        with get_db() as conn:
            machine = conn.execute("SELECT * FROM machines WHERE id = ?", (data["machine_id"],)).fetchone()
            if not machine:
                self._send_json({"error": "Machine not found"}, HTTPStatus.NOT_FOUND)
                return
            if machine["status"] == "Fault":
                self._send_json({"error": "Machine is under maintenance"}, HTTPStatus.CONFLICT)
                return

            conflict = conn.execute(
                """
                SELECT id FROM bookings
                WHERE machine_id = ? AND slot_time = ? AND stage != 'Completed'
                """,
                (data["machine_id"], data["slot_time"]),
            ).fetchone()
            if conflict:
                self._send_json({"error": "Slot already booked for this machine"}, HTTPStatus.CONFLICT)
                return

            reg_tail = str(data["register_number"])[-5:]
            bag_token = f"LL-{reg_tail}-{random.randint(10, 99)}"
            otp_code = f"{random.randint(1000, 9999)}"
            now = int(time.time())
            care_tag = (data.get("care_tag") or "Standard").strip()

            cur = conn.execute(
                """
                INSERT INTO bookings (bag_token, otp_code, student_name, register_number, block, machine_id, slot_time, wash_mode, care_tag, garment_count, stage, eta_minutes, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Queued', 45, ?)
                """,
                (
                    bag_token,
                    otp_code,
                    data["student_name"].strip(),
                    str(data["register_number"]).strip(),
                    machine["block"],
                    machine["id"],
                    data["slot_time"],
                    data["wash_mode"],
                    care_tag,
                    int(data["garment_count"]),
                    now,
                ),
            )
            conn.execute(
                "UPDATE machines SET status = 'In Use', total_cycles = total_cycles + 1 WHERE id = ?",
                (machine["id"],),
            )
            booking = dict(conn.execute("SELECT * FROM bookings WHERE id = ?", (cur.lastrowid,)).fetchone())
        self._send_json({"booking": booking}, HTTPStatus.CREATED)

    def _handle_advance_booking(self, data: dict) -> None:
        booking_id = data.get("booking_id")
        if not booking_id:
            self._send_json({"error": "booking_id is required"}, HTTPStatus.BAD_REQUEST)
            return

        with get_db() as conn:
            booking = conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,)).fetchone()
            if not booking:
                self._send_json({"error": "Booking not found"}, HTTPStatus.NOT_FOUND)
                return

            current_stage = booking["stage"]
            if current_stage == "Completed":
                self._send_json({"booking": dict(booking)})
                return

            idx = WASH_STAGES.index(current_stage) if current_stage in WASH_STAGES else 0
            next_stage = WASH_STAGES[min(idx + 1, len(WASH_STAGES) - 1)]
            eta_map = {"Queued": 45, "Washing": 28, "Rinsing": 15, "Spinning": 6, "Ready": 0, "Completed": 0}
            new_eta = eta_map.get(next_stage, 0)

            conn.execute(
                "UPDATE bookings SET stage = ?, eta_minutes = ? WHERE id = ?",
                (next_stage, new_eta, booking_id),
            )
            if next_stage == "Completed":
                conn.execute(
                    "UPDATE machines SET status = 'Available' WHERE id = ? AND status != 'Fault'",
                    (booking["machine_id"],),
                )
            updated = dict(conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,)).fetchone())
        self._send_json({"booking": updated})

    def _handle_verify_otp(self, data: dict) -> None:
        booking_id = data.get("booking_id")
        otp = str(data.get("otp", "")).strip()
        if not booking_id or not otp:
            self._send_json({"error": "booking_id and otp are required"}, HTTPStatus.BAD_REQUEST)
            return

        with get_db() as conn:
            booking = conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,)).fetchone()
            if not booking:
                self._send_json({"error": "Booking not found"}, HTTPStatus.NOT_FOUND)
                return
            if booking["otp_code"] != otp:
                self._send_json({"error": "Invalid 4-digit OTP. Handover blocked."}, HTTPStatus.UNAUTHORIZED)
                return

            conn.execute("UPDATE bookings SET stage = 'Completed', eta_minutes = 0 WHERE id = ?", (booking_id,))
            conn.execute(
                "UPDATE machines SET status = 'Available' WHERE id = ? AND status != 'Fault'",
                (booking["machine_id"],),
            )
            promoted = self._promote_waitlist(conn, booking["block"], booking["machine_id"])
            updated = dict(conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,)).fetchone())
        self._send_json({"booking": updated, "promoted_waitlist": promoted})

    def _promote_waitlist(self, conn: sqlite3.Connection, block: str, machine_id: str) -> dict | None:
        machine = conn.execute("SELECT * FROM machines WHERE id = ?", (machine_id,)).fetchone()
        if not machine:
            return None
        row = conn.execute(
            """
            SELECT * FROM waitlist
            WHERE block = ? AND machine_type = ?
            ORDER BY created_at ASC LIMIT 1
            """,
            (block, machine["machine_type"]),
        ).fetchone()
        if not row:
            return None
        conn.execute("DELETE FROM waitlist WHERE id = ?", (row["id"],))
        return dict(row)

    def _handle_join_waitlist(self, data: dict) -> None:
        required = ["student_name", "register_number", "block", "machine_type", "preferred_slot"]
        missing = [k for k in required if not data.get(k)]
        if missing:
            self._send_json({"error": f"Missing fields: {', '.join(missing)}"}, HTTPStatus.BAD_REQUEST)
            return

        with get_db() as conn:
            cur = conn.execute(
                """
                INSERT INTO waitlist (student_name, register_number, block, machine_type, preferred_slot, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    data["student_name"].strip(),
                    str(data["register_number"]).strip(),
                    data["block"],
                    data["machine_type"],
                    data["preferred_slot"],
                    int(time.time()),
                ),
            )
            entry = dict(conn.execute("SELECT * FROM waitlist WHERE id = ?", (cur.lastrowid,)).fetchone())
        self._send_json({"waitlist_entry": entry}, HTTPStatus.CREATED)

    def _handle_toggle_fault(self, data: dict) -> None:
        machine_id = data.get("machine_id")
        fault_note = data.get("fault_note", "").strip()
        if not machine_id:
            self._send_json({"error": "machine_id is required"}, HTTPStatus.BAD_REQUEST)
            return

        with get_db() as conn:
            machine = conn.execute("SELECT * FROM machines WHERE id = ?", (machine_id,)).fetchone()
            if not machine:
                self._send_json({"error": "Machine not found"}, HTTPStatus.NOT_FOUND)
                return

            if machine["status"] == "Fault":
                new_status = "Available"
                new_note = ""
            else:
                new_status = "Fault"
                new_note = fault_note or "Flagged by operator"

            conn.execute(
                "UPDATE machines SET status = ?, fault_note = ? WHERE id = ?",
                (new_status, new_note, machine_id),
            )
            updated = dict(conn.execute("SELECT * FROM machines WHERE id = ?", (machine_id,)).fetchone())
        self._send_json({"machine": updated})

    def _handle_create_appointment(self, data: dict) -> None:
        required = ["student_name", "register_number", "block", "service_type", "appointment_date", "appointment_time"]
        missing = [k for k in required if not data.get(k)]
        if missing:
            self._send_json({"error": f"Missing fields: {', '.join(missing)}"}, HTTPStatus.BAD_REQUEST)
            return

        code = f"APT-{random.randint(1000, 9999)}"
        with get_db() as conn:
            cur = conn.execute(
                """
                INSERT INTO appointments (appointment_code, student_name, register_number, block, service_type, appointment_date, appointment_time, machine_pref, notes, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled', ?)
                """,
                (
                    code,
                    data["student_name"].strip(),
                    str(data["register_number"]).strip(),
                    data["block"],
                    data["service_type"],
                    data["appointment_date"],
                    data["appointment_time"],
                    data.get("machine_pref") or "Any Available",
                    (data.get("notes") or "").strip(),
                    int(time.time()),
                ),
            )
            appt = dict(conn.execute("SELECT * FROM appointments WHERE id = ?", (cur.lastrowid,)).fetchone())
        self._send_json({"appointment": appt}, HTTPStatus.CREATED)

    def _handle_update_appointment_status(self, data: dict) -> None:
        appt_id = data.get("appointment_id")
        status = data.get("status")
        if not appt_id or status not in {"Scheduled", "Confirmed", "Completed", "Cancelled"}:
            self._send_json({"error": "Valid appointment_id and status are required"}, HTTPStatus.BAD_REQUEST)
            return

        with get_db() as conn:
            row = conn.execute("SELECT * FROM appointments WHERE id = ?", (appt_id,)).fetchone()
            if not row:
                self._send_json({"error": "Appointment not found"}, HTTPStatus.NOT_FOUND)
                return
            conn.execute("UPDATE appointments SET status = ? WHERE id = ?", (status, appt_id))
            updated = dict(conn.execute("SELECT * FROM appointments WHERE id = ?", (appt_id,)).fetchone())
        self._send_json({"appointment": updated})


def run() -> None:
    init_db()
    server = ThreadingHTTPServer((HOST, PORT), LaundryLinkHandler)
    print(f"LaundryLink server running at http://{HOST}:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down LaundryLink server.")
        server.server_close()


if __name__ == "__main__":
    run()
