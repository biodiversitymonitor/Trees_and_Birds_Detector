# launcher.py
import multiprocessing
import subprocess
import sys
import os
import certifi

if __name__ == "__main__":
    # Fix SSL certificates on Windows (DeepForest / HF)
    os.environ["SSL_CERT_FILE"] = certifi.where()

    # Windows + CUDA safety
    multiprocessing.set_start_method("spawn", force=True)

    # Start Uvicorn (production-safe)
    subprocess.call([
        sys.executable,
        "-m", "uvicorn",
        "app:app",
        "--host", "127.0.0.1",
        "--port", "8000",
        "--workers", "1"
    ])
