# Error handling and recovery

- **No active document:** report the requirement and stop.
- **Unsupported document mode:** report and stop before duplicating; source remains untouched.
- **Unsupported/missing artwork:** show a message and return to the workflow; no source mutation.
- **Artwork import failure:** alert with exception detail. The source document is not saved or changed.
- **Output directory canceled/missing:** stop before generation.
- **Generation/save failure:** report message and ExtendScript line when available. The source is not modified; a partially generated duplicate may remain open for recovery and can be discarded manually.
- **PNG export:** happens only after the layered PSD has saved. PNG is made from a temporary duplicate and closed without saving. If export fails, the PSD remains available.
- **User cancellation:** dialog cancellation exits without modifying the source document.

The script deliberately does not auto-close a partially generated working copy after an exception, to avoid discarding recoverable work. Review the error and close the duplicate manually if it is unusable. Always validate output files before delivery. Filesystem permissions, disk space, Photoshop memory, and unsupported layer constructs can still cause failures.
