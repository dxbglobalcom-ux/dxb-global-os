# R-bench — virtual phones (redroid) on this workstation, 2026-12-07 (board row B89)

Measured by a measuring hand. Every result below has the command and its decisive output.
Bench folder: /tmp/claude-1000/s/150887168101/scratchpad/farm/bench (screenshots in bench/shots/).
adb = /home/dxb/.local/bin/adb, always with -s 127.0.0.1:560N (the CEO's real phone is also attached to adb).
Nothing opened on screen: screenshots only via `adb exec-out screencap -p`. No account signed in or created.

## Final state left behind
- RUNNING: `dxbfarm-1`, image `dxbfarm/redroid:14-ndk2024` (derived, see 3), 127.0.0.1:5601, data bind `bench/data1`, `--memory 3g`.
  Instagram 457.0.0.55.73 and TikTok 48.1.3 installed, test clip in the gallery, no account.
- Removed: dxbfarm-2, dxbfarm-3, test containers dxbfarm-a12, dxbfarm-a16, dxbfarm-t, helper dxbfarm-emu-x; volumes dxbfarm-data2/3/t/emu.
- Images left: `dxbfarm/redroid:14-ndk2024` (2.41 GB, needed by dxbfarm-1), `redroid/redroid:16.0.0_64only-latest` (2.57 GB, pulled by me for a test, does not work here — can be deleted: `docker rmi redroid/redroid:16.0.0_64only-latest`).
- Build context of the derived image (the 2024 translator files, 29 MB): /tmp/claude-1000/s/150887168101/scratchpad/farm/build-ndk/ (Dockerfile + nb/system/...).
- Tools: apkeep 1.1.0 at /tmp/claude-1000/s/150887168101/scratchpad/farm/tools/apkeep; APKs in farm/apk/; helper scripts in farm/scripts/ (apkcert.py = APK v2/v3 signer reader, lpx.py = Android super-image partition extractor).

## 1. Boot
```
docker run -d --privileged --name dxbfarm-1 --memory 3g -v bench/data1:/data -p 127.0.0.1:5601:5555 \
  redroid/redroid:14.0.0_64only-latest androidboot.redroid_width=1080 androidboot.redroid_height=1920 \
  androidboot.redroid_dpi=420 androidboot.redroid_gpu_mode=guest
-> poll adb connect + getprop sys.boot_completed:  "booted at 8s"
```
Android 14 booted first try; Android 12 was not needed for boot (it was booted later only to test Instagram: "a12 booted at 5s").
Derived image (final): "dxbfarm-1 (derived) booted at 7s"; final recheck after `docker restart`: "boot_completed=1 after restart in 18s".
Android 16 (`redroid/redroid:16.0.0_64only-latest`, tried for a newer ARM translator) does NOT boot here: surfaceflinger restarts in a loop,
`Abort message: 'output buffer not gpu writeable'` (SkiaRenderEngine::drawLayersInternal), tried twice (plain, and with androidboot.use_memfd=1),
same both times. It also has no libndk_translation at all (ls /system/lib64/libndk_translation.so -> No such file). Not worth more tries for this job.

## 2. Inside
```
ro.build.fingerprint=redroid/redroid_x86_64_only/redroid_x86_64_only:14/UD2A.240505.001.W1/eng.frank.20240527.155732:userdebug/test-keys
ro.product.model=redroid14_x86_64_only   ro.product.manufacturer=redroid   ro.hardware=redroid
ro.product.cpu.abilist=x86_64,arm64-v8a  ro.dalvik.vm.native.bridge=libnb.so  ro.enable.native.bridge.exec=1
wm size 1080x1920, density 420
GLES: ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0)) ...), OpenGL ES 3.1.0   <- CPU software rendering, not the RTX
dumpsys sensorservice: "No Sensors on the device"
dumpsys battery: present: false, level: 0
gsm.sim.state= (empty); telephony mServiceState = OUT_OF_SERVICE
pm list packages | grep -i -E "gms|vending": nothing (exit 1) -> no Google Play services / Play Store; 113 packages total
```
Home screen: shots/01-home.png — plain AOSP launcher, Google search bar widget, Gallery/Camera icons. Clock and status bar fine.
Identity gaps an app can see: model "redroid14_x86_64_only", manufacturer "redroid", no sensors, no battery, no SIM, test-keys, no GMS.
(Public report, UNVERIFIED by me: redroid-doc issue #873 says Instagram's user-agent carries the word "redroid".)

## 3. ARM apps
The stock 14 image already carries ARM64 translation: /system/lib64/libndk_translation.so (+ proxies, /system/bin/arm64/linker64),
libnb.so -> libndk_translation.so, abilist includes arm64-v8a. Its build date: 2023-01-27 (md5 8e750abf..., identical in the 12 image).
It runs TikTok, but it crashes Instagram (see 4). Fix that worked: a derived image with the newer libndk_translation (built 2024-07-11)
taken from Google's own Android 14 emulator system image (sys-img google_apis x86_64-34_r14.zip, fingerprint
google/sdk_gphone64_x86_64/emu64xa:14/UE1A.230829.050; its build.prop has ro.dalvik.vm.native.bridge=libndk_translation.so,
ro.ndk_translation.version=0.2.3, ro.ndk_translation.flags=accurate-sigsegv).
Steps (all done in a disk-backed docker volume, not in RAM /tmp): download zip (1.47 GB) -> unzip system.img (GPT: vbmeta + super) ->
lpx.py extracts the `system` logical partition (848 MB ext4) -> debugfs dumps: /system/lib64/libndk_translation*.so,
/system/lib64/libndk_translation_exec_region.so (new file), /system/lib64/arm64/ (58 files), /system/bin/arm64/, 
/system/bin/ndk_translation_program_runner_binfmt_misc_arm64, /system/etc/binfmt_misc/, cpuinfo.arm64.txt, ld.config.arm64.txt,
/system/etc/init/ndk_translation.rc -> Dockerfile `FROM redroid/redroid:14.0.0_64only-latest` + `COPY nb/system/ /system/` ->
`dxbfarm/redroid:14-ndk2024` (sha256:2e78c39c...). In the container: md5 of libndk_translation.so = ff4734748d41d76faabea27744bf167e.
The flag ro.ndk_translation.flags=accurate-sigsegv is NOT what fixes it: old translator + flag still crashed; new translator without flag works.
(redroid-script `-n` was not used: its libndk is an older ChromeOS build and its README says it was only made to work on redroid 11.)

## 4. The real apps
Source: apkeep 1.1.0, APKPure, `-o acknowledge_dangers=true,arch=arm64-v8a` (APKPure lists NO x86/x86_64 variants for either app — arm64 only).
APKMirror release page could not be read (fetch chain: scrapling/obscura WALL, tavily "Failed to fetch url").
Authenticity: signer certificates read from the APK v2/v3 signing blocks (farm/scripts/apkcert.py):
- Instagram: CN=Kevin Systrom,O=Instagram Inc,...  sha256 5f3e50f435583c9ae626302a71f7340044087a7e2c60adacfc254205a993e305
- TikTok:   CN=musical.ly,O=musical.ly Inc.,...    sha256 9041803e91bcb814b4b4399fb5c85a91640b755e5e8ba76813814bf4cf2ab5ba
  Android accepted the signatures at install. UNVERIFIED: that these fingerprints equal Google Play's copies (no reference read).
| app | version | ABI | packaging | install |
|---|---|---|---|---|
| Instagram com.instagram.android | 457.0.0.55.73 (code 386314341, minSdk 28) | arm64-v8a (primaryCpuAbi=arm64-v8a) | XAPK: base + config.xxhdpi | `adb install-multiple` Success, 3.9 s |
| TikTok com.zhiliaoapp.musically | 48.1.3 (code 2024801030) | arm64-v8a (config.arm64_v8a split, 193 .so) | XAPK: base + 30 splits | `adb install-multiple *.apk` Success, 8.3 s |
Launch note: `monkey -p <pkg> 1` aborts on redroid ("** SYS_KEYS has no physical keys but with factor 2.0%", exit 251) -> use `monkey --pct-syskeys 0 -p <pkg> 1` or `am start -n`.
Results:
- TikTok on stock 14: works. Notification permission dialog (shots/03), then login screen (shots/04), sign-up/birthday screen (shots/09). On derived image also (shots/15, 18).
- Instagram on stock 14: CRASH 2 s after start, every time:
  `F libc: Fatal signal 11 (SIGSEGV), code 2 (SEGV_ACCERR), fault addr 0x0 in tid 2987 (Lacrima_startup), pid 2955 (stagram.android)`
  tombstone: "Cause: stack pointer is in a non-existent map", all registers 0, rip 0 — the crash is inside translated ARM code of
  Instagram's own crash reporter thread (Lacrima/breakpad; log line before it: "fb-breakpad: Cloned at crash time, sig: 11").
  Tries: older Instagram 360.0.0.52.192 -> same crash; Android 12 image + IG 457 -> same crash (same translator build);
  old translator + ro.ndk_translation.flags=accurate-sigsegv -> same crash; Android 16 image -> does not boot (see 1).
  Fix: the 2024 translator (3) -> Instagram runs: "Join Instagram / Get started / I already have a profile" (shots/11, 12), login screen (shots/13).
- Recheck at the end (dxbfarm-1, derived image, after restart):
  `RECHECK-4 com.zhiliaoapp.musically version=48.1.3 abi=arm64-v8a pid=1948 ...`
  `RECHECK-4 com.instagram.android version=457.0.0.55.73 abi=arm64-v8a pid=1619 front={... com.instagram.android/com.instagram.modal.ModalActivity}`
  `fatal-signals-since-clear=0`, uiautomator shows content-desc="Join Instagram", "I already have a profile".
  TikTok at that moment opened its own safe-mode dialog "TikTok crashed many times due to app misconfigurations ... Restore" (shots/17):
  not a native crash (0 fatal signals); my reading: it counted the earlier hard kills (docker rm -f / force-stop while it was starting).
  After "Restore" it reaches "Sign up for TikTok" (shots/18). Lesson for the farm: stop phones gently, not with rm -f while apps run.

## 5. Film into the gallery
```
ffmpeg testsrc 1080x1920 30fps 5s + sine -> libx264/yuv420p + aac -> bench/clip.mp4 (145 KB; ffprobe: h264 1080x1920, aac, 5.000 s)
adb push clip.mp4 /storage/emulated/0/DCIM/Camera/VID_20261207_180000.mp4   -> 1 file pushed
adb shell touch <same>
adb shell content call --uri content://media --method scan_file --arg <same>  -> Result: Bundle[{android.intent.extra.STREAM=...}]
adb shell content query --uri content://media/external/video/media --projection _display_name:duration:width:height:mime_type
-> Row: 0 _display_name=VID_20261207_180000.mp4, duration=5039, width=1080, height=1920, mime_type=video/mp4
```
Recheck at the end (derived image): `Row: 0 _display_name=VID_20261207_180000.mp4, duration=5039, width=1080, height=1920, relative_path=DCIM/Camera/`.
NOT measured: that Instagram's/TikTok's own gallery picker shows the clip (needs a signed-in app).

## 6. Cost per phone
Docker CPU% is per core (100% = one of 24 threads). Memory: docker MemUsage and the container cgroup memory.stat.
- One phone, TikTok in front, idle: cpu 9.5-12.6 % right after use, then 0.01-0.08 %; cold start of TikTok: 265-372 % for ~1-2 s, then <22 %.
- Instagram cold start (derived image): t1 376.8 %, t2 160.6 %, t3 15.7 %, then 3-5 %.
- Three phones, derived image, Instagram in front on each, both apps installed (measured 30 s after launch):
  dxbfarm-1 cpu 0.37-0.71 % mem 1.151 GiB | dxbfarm-2 cpu 0.54-0.70 % mem 999.8 MiB | dxbfarm-3 cpu 0.49-0.67 % mem 1.043 GiB
  cgroup: anon 0.78-0.84 GB, kernel 0.14 GB, shmem 0.11 GB (disk-backed phones) per phone -> about 1.05 GB that cannot be reclaimed, per phone.
  Sum docker MemUsage ~3.2 GiB, under the 8 GB cap. Host `free -m` available: 11058 MB with three phones (was ~13-14 GB before).
- Earlier (stock image, TikTok in front): phones 2/3 docker mem 1.81-1.92 GiB incl. page cache; anon 1.05 GB, kernel 0.19, shmem 0.08-0.10.
- Disk per phone /data (both apps installed, after use): 1.47-1.50 GB (du -sk /data: 1475316, 1501056, 1468060). Image layers are shared (2.37 GB + 30 MB own layer).
- TRAP: `bench/` is under /tmp, and /tmp on this machine is tmpfs (RAM): `findmnt /tmp -> tmpfs`. So dxbfarm-1's /data (1.2-1.5 GB) lives in RAM,
  and while the first container wrote it the cgroup showed shmem 1.23 GB. Phones 2 and 3 used docker named volumes on ext4 disk instead.
  For the real farm the data folders must be on disk, not under /tmp.
How many phones: measured 3 together = ~3.2 GiB, ~1.05-1.15 GB each at rest on the first screen. Arithmetic (NOT measured beyond 3):
~14 GB free RAM / ~1.1-1.3 GB = about 10 phones at rest; with headroom for the CEO's own work and for real posting work (video
processing, upload — not measured) a safe working number is 6-8. CPU is not the limit at rest (<1 % each); start-ups take ~4 cores for 1-2 s each.

