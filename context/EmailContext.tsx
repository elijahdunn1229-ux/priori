import AsyncStorage from "@react-native-async-storage/async-storage";
import type { InboxDensity } from "../constants/theme";
import {
  createContext,
  useContext,
  useState,
  useMemo,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

import {
  sampleEmails,
  type Email,
} from "../data/sampleEmails";

type Priority = Email["priority"];

export type BriefingPeriod =
  | "Today"
  | "This week"
  | "This month"
  | "All time";

const STORAGE_KEY = "priori.demo.workspace.v1";

type SavedEmailState = {
  isRead: boolean;
  isCompleted: boolean;
  priority: Priority;
};

type SavedWorkspace = {
  version: 1;
  emailStates: Record<string, SavedEmailState>;
  drafts: Record<string, string>;
  desktopDensity: InboxDensity;
  mobileDensity: InboxDensity;
  briefingPeriod: BriefingPeriod;
};

function isDensity(value: unknown): value is InboxDensity {
  return (
    value === "compact" ||
    value === "comfortable" ||
    value === "expanded"
  );
}

function isPeriod(value: unknown): value is BriefingPeriod {
  return (
    value === "Today" ||
    value === "This week" ||
    value === "This month" ||
    value === "All time"
  );
}

function isPriority(value: unknown): value is Priority {
  return (
    value === "Urgent" ||
    value === "Important" ||
    value === "Low"
  );
}

type EmailContextType = {
  emails: Email[];
  drafts: Record<string, string>;

  isHydrated: boolean;
  storageError: string | null;
  briefingPeriod: BriefingPeriod;
  setBriefingPeriod: (period: BriefingPeriod) => void;

  desktopDensity: InboxDensity;
  mobileDensity: InboxDensity;

  setDesktopDensity: (density: InboxDensity) => void;
  setMobileDensity: (density: InboxDensity) => void;

  unreadCount: number;
  urgentCount: number;
  importantCount: number;
  lowCount: number;
  actionCount: number;
  completedCount: number;

  pendingActions: Email[];
  completedActions: Email[];

  markAsRead: (id: string) => void;
  markAsUnread: (id: string) => void;
  toggleRead: (id: string) => void;

  completeAction: (id: string) => void;
  undoAction: (id: string) => void;
  toggleAction: (id: string) => void;

  updateDraft: (id: string, text: string) => void;
  getDraft: (id: string) => string;
  resetDraft: (id: string) => void;

  updatePriority: (
    id: string,
    priority: Priority
  ) => void;

  getEmail: (id: string) => Email | undefined;
  searchEmails: (query: string) => Email[];

  resetDemo: () => void;
};

const EmailContext = createContext<
  EmailContextType | undefined
>(undefined);

function createInitialEmails(): Email[] {
  return sampleEmails.map((email) => ({
    ...email,
  }));
}

function createInitialDrafts(): Record<string, string> {
  const drafts: Record<string, string> = {};

  sampleEmails.forEach((email) => {
    drafts[email.id] = email.suggestedReply;
  });

  return drafts;
}

export function EmailProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [emails, setEmails] = useState<Email[]>(
    createInitialEmails
  );

  const [drafts, setDrafts] = useState<
    Record<string, string>
  >(createInitialDrafts);

  const [desktopDensity, setDesktopDensity] =
    useState<InboxDensity>("compact");

  const [mobileDensity, setMobileDensity] =
    useState<InboxDensity>("comfortable");

  const [briefingPeriod, setBriefingPeriod] =
    useState<BriefingPeriod>("All time");

  const [isHydrated, setIsHydrated] =
    useState(false);

  const [storageError, setStorageError] =
    useState<string | null>(null);

  const [storageAvailable, setStorageAvailable] =
    useState(false);

  const writeQueue = useRef<Promise<void>>(
    Promise.resolve()
  );

  // Restore the saved workspace once at startup.
  useEffect(() => {
    let active = true;

    async function restoreWorkspace() {
      try {
        const raw = await AsyncStorage.getItem(
          STORAGE_KEY
        );

        if (!active) return;

        if (raw) {
          const saved = JSON.parse(raw);

          if (!saved || saved.version !== 1) {
            throw new Error(
              "Unsupported workspace version"
            );
          }

          const restoredEmails =
            createInitialEmails().map((email) => {
              const state =
                saved.emailStates?.[email.id];

              if (!state) return email;

              return {
                ...email,
                isRead:
                  typeof state.isRead === "boolean"
                    ? state.isRead
                    : email.isRead,

                isCompleted:
                  email.needsReply &&
                  typeof state.isCompleted === "boolean"
                    ? state.isCompleted
                    : email.isCompleted,

                priority: isPriority(state.priority)
                  ? state.priority
                  : email.priority,
              };
            });

          const restoredDrafts =
            createInitialDrafts();

          for (const email of restoredEmails) {
            const draft = saved.drafts?.[email.id];

            if (typeof draft === "string") {
              restoredDrafts[email.id] = draft;
            }
          }

          setEmails(restoredEmails);
          setDrafts(restoredDrafts);

          if (isDensity(saved.desktopDensity)) {
            setDesktopDensity(saved.desktopDensity);
          }

          if (isDensity(saved.mobileDensity)) {
            setMobileDensity(saved.mobileDensity);
          }

          if (isPeriod(saved.briefingPeriod)) {
            setBriefingPeriod(saved.briefingPeriod);
          }
        }

        setStorageAvailable(true);
      } catch {
        if (active) {
          setStorageError(
            "Saved workspace could not be restored."
          );
        }
      } finally {
        if (active) {
          setIsHydrated(true);
        }
      }
    }

    void restoreWorkspace();

    return () => {
      active = false;
    };
  }, []);

  // Save changes only after restoration finishes.
  useEffect(() => {
    if (!isHydrated || !storageAvailable) return;

    const emailStates: Record<
      string,
      SavedEmailState
    > = {};

    for (const email of emails) {
      emailStates[email.id] = {
        isRead: email.isRead,
        isCompleted: email.isCompleted,
        priority: email.priority,
      };
    }

    const workspace: SavedWorkspace = {
      version: 1,
      emailStates,
      drafts,
      desktopDensity,
      mobileDensity,
      briefingPeriod,
    };

    const serialized = JSON.stringify(workspace);

    writeQueue.current = writeQueue.current
      .catch(() => undefined)
      .then(async () => {
        try {
          await AsyncStorage.setItem(
            STORAGE_KEY,
            serialized
          );

          setStorageError(null);
        } catch {
          setStorageError(
            "Workspace changes could not be saved."
          );
        }
      });
  }, [
    isHydrated,
    storageAvailable,
    emails,
    drafts,
    desktopDensity,
    mobileDensity,
    briefingPeriod,
  ]);

  const statistics = useMemo(() => {
    const pendingActions = emails.filter(
      (email) =>
        email.needsReply && !email.isCompleted
    );

    const completedActions = emails.filter(
      (email) =>
        email.needsReply && email.isCompleted
    );

    return {
      unreadCount: emails.filter(
        (email) => !email.isRead
      ).length,

      urgentCount: emails.filter(
        (email) => email.priority === "Urgent"
      ).length,

      importantCount: emails.filter(
        (email) => email.priority === "Important"
      ).length,

      lowCount: emails.filter(
        (email) => email.priority === "Low"
      ).length,

      actionCount: pendingActions.length,
      completedCount: completedActions.length,

      pendingActions,
      completedActions,
    };
  }, [emails]);

  function markAsRead(id: string) {
    setEmails((previous) =>
      previous.map((email) =>
        email.id === id
          ? { ...email, isRead: true }
          : email
      )
    );
  }

  function markAsUnread(id: string) {
    setEmails((previous) =>
      previous.map((email) =>
        email.id === id
          ? { ...email, isRead: false }
          : email
      )
    );
  }

  function toggleRead(id: string) {
    setEmails((previous) =>
      previous.map((email) =>
        email.id === id
          ? { ...email, isRead: !email.isRead }
          : email
      )
    );
  }

  function completeAction(id: string) {
    setEmails((previous) =>
      previous.map((email) =>
        email.id === id && email.needsReply
          ? { ...email, isCompleted: true }
          : email
      )
    );
  }

  function undoAction(id: string) {
    setEmails((previous) =>
      previous.map((email) =>
        email.id === id
          ? { ...email, isCompleted: false }
          : email
      )
    );
  }

  function toggleAction(id: string) {
    setEmails((previous) =>
      previous.map((email) =>
        email.id === id && email.needsReply
          ? {
              ...email,
              isCompleted: !email.isCompleted,
            }
          : email
      )
    );
  }

  function updateDraft(id: string, text: string) {
    setDrafts((previous) => ({
      ...previous,
      [id]: text,
    }));
  }

  function getDraft(id: string): string {
    return drafts[id] ?? "";
  }

  function resetDraft(id: string) {
    const email = emails.find(
      (item) => item.id === id
    );

    if (!email) return;

    setDrafts((previous) => ({
      ...previous,
      [id]: email.suggestedReply,
    }));
  }

  function updatePriority(
    id: string,
    priority: Priority
  ) {
    setEmails((previous) =>
      previous.map((email) =>
        email.id === id
          ? { ...email, priority }
          : email
      )
    );
  }

  function getEmail(id: string): Email | undefined {
    return emails.find(
      (email) => email.id === id
    );
  }

  function searchEmails(query: string): Email[] {
    const normalized = query.trim().toLowerCase();

    if (!normalized) return [];

    const terms = normalized.split(/\s+/);

    return emails.filter((email) => {
      const searchable = [
        email.sender,
        email.senderEmail,
        email.subject,
        email.preview,
        email.body,
        email.summary,
        email.action,
        email.priority,
      ]
        .join(" ")
        .toLowerCase();

      return terms.every((term) =>
        searchable.includes(term)
      );
    });
  }

  function resetDemo() {
    setEmails(createInitialEmails());
    setDrafts(createInitialDrafts());
    setDesktopDensity("compact");
    setMobileDensity("comfortable");
    setBriefingPeriod("All time");
    setStorageError(null);
    setStorageAvailable(true);
  }

  const value: EmailContextType = {
    emails,
    drafts,

    desktopDensity,
    mobileDensity,
    setDesktopDensity,
    setMobileDensity,

    isHydrated,
    storageError,
    briefingPeriod,
    setBriefingPeriod,

    ...statistics,

    markAsRead,
    markAsUnread,
    toggleRead,

    completeAction,
    undoAction,
    toggleAction,

    updateDraft,
    getDraft,
    resetDraft,

    updatePriority,

    getEmail,
    searchEmails,

    resetDemo,
  };

  return (
    <EmailContext.Provider value={value}>
      {children}
    </EmailContext.Provider>
  );
}

export function useEmails(): EmailContextType {
  const context = useContext(EmailContext);

  if (!context) {
    throw new Error(
      "useEmails must be used inside EmailProvider"
    );
  }

  return context;
}


