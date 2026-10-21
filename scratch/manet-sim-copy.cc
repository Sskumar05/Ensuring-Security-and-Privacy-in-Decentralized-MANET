#include "ns3/core-module.h"
#include "ns3/network-module.h"
#include "ns3/mobility-module.h"
#include "ns3/wifi-module.h"
#include "ns3/internet-module.h"
#include "ns3/aodv-module.h"
#include "ns3/applications-module.h"
#include "ns3/flow-monitor-module.h"

#include "ns3/ipv4-list-routing.h"

using namespace ns3;

NS_LOG_COMPONENT_DEFINE("BasicManetSimulation");

int main(int argc, char *argv[])
{
  uint32_t numNodes = 8;
  double simulationTime = 60.0; // seconds
  uint32_t maliciousNode = 255;
  std::string outputFile = "manet-flowmon-results.xml";

  CommandLine cmd;
  cmd.AddValue("numNodes", "Number of nodes", numNodes);
  cmd.AddValue("simulationTime", "Simulation time in seconds", simulationTime);
  cmd.AddValue("maliciousNode", "Node ID to act as a black hole (default 255/none)", maliciousNode);
  cmd.AddValue("outputFile", "Path to save FlowMonitor XML output", outputFile);
  cmd.Parse(argc, argv);

  NodeContainer nodes;
  nodes.Create(numNodes);

  // Setup WiFi
  WifiHelper wifi;
  wifi.SetStandard(WIFI_STANDARD_80211b);

  YansWifiPhyHelper wifiPhy;
  wifiPhy.Set("TxPowerStart", DoubleValue(20.0));
  wifiPhy.Set("TxPowerEnd", DoubleValue(20.0));

  YansWifiChannelHelper wifiChannel = YansWifiChannelHelper::Default();
  wifiPhy.SetChannel(wifiChannel.Create());

  WifiMacHelper wifiMac;
  wifiMac.SetType("ns3::AdhocWifiMac");

  NetDeviceContainer devices = wifi.Install(wifiPhy, wifiMac, nodes);

  // Setup Mobility
  MobilityHelper mobility;
  ObjectFactory pos;
  pos.SetTypeId("ns3::RandomRectanglePositionAllocator");
  pos.Set("X", StringValue("ns3::UniformRandomVariable[Min=0.0|Max=500.0]"));
  pos.Set("Y", StringValue("ns3::UniformRandomVariable[Min=0.0|Max=500.0]"));
  Ptr<PositionAllocator> taPositionAlloc = pos.Create()->GetObject<PositionAllocator>();

  mobility.SetPositionAllocator(taPositionAlloc);
  
  mobility.SetMobilityModel("ns3::RandomWaypointMobilityModel",
                            "Speed", StringValue("ns3::UniformRandomVariable[Min=1.0|Max=20.0]"),
                            "Pause", StringValue("ns3::ConstantRandomVariable[Constant=2.0]"),
                            "PositionAllocator", PointerValue(taPositionAlloc));
  
  mobility.Install(nodes);

  // Setup Routing and Internet Stack
  AodvHelper aodv;
  InternetStackHelper internet;
  internet.SetRoutingHelper(aodv);
  internet.Install(nodes);

  if (maliciousNode < numNodes) {
      Ptr<Ipv4> ipv4 = nodes.Get(maliciousNode)->GetObject<Ipv4>();
      Ptr<Ipv4RoutingProtocol> ipv4Routing = ipv4->GetRoutingProtocol();
      Ptr<Ipv4ListRouting> listRouting = DynamicCast<Ipv4ListRouting>(ipv4Routing);
      if (listRouting) {
          for (uint32_t i = 0; i < listRouting->GetNRoutingProtocols(); ++i) {
              int16_t priority;
              Ptr<Ipv4RoutingProtocol> routingProto = listRouting->GetRoutingProtocol(i, priority);
              Ptr<aodv::RoutingProtocol> aodvProto = DynamicCast<aodv::RoutingProtocol>(routingProto);
              if (aodvProto) {
                  aodvProto->SetAttribute("IsMalicious", BooleanValue(true));
                  std::cout << "Node " << maliciousNode << " configured as BLACK HOLE ATTACKER." << std::endl;
              }
          }
      }
  }

  Ipv4AddressHelper ipv4;
  NS_LOG_INFO("Assign IP Addresses.");
  ipv4.SetBase("10.1.1.0", "255.255.255.0");
  Ipv4InterfaceContainer interfaces = ipv4.Assign(devices);

  // Setup UDP Application (Node 0 sends to Node 7)
  uint16_t port = 9;
  UdpEchoServerHelper server(port);
  ApplicationContainer apps = server.Install(nodes.Get(numNodes - 1));
  apps.Start(Seconds(1.0));
  apps.Stop(Seconds(simulationTime - 1.0));

  UdpEchoClientHelper client(interfaces.GetAddress(numNodes - 1), port);
  client.SetAttribute("MaxPackets", UintegerValue(100));
  client.SetAttribute("Interval", TimeValue(Seconds(0.5)));
  client.SetAttribute("PacketSize", UintegerValue(1024));

  apps = client.Install(nodes.Get(0));
  apps.Start(Seconds(2.0));
  apps.Stop(Seconds(simulationTime - 2.0));

  // Install FlowMonitor to gather metrics
  FlowMonitorHelper flowmon;
  Ptr<FlowMonitor> monitor = flowmon.InstallAll();

  Simulator::Stop(Seconds(simulationTime));
  Simulator::Run();

  monitor->CheckForLostPackets();
  monitor->SerializeToXmlFile(outputFile, true, true);

  Simulator::Destroy();

  return 0;
}
