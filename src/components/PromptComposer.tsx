import { FormEvent, KeyboardEvent, useState } from "react";
import { ArrowUp } from "lucide-react";

interface PromptComposerProps {
  placeholder?: string;
  disabled?: boolean;
  onSubmitPrompt: (text: string) => void;
}

export function PromptComposer({
  placeholder = "메시지 HCI에게 보내기",
  disabled = false,
  onSubmitPrompt,
}: PromptComposerProps) {
  const [value, setValue] = useState("");

  function submitPrompt(event?: FormEvent) {
    event?.preventDefault();
    if (disabled) {
      return;
    }

    const trimmedValue = value.trim();
    if (!trimmedValue) {
      return;
    }

    onSubmitPrompt(trimmedValue);
    setValue("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (disabled) {
        return;
      }
      submitPrompt();
    }
  }

  return (
    <form onSubmit={submitPrompt} className="composer">
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
        placeholder={placeholder}
        className="composer-input"
      />
      <button
        type="submit"
        className="composer-send-button"
        aria-label="Send prompt"
        disabled={disabled || !value.trim()}
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </form>
  );
}
