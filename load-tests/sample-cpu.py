#!/usr/bin/env python3
"""Sample instantaneous CPU% + RSS of a PID over an interval.

Reads /proc/<pid>/stat utime+stime twice, `interval` seconds apart, and
prints the CPU% (100 = one full core) and VmRSS. Used to tell whether the
staging server (single-threaded Node) is CPU-saturated during a load stage.
Usage: python3 sample-cpu.py <pid> <interval_seconds> [label]
"""
import sys
import time


def ticks(pid):
    with open(f"/proc/{pid}/stat") as f:
        parts = f.read().split()
    # fields 14 (utime) and 15 (stime), 0-indexed 13 and 14
    return int(parts[13]) + int(parts[14])


def rss_kb(pid):
    with open(f"/proc/{pid}/status") as f:
        for line in f:
            if line.startswith("VmRSS:"):
                return int(line.split()[1])
    return -1


def main():
    pid = sys.argv[1]
    interval = float(sys.argv[2])
    label = sys.argv[3] if len(sys.argv) > 3 else pid
    try:
        t0 = ticks(pid)
    except FileNotFoundError:
        print(f"{label}: pid {pid} not running")
        return
    start = time.monotonic()
    time.sleep(interval)
    try:
        t1 = ticks(pid)
        rss = rss_kb(pid)
    except FileNotFoundError:
        print(f"{label}: pid {pid} exited during sampling")
        return
    dt = time.monotonic() - start
    cpu_pct = (t1 - t0) / 100.0 / dt * 100  # USER_HZ=100
    print(f"{label}: cpu={cpu_pct:.0f}% (100=one full core) rss={rss / 1024:.0f}MB over {dt:.1f}s")


if __name__ == "__main__":
    main()
