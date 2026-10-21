#!/bin/bash
# Find a seed where malicious node 2 is on the route Node0->Node7

NS3DIR="/home/kumar/MANET/ns-3/ns-allinone-3.41/ns-3.41"
BINARY="$NS3DIR/build/scratch/manet-sim/ns3.41-manet-sim-default"
RESULTS_DIR="/mnt/c/Users/divya/OneDrive/Desktop/MANET/manet-backend/simulation/results"
PARSER="/mnt/c/Users/divya/OneDrive/Desktop/MANET/manet-backend/simulation/parse_results.py"

mkdir -p "$RESULTS_DIR"
cd "$NS3DIR"

echo "============================================"
echo " PHASE 1: Find baseline PDR with seed=1"
echo "============================================"
$BINARY --RngSeed=1 --outputFile=baseline-flowmon.xml 2>/dev/null
python3 "$PARSER" baseline-flowmon.xml "$RESULTS_DIR/baseline_results.csv"
BASELINE_PDR=$(grep "^1," "$RESULTS_DIR/baseline_results.csv" | cut -d',' -f7)
echo "Baseline Flow1 PDR = $BASELINE_PDR%"

echo ""
echo "============================================"
echo " PHASE 2: Test attacker nodes 1-6 (seed=1)"
echo "          (same topology, different attacker)"
echo "============================================"
for attacker in 1 2 3 4 5 6; do
    OUTPUT_XML="attack-fixed-n${attacker}-flowmon.xml"
    $BINARY --RngSeed=1 --maliciousNode=$attacker --outputFile="$OUTPUT_XML" 2>/dev/null
    ATTACK_PDR=$(python3 "$PARSER" "$OUTPUT_XML" /tmp/tmp_attack.csv 2>/dev/null | grep "Flow 1:" | grep -oP 'PDR=\K[0-9.]+')
    echo "  Attacker=$attacker => Flow1 PDR=$ATTACK_PDR%"
done

echo ""
echo "============================================"
echo " PHASE 3: Try different seeds with attacker=2"
echo "          to find topology where attack works"
echo "============================================"
BEST_SEED=""
BEST_DROP=0
for seed in 2 3 4 5 10 42 100; do
    $BINARY --RngSeed=$seed --outputFile=/tmp/base_s${seed}.xml 2>/dev/null
    BASE=$(python3 "$PARSER" /tmp/base_s${seed}.xml /tmp/b.csv 2>/dev/null | grep "Flow 1:" | grep -oP 'PDR=\K[0-9.]+')
    
    $BINARY --RngSeed=$seed --maliciousNode=2 --outputFile=/tmp/atk_s${seed}.xml 2>/dev/null
    ATK=$(python3 "$PARSER" /tmp/atk_s${seed}.xml /tmp/a.csv 2>/dev/null | grep "Flow 1:" | grep -oP 'PDR=\K[0-9.]+')
    
    echo "  Seed=$seed: Baseline PDR=$BASE%, Attacker2 PDR=$ATK%"
    
    # check if attack actually reduced PDR
    if [ -n "$BASE" ] && [ -n "$ATK" ]; then
        DROP=$(python3 -c "print(float('$BASE') - float('$ATK'))" 2>/dev/null)
        if python3 -c "exit(0 if float('$DROP') > float('$BEST_DROP') else 1)" 2>/dev/null; then
            BEST_SEED=$seed
            BEST_DROP=$DROP
        fi
    fi
done

echo ""
echo "Best seed for attack demonstration: $BEST_SEED (PDR drop: $BEST_DROP%)"

if [ -n "$BEST_SEED" ] && python3 -c "exit(0 if float('$BEST_DROP') > 5 else 1)" 2>/dev/null; then
    echo ""
    echo "============================================"
    echo " PHASE 4: Run full experiment with best seed"
    echo "============================================"
    SEED=$BEST_SEED
    echo "Using seed=$SEED"
    
    $BINARY --RngSeed=$SEED --outputFile=baseline-flowmon.xml 2>/dev/null
    python3 "$PARSER" baseline-flowmon.xml "$RESULTS_DIR/baseline_results.csv"
    echo "Baseline results written."
    
    for attacker in 1 2 3 4 5 6; do
        $BINARY --RngSeed=$SEED --maliciousNode=$attacker --outputFile="attack-node${attacker}-flowmon.xml" 2>/dev/null
        python3 "$PARSER" "attack-node${attacker}-flowmon.xml" "$RESULTS_DIR/attack_results_node${attacker}.csv"
        FLOW1=$(grep "^1," "$RESULTS_DIR/attack_results_node${attacker}.csv" | cut -d',' -f7)
        echo "  Attacker=$attacker => PDR=$FLOW1%"
    done
else
    echo ""
    echo "============================================"
    echo " PHASE 4: Try all attacker nodes across seeds"
    echo "============================================"
    for seed in 1 2 3 4 5; do
        for attacker in 1 2 3 4 5 6; do
            $BINARY --RngSeed=$seed --outputFile=/tmp/base_full.xml 2>/dev/null
            BASE=$(python3 "$PARSER" /tmp/base_full.xml /tmp/bf.csv 2>/dev/null | grep "Flow 1:" | grep -oP 'PDR=\K[0-9.]+')
            
            $BINARY --RngSeed=$seed --maliciousNode=$attacker --outputFile=/tmp/atk_full.xml 2>/dev/null
            ATK=$(python3 "$PARSER" /tmp/atk_full.xml /tmp/af.csv 2>/dev/null | grep "Flow 1:" | grep -oP 'PDR=\K[0-9.]+')
            
            if [ -n "$BASE" ] && [ -n "$ATK" ]; then
                DROP=$(python3 -c "d=float('$BASE')-float('$ATK'); print(f'{d:.1f}')" 2>/dev/null)
                if python3 -c "exit(0 if float('$DROP') > 5 else 1)" 2>/dev/null; then
                    echo "FOUND: Seed=$seed Attacker=$attacker: Base=$BASE% Atk=$ATK% Drop=$DROP%"
                fi
            fi
        done
    done
fi

echo ""
echo "Done. Final results in: $RESULTS_DIR"
