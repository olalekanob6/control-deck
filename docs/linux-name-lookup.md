# Linux USB lookup, keyboard and mouse readings

In the Linux desktop app, open Devices and press **Buscar**. The resulting snapshot displays matching USB descriptors, interface details and OS permissions. For the [eligible Keychron](keychron-linux.md), **Verify firmware & read keymap** checks the build before reading the four layers. For a single eligible G502 HERO, press **Read mouse DPI** separately to query the current sensitivity of sensor 0. The value in the example profile remains a local preview. A new search or leaving Devices clears the reading. No startup scan, listener, reconnect action or automatic retry runs.

## Owner-approved observations on 2026-12-15

Local Control Deck 0.1.0, unpacked Electron 45.3.2, Omarchy 4.6.1 x86_64, kernel 7.3.6-17-omarchy. Both wired devices reported USB 2.00, active configuration 1. The owner approved the metadata and permission checks and reviewed a single G502 DPI test separately. This record grants no further physical tests.

| Model | USB ID and bcdDevice | Interface number and class/subclass/protocol | Interrupt IN interval | Observation |
|---|---|---|---|---|
| Keychron C3 Pro 8K ISO RGB | `3434:0531`, `0111` | 0 · 03/01/01, 1 and 2 · 03/00/00 | 125 µs each | Initial denial resolved on interface 1 only. [Verified v1.1.1 and four layers](keychron-linux.md). Spanish ISO is owner-reported. |
| Logitech G502 HERO | `046d:c08b`, `2703`, USB label `U127.03_B0010` | 0 · 03/01/02, 1 · 03/00/00 | 1 ms each | Both nodes passed the permission check. One manual HID++ query sequence on interface 1 returned a validated sensor reading. The temporary profile had no localStorage entries after the read. |

USB release numbers and configuration labels alone cannot prove installed firmware. Intervals describe USB scheduling. No polling rate was measured. Matching descriptors can be spoofed, absent or ambiguous.

## Boundary

- A sandboxed Linux preload allows one synchronous invocation per trusted click on the corresponding button. Main checks the current window, main frame and exact local page URL. The read methods take no arguments. [Apply](linux-apply.md) is a separate bridge method. A compromised renderer could mislabel buttons or results.
- `electron/lookup.cjs` filters Linux sysfs entries by product, manufacturer and VID/PID. It checks active interfaces, cached interrupt IN intervals and request/reply access with `fs.access` without opening a device. Missing or conflicting descriptors can produce a partial result. The UI hides the DPI action for partial results and ambiguous mouse matches.
- `electron/dpi.cjs` requires one exact eligible wired mouse, rechecks identity before and after opening interface 1, compares the open character device with its filesystem entry and closes it on exit. Only one read can run at a time. It sends a feature lookup for 0x2201 and, only on the reviewed index 10, flags 0 and version 1, a sensor 0 DPI getter. Each request is sent once. A missing, malformed, unexpected or late reply stops the sequence. Nonblocking reads wait up to 750 ms per reply. The direct HID++ reader contains no setters.
- No serial numbers, input event streams, driver installation or firmware updates. The approved Keychron access rule was installed separately. Device paths stay in main. USB metadata, keymaps and sensor readings stay out of the workspace. The browser build has no bridge.
- Automated checks in `electron/*-check.cjs` use simulated data. The [package check](../qa/packaged.mjs) replaces all four IPC handlers before clicking. It checks gesture restrictions, the temporary result and independent profile persistence. The live mouse test preceded the final interface checks and preview label changes. The final package was retested with simulated replies only.

## Sources and evidence limits

- Linux [USB sysfs ABI](https://github.com/torvalds/linux/blob/master/Documentation/ABI/testing/sysfs-bus-usb) and [endpoint attributes](https://github.com/torvalds/linux/blob/master/drivers/usb/core/endpoint.c) describe descriptor and timing data.
- Keychron's [C Pro 8K files](https://www.keychron.com/blogs/news/firmware-and-json-files-of-the-keychron-qmk-c-pro-8k-series-keyboards) include the [ISO RGB JSON archive](https://cdn.shopify.com/s/files/1/0059/0630/1017/files/c3_pro_8k_iso_rgb_v1.1_250721.json.zip?v=1754040557) used to cross-check the model ID. No vendor keymap was imported.
- Logitech's [HID++ documentation](https://github.com/Logitech/cpg-docs/blob/master/hidpp20/README.rst) describes protocol conventions. Community evidence includes the [libratbag USB entry](https://github.com/libratbag/libratbag/blob/master/data/devices/logitech-g502-hero.device), [G502 protocol observations](https://github.com/Ahmedxsaad/g502-hub/blob/main/docs/protocol.md) and [adjustable DPI feature](https://openlogi.org/hidpp/features/x2201-adjustable-dpi). No third-party device implementation was incorporated. This evidence does not establish support for other revisions or operations.
