// Session-scoped store of uploaded file bytes, keyed by the OID used as a
// row/file reference. It lives at module scope (not in component state) so it
// survives editor remounts — Connect remounts the editor when the document
// updates, which would otherwise wipe a component-local ref. Cleared on full
// page reload: by design we do NOT persist multi-MB binaries into the synced,
// immutable op log; after a reload the file must be re-added to re-recognise.

const _fileStore = new Map<string, File>();

export const fileBytesStore = {
  set: (ref: string, file: File): void => void _fileStore.set(ref, file),
  get: (ref: string): File | undefined => _fileStore.get(ref),
  has: (ref: string): boolean => _fileStore.has(ref),
  delete: (ref: string): void => void _fileStore.delete(ref),
};
