#!/bin/bash
set -e

NS3DIR="/home/kumar/MANET/ns-3/ns-allinone-3.41/ns-3.41"
RESULTS_DIR="/mnt/c/Users/divya/OneDrive/Desktop/MANET/manet-backend/simulation/results"
PARSER="/mnt/c/Users/divya/OneDrive/Desktop/MANET/manet-backend/simulation/parse_results.py"

mkdir -p "$RESULTS_DIR"

cd "$NS3DIR"

echo "============================================"
echo " STEP 1: BASELINE SIMULATION (no attacker)"
echo "============================================"

./build/scratch/manet-sim/ns3.41-manet-sim-default \
  --outputFile=baseline-flowmon.xml \
  2>&1 | tail -5

echo "Baseline sim done. Checking XML..."
ls -la baseline-flowmon.xml

echo ""
echo "Parsing baseline results..."
python3 "$PARSER" baseline-flowmon.xml "$RESULTS_DIR/baseline_results.csv"
echo "Baseline CSV written."

echo ""
echo "============================================"
echo " STEP 2: ATTACK SIMULATIONS (nodes 1-6)"
echo "============================================"

for i in {1..6}; do
    echo ""
    echo "--- Attacker Node $i ---"
    
    OUTPUT_XML="attack-node${i}-flowmon.xml"
    OUTPUT_CSV="$RESULTS_DIR/attack_results_node${i}.csv"
    
    ./build/scratch/manet-sim/ns3.41-manet-sim-default \
      --maliciousNode="$i" \
      --outputFile="$OUTPUT_XML" \
      2>&1 | tail -5
    
    echo "Attack sim (node $i) done. XML:"
    ls -la "$OUTPUT_XML"
    
    echo "Parsing attack results (node $i)..."
    python3 "$PARSER" "$OUTPUT_XML" "$OUTPUT_CSV"
    
    echo "Flow 1 (Node0->Node7) result for attacker=$i:"
    grep "^1," "$OUTPUT_CSV" || echo "(Flow 1 not found)"
done

echo ""
echo "============================================"
echo " STEP 3: SUMMARY"
echo "============================================"
echo "Baseline Flow 1 (Node0->Node7):"
grep "^1," "$RESULTS_DIR/baseline_results.csv"

echo ""
echo "Attacker comparison (Flow 1: Node0->Node7):"
for i in {1..6}; do
    f="$RESULTS_DIR/attack_results_node${i}.csv"
    if [ -f "$f" ]; then
        printf "  Node %d attacker: " "$i"
        grep "^1," "$f" || echo "(no data)"
    fi
done

echo ""
echo "All result files in $RESULTS_DIR:"
ls -la "$RESULTS_DIR"

echo ""
echo "Done."
