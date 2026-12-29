@echo off
echo Starting NS-3 Build in WSL - DO NOT CLOSE THIS WINDOW
echo Build log will be written to: \\wsl$\Ubuntu\home\kumar\ns3_build_full.log
echo.
wsl -d Ubuntu -- bash -c "export PATH='/home/kumar/.local/bin:/usr/bin:/bin:/usr/sbin:'\"$PATH\" && cd /home/kumar/MANET/ns-3/ns-allinone-3.41/ns-3.41 && echo BUILD_START_$(date) > /home/kumar/ns3_build_full.log && python3 ns3 build 2>&1 | tee -a /home/kumar/ns3_build_full.log && echo BUILD_DONE_$(date) >> /home/kumar/ns3_build_full.log"
echo.
echo Build process finished. Check the log at \\wsl$\Ubuntu\home\kumar\ns3_build_full.log
pause
