import time,sys,os; open("/tmp/fhd-work/pressed.log","a").write(f"{time.monotonic()} {os.environ.get('XDG_ACTIVATION_TOKEN')} {os.environ.get('DESKTOP_STARTUP_ID')}\n")
sys.path.insert(0,"/tmp/fhd-work/proto")
if sys.argv[1]=="stop":
    from control import call_control; print(call_control("/tmp/fhdx/home/ctl.sock","stop",patience=2)); open("/tmp/fhd-work/pressed.log","a").write(f"{time.monotonic()} stopped\n")