## 7. Hands (no window)
TikTok: uiautomator dump of the login screen lists `EditText | text "Phone number" | [346,493][959,550]` and the buttons by text.
`input tap 650 521; input text 5550100` -> re-dump: `text="5550100" focused="true"`; screenshot shots/08-tt-typed.png shows the digits. Field cleared afterwards.
Instagram (derived image): welcome screen dump shows Buttons by content-desc ("Get started", "I already have a profile");
`input tap 540 1599` -> login screen; dump shows two EditText fields (no resource-id; labelled by the sibling text
"Username, email or mobile number" and "Password"), Buttons "Log in", "Forgot password?", "Create new account".
`input tap 490 729; input text dxbfarm_test` -> re-dump `text="dxbfarm_test" focused="true"`; screenshot shots/14-ig-typed.png shows it. Cleared, nothing submitted.

## Side effect on the host (needs the lead's attention)
Booting redroid with ro.enable.native.bridge.exec=1 registered ARM64 binfmt handlers on the HOST (binfmt_misc is not per-container here):
`/proc/sys/fs/binfmt_misc/arm64_exe`: "enabled, interpreter /system/bin/ndk_translation_program_runner_binfmt_misc_arm64, flags: P",
created 2026-12-07 17:35:13 (= my first boot). That path does not exist on the host. Effect: running an arm64 ELF on the host now fails with
"no such file" instead of "exec format error"; it would also collide with a qemu-user arm64 handler if one is ever installed. Removing it needs root
(`echo -1 > /proc/sys/fs/binfmt_misc/arm64_exe`, arm64_dyn); no sudo here, so I left it. It disappears at reboot.

## What failed / not done
- Instagram on the stock redroid translator: crashes (cause found, fixed by derived image).
- Android 16 redroid image: does not boot on this machine (surfaceflinger 'output buffer not gpu writeable'); no translator inside.
- APKMirror pages: not readable through the fetch chain (WALL / tavily failed). APKPure via apkeep worked.
- Not measured: posting a film (needs an account), the apps' own gallery pickers, memory/CPU during real upload, more than 3 phones at once,
  GPU (host) rendering mode — all phones ran SwiftShader software rendering (gpu_mode=guest).
