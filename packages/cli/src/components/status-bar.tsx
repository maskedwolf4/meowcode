import { TextAttributes } from "@opentui/core";
import { useTheme } from "../providers/theme";
import { usePromptConfig } from "../providers/prompt-config";
import { useAttachments } from "../providers/attachments";
import { Mode } from "@meowcode/shared";
import { formatFileSize } from "../lib/file-reader";

export function StatusBar() {
  const { mode, model } = usePromptConfig();
  const { attachments } = useAttachments();
  const { colors } = useTheme();

  return (
    <box flexDirection="row" gap={1}>
      
      <text fg={mode === Mode.PLAN ? colors.planMode : colors.primary}>
        {mode === Mode.PLAN ? "Plan" : "Build"}
      </text>

      <text attributes={TextAttributes.DIM} fg={colors.dimSeparator}>
        ›
      </text>
      <text>{model}</text>

      {attachments.length > 0 && (
        <>
          <text attributes={TextAttributes.DIM} fg={colors.dimSeparator}>
            ›
          </text>
          <text fg={colors.info}>
            📎 {attachments.length} file{attachments.length > 1 ? "s" : ""}
          </text>
        </>
      )}
    </box>
  );
};
