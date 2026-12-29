import type { Diagram } from ".";

export const linux: Diagram[] = [
  {
    lesson: "disks-and-filesystems",
    after: "The layers",
    caption: "From the metal to your files.",
    alt: "Disk to Partition; Partition to Filesystem; Partition to LVM volume (optional); LVM volume (optional) to Filesystem; Filesystem to Folder, such as /home",
    nodes: [
      { id: "d", shape: "db", col: 0, row: 0, label: "Disk" },
      { id: "p", shape: "box", col: 1, row: 0, label: "Partition" },
      { id: "l", shape: "soft", col: 1, row: 1, label: "LVM volume (optional)" },
      { id: "f", shape: "box", col: 2, row: 0, label: "Filesystem" },
      { id: "m", shape: "strong", col: 3, row: 0, label: "Folder, such as /home" },
    ],
    links: [
      { from: "d", to: "p" },
      { from: "p", to: "f" },
      { from: "p", to: "l", dashed: true },
      { from: "l", to: "f", dashed: true },
      { from: "f", to: "m" },
    ],
  },
  {
    lesson: "from-power-button-to-login",
    after: "Five steps",
    caption: "Each part starts the next one.",
    alt: "Firmware (UEFI) to Boot loader (GRUB); Boot loader (GRUB) to Kernel; Kernel to Small first filesystem; Small first filesystem to systemd; systemd to Services and login",
    nodes: [
      { id: "a", shape: "box", col: 0, row: 0, label: "Firmware (UEFI)" },
      { id: "b", shape: "box", col: 1, row: 0, label: "Boot loader (GRUB)" },
      { id: "c", shape: "box", col: 2, row: 0, label: "Kernel" },
      { id: "d", shape: "box", col: 2, row: 1, label: "Small first filesystem" },
      { id: "e", shape: "strong", col: 1, row: 1, label: "systemd" },
      { id: "f", shape: "box", col: 0, row: 1, label: "Services and login" },
    ],
    links: [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
      { from: "c", to: "d" },
      { from: "d", to: "e" },
      { from: "e", to: "f" },
    ],
  },
];
