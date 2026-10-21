import re

with open(r"c:\Users\divya\OneDrive\Desktop\MANET\scratch\manet_sim_dump.cpp", "r", encoding="utf-8") as f:
    content = f.read()

# Change uint32_t maliciousNode = 255; to std::string maliciousNodes = "";
content = content.replace("uint32_t maliciousNode = 255;", 'std::string maliciousNodes = "";')
# Change cmd.AddValue("maliciousNode", ...
content = content.replace('cmd.AddValue("maliciousNode",  "Attacker node ID (255=none)", maliciousNode);', 'cmd.AddValue("maliciousNodes", "Comma separated malicious node IDs", maliciousNodes);')
content = content.replace('<< " maliciousNode=" << maliciousNode', '<< " maliciousNodes=" << maliciousNodes')

# Find the if (maliciousNode < nNodes) { SetNodeMalicious... } block
old_block = """    if (maliciousNode < nNodes) {
        SetNodeMalicious(nodes.Get(maliciousNode), maliciousNode);
    }"""
new_block = """    if (!maliciousNodes.empty() && maliciousNodes != "255") {
        std::stringstream ss(maliciousNodes);
        std::string token;
        while (std::getline(ss, token, ',')) {
            uint32_t mId = std::stoi(token);
            if (mId < nNodes) {
                SetNodeMalicious(nodes.Get(mId), mId);
                std::cout << "[TRUST] Initializing node " << mId << " as malicious." << std::endl;
            }
        }
    }"""
content = content.replace(old_block, new_block)

with open(r"c:\Users\divya\OneDrive\Desktop\MANET\scratch\manet_sim_dump.cpp", "w", encoding="utf-8") as f:
    f.write(content)

print("Patched!")
