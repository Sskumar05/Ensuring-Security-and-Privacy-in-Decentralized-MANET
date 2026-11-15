"""
artifact_readiness.py
Bounded artifact readiness validation and synchronization utility for NS-3 output files.

Guarantees:
1. File exists and is accessible.
2. File is non-empty when records are expected.
3. File size is stable across consecutive checks (preventing partial WSL-to-Windows read races).
4. Required CSV headers or JSON structure are valid.
5. Structured error reporting with explicit failure reasons (no silent skips).
"""

import os
import time
import csv
import json
from typing import Tuple, List, Dict, Any, Optional

def wait_for_file_readiness(
    file_path: Optional[str],
    timeout: float = 5.0,
    poll_interval: float = 0.2,
    min_size: int = 1,
    required_columns: Optional[List[str]] = None
) -> Tuple[bool, str]:
    """
    Waits until the target file exists, is readable, meets min_size, has stable size,
    and contains required CSV headers (if required_columns is provided).
    Returns (is_ready, details_string).
    """
    if not file_path:
        return False, "File path is None or empty"

    start_time = time.time()
    last_size = -1

    while (time.time() - start_time) < timeout:
        if os.path.exists(file_path):
            try:
                current_size = os.path.getsize(file_path)
            except OSError as e:
                time.sleep(poll_interval)
                continue

            if current_size >= min_size:
                # Check for size stability across consecutive reads
                if last_size == current_size:
                    # Size is stable, now check readability and headers if required
                    try:
                        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
                            if required_columns:
                                reader = csv.reader(f)
                                header = next(reader, None)
                                if not header:
                                    time.sleep(poll_interval)
                                    continue
                                header_cleaned = [h.strip() for h in header]
                                missing = [c for c in required_columns if c not in header_cleaned]
                                if missing:
                                    return False, f"CSV header missing required columns: {missing}. Present: {header_cleaned}"
                        return True, f"File ready (size={current_size} bytes, stable across checks)"
                    except Exception as read_err:
                        # File might still be locked by another process
                        time.sleep(poll_interval)
                        continue
                else:
                    last_size = current_size
            else:
                last_size = current_size

        time.sleep(poll_interval)

    # If loop ended, check final state for clear reporting
    if not os.path.exists(file_path):
        return False, f"File does not exist after {timeout:.1f}s timeout: {file_path}"
    
    final_sz = os.path.getsize(file_path) if os.path.exists(file_path) else 0
    if final_sz < min_size:
        return False, f"File remains below min_size ({final_sz} < {min_size}) after {timeout:.1f}s timeout: {file_path}"

    return False, f"File size was unstable or locked after {timeout:.1f}s timeout: {file_path}"

def read_ready_csv(
    file_path: Optional[str],
    required_columns: Optional[List[str]] = None,
    timeout: float = 5.0,
    min_rows: int = 1
) -> Tuple[bool, List[Dict[str, Any]], str]:
    """
    Validates readiness and parses all rows from a CSV file.
    Returns (success, rows_list, details_string).
    """
    ready, msg = wait_for_file_readiness(
        file_path,
        timeout=timeout,
        min_size=10,
        required_columns=required_columns
    )
    if not ready:
        return False, [], msg

    try:
        rows = []
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            reader = csv.DictReader(f)
            for r in reader:
                rows.append(dict(r))
        
        if len(rows) < min_rows:
            return False, rows, f"Parsed row count ({len(rows)}) below expected minimum ({min_rows})"
            
        return True, rows, f"Successfully parsed {len(rows)} records from {os.path.basename(file_path)}"
    except Exception as e:
        return False, [], f"Exception parsing CSV {file_path}: {e}"

def read_ready_json(
    file_path: Optional[str],
    timeout: float = 5.0
) -> Tuple[bool, Any, str]:
    """
    Validates readiness and parses JSON data.
    Returns (success, data, details_string).
    """
    ready, msg = wait_for_file_readiness(
        file_path,
        timeout=timeout,
        min_size=2
    )
    if not ready:
        return False, None, msg

    try:
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            data = json.load(f)
        return True, data, f"Successfully parsed JSON from {os.path.basename(file_path)}"
    except Exception as e:
        return False, None, f"Exception parsing JSON {file_path}: {e}"

