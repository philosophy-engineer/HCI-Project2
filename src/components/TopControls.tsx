import { Moon, ScrollText, Sun, FileText } from "lucide-react";
import type { PreviewMode } from "../types/ui";

interface TopControlsProps {
  theme: "light" | "dark";
  previewMode: PreviewMode;
  onToggleTheme: () => void;
  onPreviewModeChange: (mode: PreviewMode) => void;
}

export function TopControls({
  theme,
  previewMode,
  onToggleTheme,
  onPreviewModeChange,
}: TopControlsProps) {
  return (
    <div className="top-controls">
      <button type="button" className="top-icon-button" onClick={onToggleTheme} aria-label="Toggle color mode">
        {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        <span>{theme === "light" ? "Dark" : "Light"}</span>
      </button>

      <div className="mode-toggle" aria-label="Preview reading mode">
        <button
          type="button"
          className={previewMode === "scroll" ? "active" : ""}
          onClick={() => onPreviewModeChange("scroll")}
        >
          <ScrollText className="h-4 w-4" />
          연속스크롤
        </button>
        <button
          type="button"
          className={previewMode === "page" ? "active" : ""}
          onClick={() => onPreviewModeChange("page")}
        >
          <FileText className="h-4 w-4" />
          페이지
        </button>
      </div>
    </div>
  );
}
