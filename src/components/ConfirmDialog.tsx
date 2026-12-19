import { createContext, useContext, useState, type ReactNode } from "react";
import { Button } from "./Button";
import { useLanguage } from "../i18n";

interface ConfirmationRequest {
  message: string;
  resolve: (confirmed: boolean) => void;
}

interface ConfirmationContextValue {
  confirm: (message: string) => Promise<boolean>;
}

const ConfirmationContext = createContext<ConfirmationContextValue | null>(null);

export function ConfirmationProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<ConfirmationRequest | null>(null);
  const { t } = useLanguage();

  function confirm(message: string): Promise<boolean> {
    return new Promise(resolve => setRequest({ message, resolve }));
  }

  function close(confirmed: boolean) {
    request?.resolve(confirmed);
    setRequest(null);
  }

  return <ConfirmationContext.Provider value={{ confirm }}>
    {children}
    {request && <div className="confirmation-overlay" role="presentation">
      <dialog className="confirmation-dialog" open aria-labelledby="confirmation-title">
        <h2 id="confirmation-title">{t.dialogs.confirmation}</h2>
        <p>{request.message}</p>
        <div className="actions">
          <Button type="button" variant="secondary" onClick={() => close(false)}>{t.actions.cancel}</Button>
          <Button type="button" variant="danger" onClick={() => close(true)}>{t.actions.confirm}</Button>
        </div>
      </dialog>
    </div>}
  </ConfirmationContext.Provider>;
}

export function useConfirmDialog(): ConfirmationContextValue {
  const context = useContext(ConfirmationContext);
  if (!context) throw new Error("useConfirmDialog must be used within ConfirmationProvider");
  return context;
}
