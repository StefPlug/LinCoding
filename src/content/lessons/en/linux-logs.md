---
title: "Reading and analyzing Linux logs"
description: "Find out why a backup stopped. Locate the error in the systemd journal and check what happened just before it."
lang: en
slug: linux-logs
category: linux
tags: [linux, systemd, logs]
commands: [journalctl, ls, less, grep, tail]
---

Every morning at 09:14, `backup.service` creates a new archive. Today the archive is missing. Did the service start? If so, where did it stop?

> These are sample logs. The service names and messages on your machine will differ. You can complete the exercise using the examples alone.

## Find the error

On systems that use systemd, `journalctl` reads the event journal. Start by showing errors and more severe events:

```bash
journalctl -p err
```

```text
Dec 13 09:14:03 lab backup[418]: No space left on device
```

At 09:14:03 on host `lab`, the `backup` process with ID `418` reported that it ran out of space while writing data. This line alone doesn't tell us where it tried to write.

Notice that the message doesn't contain the word `error`. The `-p err` option filters by priority, not by message text. Searching for the word `error` would have missed this entry.

## Reconstruct the sequence

Remove the priority filter and select the service with `-u`. This brings back routine messages such as the start of the backup:

```bash
journalctl -u backup.service
```

```text
Dec 13 09:14:01 lab backup[418]: Starting daily backup
Dec 13 09:14:02 lab backup[418]: Writing to /mnt/archive/daily.tar
Dec 13 09:14:03 lab backup[418]: No space left on device
```

The service started. A second later it began writing to `/mnt/archive`, then reported an error one second after that. Check the filesystem containing that directory. We don't yet know whether the entire disk is full.

If the journal is large, narrow the time range. For example, to see entries for this service since midnight today in local time, run:

```bash
journalctl -u backup.service --since today
```

An empty result doesn't prove that the service never ran. Check the service name, time range and your access to the journal. Earlier entries may not have survived a reboot. If the output opens in the `less` pager, press `q` to quit.

## Check files in /var/log

Some applications write plain text logs. See which files are available:

```bash
ls -lh /var/log
```

Depending on your distribution and logging configuration, you might find `/var/log/syslog`, `/var/log/messages` or neither. Use `journalctl` for systemd's binary `.journal` files.

Suppose the application also writes a text log to `/var/log/backup.log`. Open it in `less`, type `/Writing` and press Enter. Press `n` to jump to the next match.

```bash
less /var/log/backup.log
```

To find the last five mentions of a space issue, pipe the search results into `tail`:

```bash
grep -i 'no space' /var/log/backup.log | tail -n 5
```

First, `grep -i` searches the entire file without matching case. Then `tail` keeps the last five matches. Reversing the order would restrict the search to the last five lines of the file.

## Cheat sheet

| Task | Command |
| --- | --- |
| Errors and more severe events | `journalctl -p err` |
| Events for one service | `journalctl -u backup.service` |
| Entries since midnight | `journalctl --since today` |
| Files and their sizes | `ls -lh /var/log` |
| Last 20 lines of a file | `tail -n 20 /var/log/backup.log` |

## Practice

The next day, the archive is missing again. Here is a fresh sample from the journal:

```text
Dec 14 09:14:01 lab backup[532]: Starting daily backup
Dec 14 09:14:02 lab backup[532]: Opening /mnt/archive/daily.tar
Dec 14 09:14:02 lab backup[532]: Read-only file system
```

How would you show only today's entries for this service? Where did the backup stop? Would freeing up space solve the problem?

### Solution

```bash
journalctl -u backup.service --since today
```

The service started but couldn't open the archive for writing. This time the filesystem is read-only. Freeing up space alone won't change that. The same symptom had two different causes.

[journalctl reference](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)
