import xml.etree.ElementTree as ET
import os

def parse(f):
    try:
        if not os.path.exists(f): return "File not found"
        tree = ET.parse(f)
        flow = tree.getroot().find('.//Flow')
        if flow is None: return None
        tx = int(flow.get('txPackets'))
        rx = int(flow.get('rxPackets'))
        lost = int(flow.get('lostPackets'))
        delay = float(flow.get('delaySum').replace('ns','').replace('+','')) * 1e-9 / rx if rx > 0 else 0
        throughput = float(flow.get('rxBytes')) * 8 / 60.0
        return f"{tx}, {rx}, {lost}, {delay:.3f}, {throughput:.2f}, {rx/tx*100:.2f}%"
    except Exception as e:
        return str(e)

print("Baseline:", parse('simulation/results/flowmon-baseline.xml'))
print("Attack:", parse('simulation/results/flowmon_attack_node4.xml'))
print("TrustAware:", parse('simulation/results/flowmon_trustaware_node4.xml'))
