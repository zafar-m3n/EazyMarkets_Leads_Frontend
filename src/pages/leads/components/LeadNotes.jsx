import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import API from "@/services/index";
import TextArea from "@/components/form/TextArea";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import IconButton from "@/components/ui/IconButton";
import Notification from "@/components/ui/Notification";
import { formatDateTime } from "@/utils/formatDate";

const NoteTimeButton = ({ value, onClick, ref }) => (
  <Button ref={ref} variant="ghost" size="sm" icon="lucide:calendar-clock" onClick={onClick}>
    {value || "Now"}
  </Button>
);

const Note = ({ note, canManage, onSave, onDelete }) => {
  const [draft, setDraft] = useState(null); // null while not editing
  const [saving, setSaving] = useState(false);
  const author = note.author?.full_name || note.author?.email || "Unknown";

  const handleSave = async () => {
    setSaving(true);
    if (await onSave(note, draft)) setDraft(null);
    setSaving(false);
  };

  return (
    <li className="group relative flex gap-3 pb-6 last:pb-0">
      {/* The line that joins the notes */}
      <span className="absolute top-8 bottom-1 left-3.5 w-px bg-line group-last:hidden" />
      <Avatar name={author} size="sm" />

      <div className="min-w-0 flex-1">
        <div className="flex min-h-7 items-center gap-2 text-[13px]">
          <span className="truncate font-medium">{author}</span>
          <span className="shrink-0 text-muted">{formatDateTime(note.created_at)}</span>
          {canManage && draft === null && (
            <span className="-my-1 ml-auto flex transition-opacity md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
              <IconButton icon="lucide:pencil" label="Edit note" onClick={() => setDraft(note.body)} />
              <IconButton icon="lucide:trash-2" label="Delete note" onClick={() => onDelete(note)} />
            </span>
          )}
        </div>

        {draft === null ? (
          <p className="mt-0.5 leading-relaxed break-words whitespace-pre-wrap">{note.body}</p>
        ) : (
          <div className="mt-1 space-y-2">
            <TextArea aria-label="Note" value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setDraft(null)} disabled={saving}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave} loading={saving} disabled={!draft.trim()}>
                Save note
              </Button>
            </div>
          </div>
        )}
      </div>
    </li>
  );
};

const LeadNotes = ({ lead, canManage, onChanged }) => {
  const [text, setText] = useState("");
  const [noteTime, setNoteTime] = useState(null); // null for now
  const [adding, setAdding] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);

  const notes = lead.notes || [];

  const request = async (send, success, failure) => {
    try {
      await send();
      Notification.success(success);
      await onChanged();
      return true;
    } catch (err) {
      Notification.error(err.response?.data?.error || failure);
      return false;
    }
  };

  const handleAdd = async () => {
    if (!text.trim() || adding) return;

    setAdding(true);
    const added = await request(
      () =>
        API.private.updateLead(lead.id, {
          notes: text.trim(),
          note_datetime: noteTime?.toISOString(),
        }),
      "Note added",
      "Failed to add note",
    );
    if (added) {
      setText("");
      setNoteTime(null);
    }
    setAdding(false);
  };

  const handleSave = (note, body) =>
    request(
      () => API.private.updateLeadNote(lead.id, note.id, { body: body.trim() }),
      "Note updated",
      "Failed to update note",
    );

  const handleDelete = async () => {
    await request(() => API.private.deleteLeadNote(lead.id, noteToDelete.id), "Note deleted", "Failed to delete note");
    setNoteToDelete(null);
  };

  return (
    <section className="border-t border-line p-5 md:p-6">
      <h3 className="mb-3 font-display text-base font-semibold">Notes</h3>

      <TextArea
        aria-label="New note"
        placeholder="What happened on the call?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleAdd();
        }}
      />
      <div className="mt-2 mb-6 flex items-center justify-between gap-2">
        {canManage ? (
          <DatePicker
            selected={noteTime}
            onChange={setNoteTime}
            showTimeSelect
            timeIntervals={5}
            dateFormat="dd-MM-yyyy h:mm aa"
            maxDate={new Date()}
            customInput={<NoteTimeButton />}
            popperPlacement="top-start"
            popperProps={{ strategy: "fixed" }}
          />
        ) : (
          <span />
        )}
        <Button size="sm" onClick={handleAdd} loading={adding} disabled={!text.trim()}>
          Add note
        </Button>
      </div>

      {notes.length === 0 ? (
        <p className="text-muted">No notes yet. Write down what was said, so the next call starts from there.</p>
      ) : (
        <ul>
          {notes.map((note) => (
            <Note key={note.id} note={note} canManage={canManage} onSave={handleSave} onDelete={setNoteToDelete} />
          ))}
        </ul>
      )}

      <ConfirmModal
        isOpen={!!noteToDelete}
        title="Delete note"
        confirmText="Delete"
        danger
        onCancel={() => setNoteToDelete(null)}
        onConfirm={handleDelete}
      >
        This permanently deletes the note “{noteToDelete?.body.slice(0, 120)}
        {noteToDelete?.body.length > 120 && "…"}”.
      </ConfirmModal>
    </section>
  );
};

export default LeadNotes;
