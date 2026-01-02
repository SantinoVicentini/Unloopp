import type { WorkspaceClientUpload } from "@/types/access";

import type {
  ForwardUploadHandler,
  ResolveNoteHandler,
  ResolveUploadHandler,
} from "../../types";
import { NotificationNoteCard } from "./NotificationNoteCard";
import { NotificationUploadCard } from "./NotificationUploadCard";
import type { InboxEvent } from "./types";

type Props = {
  events: InboxEvent[];
  processingId: string | null;
  onResolveNote: ResolveNoteHandler;
  onResolveUpload: ResolveUploadHandler;
  onForwardUpload: ForwardUploadHandler | null;
  onForwardUploadRequest: (upload: WorkspaceClientUpload) => void;
};

export function NotificationEventList({
  events,
  processingId,
  onResolveNote,
  onResolveUpload,
  onForwardUpload,
  onForwardUploadRequest,
}: Props) {
  return (
    <div className="space-y-4">
      {events.map((event) => {
        if (event.kind === "note") {
          const note = event.note;
          return (
            <NotificationNoteCard
              key={note.id}
              note={note}
              isProcessing={processingId === `note-${note.id}`}
              onResolve={(status) => {
                void onResolveNote(note.id, status);
              }}
            />
          );
        }

        const upload = event.upload;
        return (
          <NotificationUploadCard
            key={upload.id}
            upload={upload}
            isUpdating={processingId === `upload-${upload.id}`}
            isForwarding={processingId === `forward-${upload.id}`}
            onResolve={(status) => {
              void onResolveUpload(upload.id, status);
            }}
            onForward={
              onForwardUpload ? () => onForwardUploadRequest(upload) : undefined
            }
          />
        );
      })}
    </div>
  );
}
