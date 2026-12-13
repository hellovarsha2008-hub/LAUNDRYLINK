# LaundryLink — Smart Hostel & Campus Laundry Management

A light-green themed web platform built with **HTML5, CSS3, JavaScript, and Python 3 (SQLite + REST API)** for **Rajalakshmi Institute of Technology (RIT) — Department of CSE**.

## Features
- **Live Block & Machine Registry:** Filter washers and dryers across Block A, Block B, and Block C.
- **Conflict-Free 45-Minute Slot Booking:** Atomic slot locking with automatic QR Bag Token & 4-digit OTP generation.
- **4-Stage Live Cycle Tracker:** Track washes through `Queued -> Washing -> Rinsing -> Spinning -> Ready` with live ETAs.
- **Smart Auto-Waitlist:** Automatically promotes the next queued student when a machine is released.
- **Operator & Warden Console:** Advance cycle stages, verify student 4-digit OTPs at pickup, and flag/clear machine faults.
- **CS23IC1 Design Thinking & Evaluation Alignment:** Dedicated tab mapping CO1, CO2, and CO3 (Problem Exploration, Empathy Map & POV, Ideation & MVP, User Testing, Sustainability & Ethics, and 7-Member RIT Team Roster).

## Quick Start (Python Backend + SQLite)
```bash
python app.py
```
Then open `http://127.0.0.1:8000` in your browser.

*(Note: If you open `index.html` directly without running `app.py`, the app automatically switches to Offline Demo Mode using `localStorage`.)*
"# LAUNDRYLINK" 
