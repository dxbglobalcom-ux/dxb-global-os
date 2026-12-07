# Android as software: an engineering comparison for posting and test bench

Research hand, 2026-12-07. Read-only research; nothing was run on the workstation.
Labels: **[V]** vendor or official statement · **[U]** user or third-party report · **[M]** measured (by whom is stated; "measured by me" = public metadata I queried, such as Docker Hub tag dates).
Raw material: `/tmp/claude-1000/s/150887168101/scratchpad/farm/rvp/` (digests `w1.dig`–`w4.dig`, pages in `pages*/`).

---

## 0. The answer first

- **On our x86 workstation, three of the four apps do not need ARM translation at all.** Instagram and Facebook publish x86_64 builds, and current YouTube builds are "universal" (APKMirror variant listings, Nov 2026 [V-index]). A Waydroid bug report on 2026-08-10 names "an official recent Instagram x86_64 build (441.0.0.43.81)" ([waydroid#2052](https://github.com/waydroid/waydroid/issues/2052)) [U]. **TikTok is the exception.** Genymotion: *"TikTok is only available for arm64"* ([Genymotion help, updated 2026-09-03](https://support.genymotion.com/hc/en-us/articles/5065030566813-I-can-t-find-TikTok-in-Google-Play-Store)) [V]. APKMirror's last TikTok build that includes x86 is musical.ly 6.8.0 [V-index]. So on x86, everything depends on how well the ARM translator runs TikTok.
- **What breaks most often is video, in all four apps, not CPU architecture.** Container and VM Android repeatedly crashes or shows a black picture when it renders YUV/AV1 video frames (Waydroid #2052, #2413, #2451, #2454; redroid #461, #805, #818, #920). One of these, redroid #920, happens on an **ARM64** host. An ARM host does not fix the video problem.
- **First pick on the workstation:** Google's own Android Emulator (AVD), run headless with no window: Android 15 (API 35), the `google_apis_playstore` x86_64 image, one virtual phone per account. It is maintained by Google (version 37.3.10, 2026-11-19) [V]. It ships the Play Store and Google's own ARM translator. One user reports TikTok working on it, upload flow included, in October 2026 [U]. The cost: about 4 GB of RAM per phone, so roughly 5 phones at a time on 30 GB.
- **Second step:** redroid, for density (about 1–2 GB per phone). Do it once the flows are proven. On x86 it needs a community image that carries the translator, and `memfd` on our 7.0 kernel.
- **First pick on a small ARM board:** Orange Pi 5 Plus (RK3588, 16 GB) with the `redroid-rk3588` image (LineageOS 20, which is Android 13, with GApps). Board price $366.99 (Amazon US, Dec 2026 listing) [V-shop], or about 1,588 RMB (~$220) for 16 GB plus 256 GB storage in China (Jul 2026) [U].

---

## 1. The candidates

### 1.1 redroid (Android in a Docker container, shared host kernel)
- **What it is:** AOSP patched so that Android's `init` runs as PID 1 in a privileged container. Binder comes from the host kernel. It is headless by design, ADB listens on 5555, and scrcpy shows the screen. Runs on amd64 and arm64 ([README](https://github.com/remote-android/redroid-doc)) [V].
- **Maintained?** Partly.
  - The docs repo was last pushed 2026-05-17 (7,280 stars, 366 open issues) [M by me, GitHub API].
  - The official images on Docker Hub were last pushed 2025-06-29 (Android 15 and 16) and 2025-09-07 (Android 10) [M by me, Docker Hub API].
- **Latest Android:** 16 (`redroid/redroid:16.0.0-latest`) [V]. BoxDroid ported redroid's patches to Android 17 itself (2026-11-25) [V-BoxDroid].
- **ARM-only apps on x86:** the sources conflict.
  - README: *"Published redroid images already got libndk_translation included."* [V]
  - Issue [#933](https://github.com/remote-android/redroid-doc/issues/933), opened 2026-08-01 and still open: *"Since redroid 15, the x86_64 images advertise arm64-v8a in the ABI list but do not ship a native bridge… ARM-only apps install successfully and then crash the moment they are opened."* The issue gives the reason: the translator is Google's binary from the SDK emulator images, so it is not in the published images [U].
  - Community images fill the gap: `erstt/redroid` (Android 11/12/13 with ChromeOS libndk; Android 15 with the AVD libndk, *"Translation supports arm64-v8a only"*, Apr 2025) [U], [Holtdroid](https://github.com/holtdroid/holtdroid-redroid) (Android 11–16 with the SDK translator, created 2026-10-20, 1 star) [U], and the [fogelmanjg](https://github.com/fogelmanjg/redroid-ndk-translation) tools that extract a known-good translator build by hash [U].
  - Translated native code runs *"2x–5x more CPU"*, and the SDK images carry *"no 32-bit translator"* (fogelmanjg COMPATIBILITY.md) [U].
- **Play services:** not bundled. The README route is to add Open GApps, MicroG or MindTheGapps [V]. Community scripts add them as well (`ayasa520`/`abing7k` redroid-script) [U].
- **Kernel trap for us:** the README still says `modprobe ashmem_linux`. ashmem has been removed from current kernels; *"just use memfd"* (redroid #869 comment, 2025-07-22) [U]. BoxDroid: *"redroid's public Android 16 image never finished booting on a Linux 6.8 kernel without ashmem"* (tested 2026-11-22) [V-BoxDroid]. Our host runs kernel 7.0, so use `androidboot.use_memfd=true` and start with images 14 or 15.
- **Memory and CPU per phone:**
  - "1.2GB to 1.5GB of RAM at idle… a 32GB RAM server can comfortably run 15 to 18 containers" ([itfromzero](https://itfromzero.com/en/virtualization-en/deploying-redroid-on-linux-server-with-gpu-acceleration-mass-android-virtualization-for-ci-cd.html)) [U].
  - "A single active Android cloud phone requires approximately 2 vCPUs and 1.5 GB of RAM" ([zhihu benchmark, 2026-07-06](https://zhuanlan.zhihu.com/p/2057375988393177712)) [U, measured by author].
  - "Each idle phone cost the host … 887 MiB as a container, at 40 phones" (BoxDroid, ARM host, 2026-11-25) [V-measured].
  - Damru default worker: 2 vCPU / 2 GB per container [V].
- **App reports:** see §2.

### 1.2 Waydroid (LXC container, made for the Linux desktop)
- **Maintained:** yes. Release 1.6.3 came out 2026-05-28 ("Initial support for Android 16 images"), and the repo was pushed 2026-11-15 [M by me, GitHub API]. Waydroid is now packaged in Debian and Ubuntu ([OMG Ubuntu, 2026-11-12](https://www.omgubuntu.co.uk/2026/11/android-apps-on-ubuntu-waydroid)) [V-press].
- **Latest Android:** the official images are LineageOS 20, which is Android 13 (`lineage-20.0-20261022` on SourceForge) [V]. Community WayDroid-ATV builds offer Android 16 [U].
- **ARM-only apps:** none out of the box. `casualsnek/waydroid_script` installs libndk (Google, from ChromeOS) or libhoudini (Intel, from WSA) for Android 11 and 13 [U].
- **Play:** a GAPPS image exists, plus self-certification: *"When launching waydroid with GAPPS for the first time you will be notified that the device is not certified… You can follow the instructions on screen to self certify"* ([docs.waydro.id](https://docs.waydro.id/faq/google-play-certification)) [V].
- **Headless and multi-phone:** poor fit. It needs a Wayland session (a nested compositor works). Running several instances on one host is still the open issue [#566](https://github.com/waydroid/waydroid/issues/566), open since 2022 [M by me]. That rules it out as a phone farm.

### 1.3 Android-x86 / BlissOS inside a virtual machine
- **Android-x86:** dead. Last releases were 9.0-r2 (2020-03-25) and 7.1-r5 (2021-02-14) ([Wikipedia](https://en.wikipedia.org/wiki/Android-x86)) [V].
- **BlissOS:** *"Public images are paused. Development continues"* ([status page, "As of August 2026"](https://blissos.org/status.html)) [V]. The last broadly shared build is 16.9, which is Android 13 [U-secondary].
  - BlissOS builds carry an ARM translator (Houdini or libndk), and its GApps builds include Play ([Bliss licensing page](https://blog.blissos.org/licensing.html)) [V].
  - It costs one full VM per phone (several GB each), and nothing new is being published.
- **App reports 2025–26:** practically none. One XDA user (2026-04-15) reports a travel app crashing in the ARM translation [U].

### 1.4 Google Android Emulator (AVD), headless
- **Maintained:** yes, by Google. 37.3.10 Stable came out 2026-11-19 ([release notes](https://developer.android.com/studio/releases/emulator)) [V]. System images run up to Android 17 (API 37).
- **ARM-only apps:** built in since Android 11 images. "The new Android 11 system images are capable of translating ARM instructions to x86 without impacting the entire system" ([Android Developers Blog, 2020-03-26](https://android-developers.googleblog.com/2020/03/run-arm-apps-on-android-emulator.html)) [V].
  - In the Google APIs x86_64 images from Android 14 to 17, `ro.dalvik.vm.native.bridge=libndk_translation.so`, and the binary is Berberis with an ARM64 back end ([Digitalis](https://digitalisx64.github.io/)) [U].
  - The translator version matters. With API 30 (Android 11) the translator aborted TikTok at launch; the API 35 image ran it ([dailybarid](https://github.com/dailybarid/android-vm-arm-apps), Oct 2026) [U]. Google fixed a translator abort, issue 388718417, in 2025 [V].
- **Play:** the `google_apis_playstore` images ship the Play Store [V].
- **Headless and ADB:** `-no-window` "is useful when running the emulator on servers that have no display. You can access the emulator through `adb` or the console" ([command-line docs](https://developer.android.com/studio/run/emulator-commandline)) [V]. Each instance gets its own console and ADB port (`-port`, default 5554) [V]. Needs KVM.
- **Memory:** "Starting at API 37, the minimum memory (RAM) used by the VM of the AVD has been raised to 4 GBytes" (36.6.11, 2026-06-02) [V]. Recommended "CPU: 2 cores or more, Memory: 4GB or more" per instance ([docker-android write-up](https://dev.to/tumf/docker-android-a-docker-environment-for-controlling-android-emulators-from-a-web-browser-9lg)) [U]. TikTok was run with 6 vCPU / 6 GB, leaving 3.1 GB free [U].

### 1.5 Cuttlefish (Google's reference virtual device)
- **What it is:** a full VM per phone (crosvm or QEMU), on x86 and ARM64 Linux hosts with KVM. It is *"the canonical device for representing the current state of AOSP development"*, and it streams through WebRTC ([source.android.com](https://source.android.com/docs/devices/cuttlefish)) [V].
- **Maintained:** yes, alongside AOSP.
- **Play and ARM translation:** neither in public AOSP builds. GMS is *"only available through a license with Google"* ([android.com/gms](https://www.android.com/gms/)) [V]. The ARM translator ships only inside the SDK emulator images (redroid #933, Digitalis) [U]. A community repo publishes Cuttlefish images with GApps (Android 13, 2025) [U].
- **Practice:** BoxDroid tried Cuttlefish on ARM hosts (2026-11-25). The host packages needed a newer C library, and *"crosvm process stalled before starting a CPU"*. Snapshots are x86_64-only [V-BoxDroid].
- No 2025–26 reports found for the four apps.

### 1.6 Genymotion (free tier)
- **Free tier:** *"restricted to personal use only… Using Genymotion Desktop free edition in a professional or business context, even to try Genymotion, is against our conditions of use"* ([help, 2026-03-20](https://support.genymotion.com/hc/en-us/articles/24478777837597-Is-Genymotion-free)) [V]. The Business edition costs $412/year per user and workstation ([pricing](https://www.genymotion.com/pricing-and-licensing)) [V].
- **Technical verdict (decisive):** on a PC, Desktop runs x86 images with no built-in ARM support. *"It is not possible to install TikTok on Genymotion Desktop if you use a PC (x86_64)"*. Also *"TikTok detects root; you will need to use an un-rooted Android image."* [V]
- **Genymotion SaaS:** went arm64-only on 2026-03-30 ([help](https://support.genymotion.com/hc/en-us/articles/30419556610333)). Genymotion PaaS runs on AWS Graviton, where *"You can only log in to TikTok using your Google account"* [V]. Both are paid.

### 1.7 Anbox Cloud (Canonical)
- **Maintained:** 1.31.0 came out 2026-11-25; 1.32.0 is expected in March 2027 ([release notes](https://anbox-cloud.io/docs/ref/release-notes)) [V].
- **Images** ([provided images](https://documentation.ubuntu.com/anbox-cloud/reference/provided-images/)) [V]:
  - Containerized: Android 14 and 15.
  - Virtualized: Android 16 and 17, Cuttlefish-based (`android17-cf`).
  - All on amd64 and arm64.
- **ARM-only apps:** not translated on x86. *"If the instance layer runs on 64-bit x86 hardware, use an APK that supports the x86 or x86_64 architecture"* ([choose APK architecture](https://documentation.ubuntu.com/anbox-cloud/howto/port/choose-apk-architecture)) [V]. TikTok therefore needs an ARM host.
- **Play:** none (AOSP). Wikipedia on Anbox: *"does not include the Google Play store"* [V-secondary].
- **Licence:** needs an Ubuntu Pro token, which is *"free for personal use on up to 5 machines"* (appliance tutorial) [V].
- **Density:** *"can serve up to 100 Android instances per server"* [V]. Benchmark: Ampere Altra + 2× NVIDIA T4 gives 55 instances at 720p and 29 fps ([benchmarks](https://documentation.ubuntu.com/anbox-cloud/reference/perf-benchmarks/)) [V].
- No reports for the four apps.

### 1.8 Newer ones (2026)
| Name | What it is | Source |
|---|---|---|
| **Holtdroid** | Self-hosted Android test workstation in a browser tab, on redroid images 11–16 with the SDK translator; Docker Compose or Kubernetes. Created Oct 2026, 1–3 stars. | [GitHub](https://github.com/holtdroid/holtdroid) [V] |
| **BoxDroid** | Commercial service on ARM hosts. Its own Android 17 build on redroid's design, now moved to one Cloud Hypervisor VM per phone. Publishes measured numbers. | [blog, 2026-11-25](https://boxdroid.app/blog/cuttlefish-vs-redroid) [V] |
| **WayDroid-ATV** | Android 16 (LineageOS 23.2) images for Waydroid | [U] |
| **CapivaOS** | LineageOS 24 for x86 PCs (bare metal, not a server tool) | [androidlab.it, 2026-12-01](https://androidlab.it/en/android-on-x86-pc-capivaos-blissos-waydroid-2026) [U] |
| **Spawndroid** | redroid on ARM64 with WebRTC (Show HN) | [U] |
| **simee** | Plans a redroid-style container back end (2026-11-27) | [U] |

---

## 2. The four mainstream apps on these systems

### 2.1 What builds exist (this decides x86 vs ARM)
| App | x86_64 build? | Evidence |
|---|---|---|
| Instagram | **Yes**: x86_64 and arm64+x86_64 variants of 2026 releases | APKMirror listing excerpts, e.g. "Instagram 457.0.0.55.73 (x86_64)" (Nov 2026) [V-index]. waydroid#2052 comment, 2026-08-10: "official recent Instagram x86_64 build (441.0.0.43.81)" [U] |
| Facebook | **Yes** | APKMirror "Facebook 589.0.0.103.55 (x86_64)" [V-index]. A researcher used the x86_64 variant on an AVD ([shadowshell, 2026-03-11](https://shadowshell.io/x-fb-session-id)) [U] |
| YouTube | **Universal** builds in 2026 (e.g. 21.40.161, "universal") | APKMirror [V-index] |
| TikTok | **No**: arm64 / armeabi-v7a only; the last build with x86 was 6.8.0 | APKMirror [V-index]; Genymotion help [V] |

**Caveat:** the APKMirror variant tables were seen through search-engine extracts. When re-opened directly, the Facebook page did not return the table and the Instagram page did not open. The Waydroid report confirms the Instagram x86_64 build independently.

### 2.2 Reports per candidate (2025–2026 weighted)

**Waydroid (most reports, all on x86):**
- **Instagram**
  - Crashes about 2 s after launch "as soon as the feed starts loading video" on AMD RDNA3 and Intel; root cause traced to YV12/AV1 buffer handling ([#2454](https://github.com/waydroid/waydroid/issues/2454), 2026-10-20, open).
  - Reels: black video with sound ([#2451](https://github.com/waydroid/waydroid/issues/2451), 2026-10-17). AV1 Reels fail ([#2413](https://github.com/waydroid/waydroid/issues/2413), 2026-09-07).
  - Upload: *"Can't upload Instagram Story… it keeps saying that it's 'Waiting for connection...'"*, even with fake Wi-Fi ([#1806](https://github.com/waydroid/waydroid/issues/1806), 2025-03-10, open).
- **TikTok**
  - *"as soon as a video plays it crashes… with Instagram you can keep using as long as you don't open the reels… Youtube for some reason works fine"* ([#2052](https://github.com/waydroid/waydroid/issues/2052), 2025-09-12, open; the 2026-08-10 follow-up gives a workaround).
  - *"all videos are just black screens"* with libhoudini ([r/waydroid](https://www.reddit.com/r/waydroid/comments/1tesx67/tiktok_doesnt_work_right_on_waydroid/), May 2026).
  - Live videos show no picture ([#2316](https://github.com/waydroid/waydroid/issues/2316), 2026-05-13).
  - Video freeze fixed *"by spoofing device model"* (discussion #2378, 2026-08-07).
  - A company marketer could not get TikTok working in Waydroid or Genymotion ([r/linuxquestions](https://www.reddit.com/r/linuxquestions/comments/1vuysqt/tiktok_on_linux), 2026-08) [U].
- **YouTube:** plays ("works fine", #2052).
- **Facebook:** no 2025–26 issue found.

**redroid:**
- **Instagram:** *"Instagram installs, logs in, and scrapes successfully, tested end to end"* on `erstt/redroid:13.0.0_ndk_ChromeOS` (instadroid COMPATIBILITY.md, last tested 2026-10-07; peak 2,157 MiB) [U]. It crashes on `abing7k` Android 11 ndk images. Note that instadroid installed the arm64 build. On x86 the x86_64 build from Play would avoid translation.
- **Instagram identity:** the Instagram user-agent carried the word `redroid` until `ro.hardware` was overridden ([#873](https://github.com/remote-android/redroid-doc/issues/873), 2025-07-27) [U]. Apps can see the virtual device.
- **TikTok**
  - Crashes on redroid 11 ([#754](https://github.com/remote-android/redroid-doc/issues/754), 2024; [#465](https://github.com/remote-android/redroid-doc/issues/465) *"crashed with libndk_translation check failed"*, 2023).
  - Videos won't play and search crashes ([#805](https://github.com/remote-android/redroid-doc/issues/805), 2025-01). The maintainer's answer: *"Try run redroid on a GPU platform"*.
  - On a 1 vCPU ARM cloud instance it was "very laggy". Maintainer: *"A dedicated GPU is required for your scenario (play tiktok videos)"* ([#638](https://github.com/remote-android/redroid-doc/issues/638)) [V-maintainer].
- **YouTube/TikTok on ARM64 Android 15:** SurfaceFlinger aborts on YV12 video, *"This affects TikTok, YouTube, and any app that decodes video"* ([#920](https://github.com/remote-android/redroid-doc/issues/920), 2026-03-20, open). The 2026-11-25 comment links an x86/AMD fix in gbm_gralloc.
- **Facebook:** *"running smoothly with pure images, but will crash after play video"* on redroid 12/13 arm64 on Kunpeng ([#461](https://github.com/remote-android/redroid-doc/issues/461), 2023). The maintainer points at missing hardware video codecs.

**Android Emulator (AVD):**
- **TikTok:** the real `com.zhiliaoapp.musically` app with *"posting, edits, filters, DMs"* runs on an Android 15 x86_64 Play image with KVM and the host GPU. Measured 60 fps median, 0 video decoder errors (Ryzen 7 5700X + RTX 3060).
  - Upload route: *"record the audio on the host, mux… adb push the MP4 to /sdcard/Movies, then use TikTok's upload flow"*.
  - Caveats: the emulator's microphone delivers silence, and the goldfish video codec had to be disabled ([dailybarid](https://github.com/dailybarid/android-vm-arm-apps), Oct 2026) [U].
- **Instagram:** an old report (2014) of *"INCOMPATIBLE DEVICE… minimum camera requirements"* [U-old]. Nothing in 2025–26.

**RK3588 redroid (ARM):** TikTok 35.5.4 is "partial ⚠︎". *"After registering an account, I didn't open TikTok for more than a month. Today I found out my account was banned"* ([redroid-rk3588 discussion #8](https://github.com/CNflysky/redroid-rk3588/discussions/8), 2024-07-10) [U].

**Genymotion:** TikTok is impossible on x86 Desktop. On arm64 SaaS/PaaS it needs an un-rooted image and a Google-account login [V].

**Cuttlefish, Anbox Cloud, BlissOS:** no reports found for any of the four apps.

### 2.3 What the platforms and Google say publicly (quoted)
- **Instagram Terms of Use:** *"You can't attempt to create accounts or access or collect information in unauthorized ways. This includes creating accounts or accessing or collecting information in an automated way without our express permission, regardless of whether such automated access or collection is undertaken while logged-in to an Instagram account."* ([help.instagram.com/581066165581870](https://help.instagram.com/581066165581870), read 2026-12-07) [V]. The word "emulator" does not appear. No Meta page on emulators was found by me or by [usposted.com](https://usposted.com/blog/can-instagram-detect-emulators) [U].
- **Facebook Terms:** *"You may not access or collect data from our Products using automated means (without our prior permission)…"* ([facebook.com/legal/terms](https://www.facebook.com/legal/terms)) [V].
- **TikTok Terms (rest of world):** you may not *"use automated scripts to collect information from or otherwise interact with the Services"* ([ToS](https://www.tiktok.com/legal/page/row/terms-of-service/en)) [V].
- **TikTok Community Guidelines:** *"We strictly prohibit automation tools, scripts, or other tricks designed to bypass our systems. These can result in content removal, account bans, or other enforcement."* ([Integrity and Authenticity](https://www.tiktok.com/safety/en/policies-and-engagement/integrity-authenticity)) [V].
- **YouTube Terms:** you may not *"access the Service using any automated means (such as robots, botnets or scrapers) except… (b) with YouTube's prior written permission; or (c) as permitted by applicable law"* ([YouTube ToS](https://www.youtube.com/static?template=terms)) [V].
- **Google Play Integrity** (what apps can check) ([verdicts](https://developer.android.com/google/play/integrity/verdicts)) [V]:
  - An empty verdict means *"the app is not running on a physical device (such as an emulator that does not pass Google Play integrity checks)"*.
  - `MEETS_VIRTUAL_INTEGRITY` exists only for apps released to Google Play Games for PC.
  - No candidate here passes `MEETS_DEVICE_INTEGRITY`.
- **The routes the platforms themselves sanction for posting**, which are useful beside the phones:
  - **Instagram:** the Content Publishing API publishes *"single images, videos, reels… on Instagram professional accounts"* ([Meta for Developers](https://developers.facebook.com/docs/instagram-platform/content-publishing)) [V].
  - **TikTok:** Content Posting API (Direct Post). *"All content posted by unaudited clients will be restricted to private viewing mode"* until the client passes an audit ([TikTok for Developers, updated 2026-11-26](https://developers.tiktok.com/docs/en/content-posting-api-get-started)) [V].
  - **YouTube:** on **2026-11-02**, *"Videos uploaded through the videos.insert method from unverified API projects are no longer restricted to private viewing mode"* ([API revision history](https://developers.google.com/youtube/v3/revision_history)) [V].
- **The real risk, in one line:** the apps can see that the phone is virtual. That shows in the redroid user-agent (#873), in Build.HARDWARE "ranchu" on the AVD, and in the empty Integrity verdict. One TikTok account on RK3588 redroid was reported banned (§2.2).

---

## 3. Native ARM instead of an x86 host

### 3.1 Small RK3588 boards
- **Image:** [CNflysky/redroid-rk3588](https://github.com/CNflysky/redroid-rk3588). Last push 2026-01-24, 383 stars [M by me].
  - LineageOS 20 (Android 13). *"GPU (Mali-G610) accelerated (SW render not available)"*, GApps, Magisk, a patched FLAG_SECURE, fake Wi-Fi ("let apps believe WiFi is connected") [V].
  - Needs the Armbian vendor kernel (`linux-image-vendor-rk35xx`), the Mali CSF driver and firmware, and `CONFIG_ANDROID_BINDERFS=y`.
  - Tested on Orange Pi 5 (8 GB) and Orange Pi 5 Plus (16 GB) [V].
  - A Rock 5B+ demo exists on bilibili (BV13SqSBXEoS) [U].
- **Instances per chip:**
  - Firefly's cloud-phone servers: one RK3588S unit virtualizes 10 phones. The CSR1 holds 10 units for 100 phones; the CSR2 holds 72 units for *"720 cloud mobile phones"* ([Firefly CSR2 spec](https://download.t-firefly.com/Spec/Servers/CSR2-N72R3588S_Specification_EN.pdf)) [V].
  - No independent user count was found for an Orange Pi 5 Plus. **My estimate, not a measurement:** 6–8 phones on 16 GB at ~1.5–2 GB each.
- **Prices (Dec 2026):**
  - Orange Pi 5 Plus 16 GB: **$366.99** on Amazon US [V-shop]. 32 GB: **$699** at orangepi.net [V-shop]. Launch prices were $89 / $109 / $129 for 4/8/16 GB ([Tom's Hardware](https://www.tomshardware.com/news/orange-pi-5-plus-rk3588)).
  - The rise matches a third-party note that the 16 GB board "passe à 385 $" (shattered.io, 2026-11-26) [U].
  - China: an RK3588 with 16 GB and 256 GB storage is ~1,588 RMB (~$220) (zhihu, 2026-07-06) [U].
  - Radxa ROCK 5B 8 GB: $159.90 (sbc.compare, 2026-11-26) [V-shop]; €204.99 at Conrad [V-shop].

### 3.2 ARM servers and free or cheap ARM cloud
- **Oracle Always Free Ampere A1:** *"the first 1,500 OCPU hours and 9,000 GB hours per month"*, which is about 2 OCPU / 12 GB running continuously ([Oracle docs](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm)) [V]. This was halved from 4/24 in June 2026 [U-secondary].
  - Getting capacity is hard: about 90 attempts in Tokyo over 7 days all failed (note.com, 2026-11-29) [U].
  - redroid on Oracle ARM is reported working (ivonblog) [U].
- **Scaleway Ampere (2 vCPU / 4 GB):** "Empty Ubuntu box to a working Android instance answering ADB: under 30 minutes, about €0.60 of server time", on kernel 6.8 with binderfs (2026-08-28, [fullstacksolutiondev](https://github.com/fullstacksolutiondev/redroid-arm64-notes)) [U].
- **AWS Graviton4:** AWS's own China blog builds a cloud phone with redroid on it (2024-11-14) [V].
  - redroid 16 failed on AWS ARM Ubuntu 22.04/24.04 (#869, 2025-07) [U].
  - A New Zealand user tried Oracle (free and paid), then Hetzner CAX11, and settled on Graviton for latency. Seen only as a search excerpt (nerdz.cloud, 2026-01-10); the page now returns 404 [U].
- **Without a GPU, video is the weak point:** TikTok is laggy on 1 vCPU ARM (#638) [U].

### 3.3 What commercial "cloud phone" services say they run on (all [V])
| Service | What it runs on |
|---|---|
| Huawei Cloud Phone Host | *"cloud phones virtualized from Kunpeng Bare Metal Servers"*. One `physical.kg1.4xlarge.a.cp` holds *"72 cloud phones (2 cores, 6 GiB memory, 10 GiB storage for each), as little as $20 USD/phone/month"* (Kunpeng 920, 2×64 cores). Claims *"+80% compared with the traditional simulator solutions"*. |
| Alibaba Cloud Phone | *"virtual Android phones on Arm-based cloud servers with SHENLONG virtualization"* (2026-10-16) |
| VMOS Cloud | *"self-developed ARM servers + self-developed virtualization"* |
| GeeLark | Says it runs on ARM-based mobile hardware |
| DuoPlus | *"Authentic ARM chip phones"* |
| Genymotion SaaS | arm64-only since 2026-03-30, on AWS Graviton |
| Anbox Cloud | Ampere Altra reference design |

### 3.4 What an ARM host gains, and what it does not
**Gains:**
- arm64-only apps (TikTok) run natively. No translator.
- No 2–5× CPU cost on native code [U].
- No translator-specific crashes (Unity IL2CPP SIGSEGV, AES abort) [U/V].
- The ABI list and `/proc/cpuinfo` match a real phone. Cloud-phone vendors stress this, but these are vendor claims [V-vendor].
- Huawei claims +80% performance [V].

**Does not gain:**
- Video-path crashes also happen on ARM64 (redroid #920, Kunpeng #461).
- RK3588 has no software rendering (GPU mandatory) and a pinned vendor kernel.
- The virtual device is still visible to Play Integrity.

---

## 4. Comparison and first picks

### 4.1 Table
| Candidate | ARM-only apps on x86 | Play services | Memory per phone | Set-up effort | Maintained | User reports for IG / TikTok / YouTube / FB |
|---|---|---|---|---|---|---|
| **redroid** | Official README says libndk included; issue #933 (Aug 2026) says ≥15 x86 images ship none. Community images (erstt, Holtdroid) add Google's SDK translator, arm64-only | Not bundled; add GApps/MicroG/MindTheGapps | ~0.9–1.5 GB idle, ~1.5–2 GB + 2 vCPU active | Medium: binder module, memfd on kernel 7.0, image and translator choice, GApps | Docs 2026-05; images 2025-06 | IG works end-to-end (erstt 13, Oct 2026); TikTok crashes or no video without GPU; YouTube/TikTok video crash on A15 ARM64 (#920); FB video crash (2023) |
| **Waydroid** | libndk/libhoudini via waydroid_script (Android 11/13) | GAPPS image + self-certify | (single instance) | Low on a desktop; one instance per host; needs Wayland | Yes (1.6.3, May 2026) | IG crashes or black on video/Reels, Story upload stuck; TikTok black/crash on video; YouTube plays; FB none |
| **Android-x86 / BlissOS VM** | Houdini/libndk in builds | GApps builds | Full VM, several GB | High | Android-x86 dead; Bliss public images paused | None in 2025–26 |
| **Google AVD (headless)** | **Yes, built in** (Google's libndk_translation/Berberis), Android 11+; use API 35+ | **Yes** (`google_apis_playstore`) | 4 GB minimum at API 37; 4–6 GB practical | Low–medium: SDK + KVM | **Yes, Google (Nov 2026)** | TikTok runs incl. upload (Oct 2026, API 35); IG/FB/YT have x86 builds; no 2025–26 failures found |
| **Cuttlefish** | No (AOSP only) | No (GMS licence) | Full VM (not established) | High | Yes (AOSP) | None found |
| **Genymotion Desktop free** | No on PC; TikTok "not possible" on x86 | Flash Open GApps | VM per phone | Low | Yes | TikTok impossible on x86 (vendor) |
| **Anbox Cloud** | No: x86 instances need x86 APKs | No | Dense ("up to 100/server") | High (Ubuntu Pro, LXD) | Yes (1.31, Nov 2026) | None found |

### 4.2 First pick on our workstation: the Android Emulator, headless
**Why:**
- It is the only x86 option whose ARM translator and Play Store come from Google, are integrated, and are updated monthly.
- The one detailed 2026 report of TikTok posting on x86 used exactly this (API 35).
- Instagram, Facebook and YouTube run natively as x86_64.

**Cost:** about 4 GB per phone, so ~5 concurrent phones on 30 GB while the host keeps headroom. More accounts are handled by running phones in turns (one AVD per account, boot, post, shut down).

**redroid comes second,** once the posting flows are proven. It gives 2–3× the density. It is also the natural engine for the studio's web and app test bench.

**Documented steps** (from [command-line](https://developer.android.com/studio/run/emulator-commandline), [avdmanager](https://developer.android.com/tools/avdmanager), [acceleration](https://developer.android.com/studio/run/emulator-acceleration) docs and the dailybarid recipe):
```bash
# 1. KVM present (docs): >=1 means supported
egrep -c '(vmx|svm)' /proc/cpuinfo
# (after install) emulator -accel-check
# 2. SDK command-line tools, licences, packages (dailybarid used exactly these package ids)
sdkmanager --licenses
sdkmanager "platform-tools" "emulator" "system-images;android-35;google_apis_playstore;x86_64"
# 3. One AVD per brand account (docs form: create avd -n name -k "sdk_id")
avdmanager create avd -n acct01 -k "system-images;android-35;google_apis_playstore;x86_64"
# 4. Start headless, own port per phone (docs: -no-window, -port, -gpu, -no-snapshot-*)
emulator -avd acct01 -no-window -no-audio -no-boot-anim -port 5556 -gpu swiftshader_indirect &
adb -s emulator-5556 wait-for-device; adb -s emulator-5556 shell getprop sys.boot_completed   # prints 1 when ready
# 5. Sign in to Play once per phone; install the four apps (Play serves x86_64 IG/FB/YT, arm64 TikTok -> translated)
# 6. Deliver the film and post through the app's own upload flow
adb -s emulator-5556 push film.mp4 /sdcard/Movies/
```
**Notes:**
- `-gpu host` instead of SwiftShader if a discrete GPU is present. I do not know whether the workstation has one beyond the 7900X's small integrated Radeon.
- RAM per AVD is set in its `config.ini` (`hw.ramSize`). That key comes from my knowledge, not re-checked this session.
- Traps reported in the TikTok case study:
  - The windowed GL path corrupted frames on NVIDIA; headless fixed it.
  - The guest microphone records silence.
  - Disable the goldfish codec if clips fail.

### 4.3 First pick on a small ARM board: Orange Pi 5 Plus 16 GB + redroid-rk3588
**Cost:**
- Board: $366.99 (Amazon US, Dec 2026), or ~$220 for 16 GB + 256 GB in China.
- Add an NVMe SSD and power supply. **My estimate: about $40–60 more.**

**Expected:** about 6–8 phones (my estimate). The vendor's figure is 10 per RK3588S.

**Steps** (README):
1. Armbian with the vendor rk35xx kernel, Mali CSF firmware in `/lib/firmware/`.
2. Run `./envcheck.sh`.
3. `git clone https://github.com/CNflysky/redroid-rk3588.git --depth 1 && cd redroid-rk3588 && docker compose up -d`
   - or `docker run -d -p 5555:5555 -v ~/redroid-data:/data --privileged cnflysky/redroid-rk3588:lineage-20 androidboot.redroid_height=1920 androidboot.redroid_width=1080`
4. `adb connect <board>:5555`.
5. Google Play certification as in the repo wiki.

**Zero-cost trial of the same software:** a free Oracle A1 (2 OCPU / 12 GB, when capacity can be obtained) or a small Scaleway Ampere server (the cited test cost "about €0.60 of server time"). With no GPU there, expect TikTok video to stutter.

---

## 5. What I could not establish
- **The four apps on Cuttlefish, Anbox Cloud and BlissOS:** no 2025–26 report found for any of them.
- **Facebook on any candidate:** none in 2025–26; the only report is 2023, redroid video crash.
- **Success rates for video upload:** there are no measured rates (posts per attempt) on any candidate. Only single reports: TikTok on AVD works; Instagram Story upload on Waydroid gets stuck.
- **Platform statements about emulators:** no help, policy or developer page from Instagram, TikTok, YouTube or Facebook that mentions emulators or virtual devices was found. Their terms speak only about automation. Whether they treat AVD and redroid differently is not public.
- **Which official redroid x86 images (13/14) actually carry the translator:** README and issue #933 conflict. This can only be settled by `getprop ro.dalvik.vm.native.bridge` on the image (the lead's bench).
- **Instances on an Orange Pi 5 Plus:** no independent user count; only the vendor's 10 per RK3588S unit. A zhihu article titled "16 GB laptop runs 10 Androids" could not be fetched ("Failed to fetch url").
- **Cuttlefish per-phone memory default:** not established.
- **Genymotion Desktop "not for servers/VMs":** seen only on third-party summaries, not on a Genymotion page.
- **APKMirror variant tables** for Instagram and Facebook could not be re-opened directly. The x86_64 builds are confirmed by search-index extracts plus the Waydroid report.
- **The AVD `config.ini` RAM key** (`hw.ramSize`): from my knowledge, not re-checked.
- **Discrete GPU in the workstation:** unknown to me. It changes `-gpu host` vs `swiftshader_indirect`, and redroid `gpu_mode`.

---

**Tools:**
- **Used:** the lead's sweep folder; Parallel + Tavily (5 waves, 48 queries); GitHub API (`gh` issues/repos/readme/graphql); Docker Hub API; reading chain `fetch.py` (≈40 pages); Reddit search; bilibili and zhihu (opencli); Hacker News (opencli); Context7 (resolve only).
- **Failed:**
  - bilibili: first try "Failed to fetch"; the retry worked.
  - zhihu: first search empty; the retry worked; one zhihu article "Failed to fetch url".
  - DuckDuckGo: EMPTY_RESULT.
  - Reddit TikTok search: first try ERR_NETWORK_CHANGED; the retry worked.
  - nerdz.cloud: 404.
  - APKMirror: two release pages not served by the chain.
  - In the lead's sweep: X frozen (HTTP 403); Google walled (stand-in engine); linux.do needs sign-in.
- **Not tried:**
  - ChatGPT and the sweep: lead-only.
  - Exa: set aside.
  - Firecrawl and You.com: only through the lead's sweep.
  - TikTok and Instagram in-platform search, camofox, Gemini video reading.
