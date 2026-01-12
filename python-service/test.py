# launcher.py
import multiprocessing
import subprocess
import sys

# MUST set spawn BEFORE importing torch or running uvicorn
multiprocessing.set_start_method('spawn', force=True)

# Now run uvicorn
subprocess.call([sys.executable, "-m", "uvicorn", "app:app", "--host", "127.0.0.1", "--port", "8000", "--reload"])