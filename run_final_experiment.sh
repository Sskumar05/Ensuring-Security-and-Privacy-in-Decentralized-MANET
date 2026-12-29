#!/bin/bash
# Final experiment with multi-hop forced topology

NS3DIR="/home/kumar/MANET/ns-3/ns-allinone-3.41/ns-3.41"
BINARY="$NS3DIR/build/scratch/manet-sim/ns3.41-manet-sim-default"
RESULTS_DIR="/mnt/c/Users/divya/OneDrive/Desktop/MANET/manet-backend/simulation/results"
PARSER="/mnt/c/Users/divya/OneDrive/Desktop/MANET/manet-backend/simulation/parse_results.py"

mkdir -p "$RESULTS_DIR"
cd "$NS3DIR"

echo "============================================"
echo " BASELINE SIMULATION (no attacker)"
echo "============================================"
$BINARY --RngSeed=1 --maliciousNode=255 --outputFile=baseline-flowmon.xml 2>/dev/null
python3 "$PARSER" baseline-flowmon.xml "$RESULTS_DIR/baseline_results.csv"
echo ""
BASELINE_LINE=$(grep "^1," "$RESULTS_DIR/baseline_results.csv" | head -1)
echo "=== Baseline Flow 1 (Node0->Node7): ==="
echo "$BASELINE_LINE"
BASELINE_PDR=$(echo "$BASELINE_LINE" | cut -d',' -f7)
echo "Baseline PDR = $BASELINE_PDR%"

echo ""
echo "============================================"
echo " ATTACKER SIMULATIONS (each node 1-6)"
echo "============================================"

for attacker in 1 2 3 4 5 6; do
    OUTPUT_XML="attack-node${attacker}-flowmon.xml"
    OUTPUT_CSV="$RESULTS_DIR/attack_results_node${attacker}.csv"
    $BINARY --RngSeed=1 --maliciousNode=$attacker --outputFile="$OUTPUT_XML" 2>/dev/null
    python3 "$PARSER" "$OUTPUT_XML" "$OUTPUT_CSV" > /dev/null 2>&1
    FLOW1_LINE=$(grep "^1," "$OUTPUT_CSV" 2>/dev/null | head -1)
    ATK_PDR=$(echo "$FLOW1_LINE" | cut -d',' -f7)
    if python3 -c "exit(0 if '$BASELINE_PDR' != '' and '$ATK_PDR' != '' else 1)" 2>/dev/null; then
        DROP=$(python3 -c "print(f'{float(\"$BASELINE_PDR\")-float(\"$ATK_PDR\"):.1f}')" 2>/dev/null || echo "?")
    else
        DROP="?"
    fi
    echo "  Node $attacker attacker: PDR=$ATK_PDR% (PDR drop=${DROP}% vs baseline $BASELINE_PDR%)"
done

echo ""
echo "============================================"
echo " COPY BASELINE AS results.csv"
echo "============================================"
cp "$RESULTS_DIR/baseline_results.csv" "$RESULTS_DIR/results.csv"
echo "results.csv updated."

echo ""
echo "============================================"
echo " FULL BASELINE FLOW TABLE"
echo "============================================"
cat "$RESULTS_DIR/baseline_results.csv"

echo "Done."
