#!/bin/bash
set -e

echo "==============================================="
echo "PHASE 4: TRUST-AWARE ROUTING EXPERIMENT PIPELINE"
echo "==============================================="

NS3_DIR="/home/kumar/MANET/ns-3/ns-allinone-3.41/ns-3.41"
BACKEND_DIR="/mnt/c/Users/divya/OneDrive/Desktop/MANET/manet-backend"
RESULTS_DIR="/mnt/c/Users/divya/OneDrive/Desktop/MANET/simulation/results"

mkdir -p $RESULTS_DIR

echo "[1/3] Generating Baseline traces and models..."
# In a real environment, we would run generate_dataset.py and train_lstm.py here.
# Assuming they are already run, or we can run them:
cd $BACKEND_DIR
.venv/Scripts/python.exe ml/generate_dataset.py
.venv/Scripts/python.exe ml/train_lstm.py

echo "[2/3] Running Black-Hole Attack Simulation..."
cd $NS3_DIR
./ns3 run "scratch/manet-sim/manet-sim --numNodes=8 --simulationTime=60.0 --maliciousNode=4 --outputFile=flowmon-attack.xml --traceFile=trace_node4.csv"

# Copy results to backend
cp flowmon-attack.xml $RESULTS_DIR/flowmon_attack_node4.xml
cp trace_node4.csv $BACKEND_DIR/ml/trace_node4.csv

echo "[3/3] Running LSTM Prediction and Trust-Aware Routing..."
cd $BACKEND_DIR
# Generate predictions
.venv/Scripts/python.exe ml/predict_trust.py ml/trace_node4.csv ml/lstm_predictions_node4.csv

# Copy predictions to NS-3
cp ml/lstm_predictions_node4.csv $NS3_DIR/lstm_predictions_node4.csv

# Rerun simulation with Trust-Aware Routing enabled
cd $NS3_DIR
./ns3 run "scratch/manet-sim/manet-sim --numNodes=8 --simulationTime=60.0 --maliciousNode=4 --outputFile=flowmon-trustaware.xml --trustFile=lstm_predictions_node4.csv"

# Copy results to backend
cp flowmon-trustaware.xml $RESULTS_DIR/flowmon_trustaware_node4.xml

echo "==============================================="
echo "Experiment Completed Successfully!"
echo "Check $RESULTS_DIR for the FlowMonitor XMLs."
echo "==============================================="
