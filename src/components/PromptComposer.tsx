import { FormEvent, KeyboardEvent, useState } from "react";
import { ArrowUp } from "lucide-react";

interface PromptComposerProps {
  placeholder?: string;
}

export function PromptComposer({ placeholder = "메시지 HCI에게 보내기" }: PromptComposerProps) {
  const [value, setValue] = useState("");
  const [showModal, setShowModal] = useState(false);

  function submitPrompt(event?: FormEvent) {
    event?.preventDefault();
    setShowModal(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitPrompt();
    }
  }

  return (
    <>
      <form onSubmit={submitPrompt} className="composer">
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder={placeholder}
          className="composer-input"
        />
        <button type="submit" className="composer-send-button" aria-label="Send prompt">
          <ArrowUp className="h-5 w-5" />
        </button>
      </form>

      {showModal ? (
        <div className="modal-backdrop" role="presentation">
          <div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="not-implemented-title">
            <h2 id="not-implemented-title">아직 구현되지 않았습니다.</h2>
            <p>현재 화면은 최근 대화와 입력 UI만 보여주며, 실제 메시지 전송은 아직 연결되어 있지 않습니다.</p>
            <button type="button" className="primary-button" onClick={() => setShowModal(false)}>
              확인
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
