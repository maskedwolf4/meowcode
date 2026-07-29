import { createContext, useContext, useState, useCallback } from "react";
import type { ReactNode } from "react";
import type { FileAttachment } from "../../lib/file-reader";

type AttachmentsContextValue = {
  attachments: FileAttachment[];
  addAttachment: (attachment: FileAttachment) => void;
  removeAttachment: (path: string) => void;
  clearAttachments: () => void;
};

const AttachmentsContext = createContext<AttachmentsContextValue | null>(null);

export function useAttachments(): AttachmentsContextValue {
  const value = useContext(AttachmentsContext);
  if (!value) {
    throw new Error("useAttachments must be used within an AttachmentsProvider");
  }
  return value;
};

type AttachmentsProviderProps = {
  children: ReactNode;
};

export function AttachmentsProvider({ children }: AttachmentsProviderProps) {
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);

  const addAttachment = useCallback((attachment: FileAttachment) => {
    setAttachments((prev) => {
      // Don't add duplicates by absolute path
      if (prev.some((a) => a.absolutePath === attachment.absolutePath)) {
        return prev;
      }
      return [...prev, attachment];
    });
  }, []);

  const removeAttachment = useCallback((path: string) => {
    setAttachments((prev) => prev.filter((a) => a.absolutePath !== path));
  }, []);

  const clearAttachments = useCallback(() => {
    setAttachments([]);
  }, []);

  return (
    <AttachmentsContext.Provider
      value={{
        attachments,
        addAttachment,
        removeAttachment,
        clearAttachments,
      }}
    >
      {children}
    </AttachmentsContext.Provider>
  );
};
