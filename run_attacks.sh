#!/bin/bash
for i in {1..6}; do
    echo "Testing Node $i"
    cd /home/kumar/MANET/ns-3/ns-allinone-3.41/ns-3.41
    python3 ns3 run "scratch/manet-sim/manet-sim --maliciousNode=$i" > /dev/null 2>&1
    python3 /mnt/c/Users/divya/OneDrive/Desktop/MANET/manet-backend/simulation/parse_results.py manet-flowmon-results.xml /mnt/c/Users/divya/OneDrive/Desktop/MANET/manet-backend/simulation/results/attack_results_$i.csv | grep "Flow 1:"
done
