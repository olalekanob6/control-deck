import { useLayoutEffect, useRef } from 'react';

export default function DiscardDialog({ onKeep, onDiscard }: { onKeep: () => void; onDiscard: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="ws-dialog" aria-labelledby="discard-title" onCancel={onKeep}>
      <h2 id="discard-title">Discard unsaved changes?</h2>
      <button type="button" className="ws-primary-button" onClick={onKeep}>
        Keep editing
      </button>
      <button type="button" className="ws-text-button" onClick={onDiscard}>
        Discard changes
      </button>
    </dialog>
  );
}
