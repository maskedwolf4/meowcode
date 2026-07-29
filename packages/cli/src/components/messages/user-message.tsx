import { Mode, type ModeType } from "@meowcode/shared";
import { TextAttributes } from "@opentui/core";
import { EmptyBorder } from "../border";
import { useTheme } from "../../providers/theme";

type Props = {
  message: string;
  mode: ModeType;
  attachments?: { name: string; kind: string }[];
};

export function UserMessage({ message, mode, attachments }: Props) {
  const { colors } = useTheme();

  // Strip the <attached_file> XML tags from display text
  const displayMessage = message.replace(
    /<attached_file[^>]*>[\s\S]*?<\/attached_file>\s*/g,
    "",
  ).trim();

  return (
    <box width="100%" alignItems="center">
      <box
        border={["left"]}
        borderColor={mode === Mode.PLAN ? colors.planMode : colors.primary}        width="100%"
        customBorderChars={{
          ...EmptyBorder,
          vertical: "┃",
          bottomLeft: "╹",
        }}
      >
        <box
          justifyContent="center"
          paddingX={2}
          paddingY={1}
          backgroundColor={colors.surface}
          width="100%"
          gap={0}
        >
          {attachments && attachments.length > 0 && (
            <box flexDirection="row" gap={1} flexWrap="wrap" marginBottom={1}>
              {attachments.map((a, i) => {
                const icon = a.kind === "image" ? "🖼️" : a.kind === "pdf" ? "📄" : "📝";
                return (
                  <text key={i} fg={colors.info} attributes={TextAttributes.DIM}>
                    {icon} {a.name}
                  </text>
                );
              })}
            </box>
          )}
          <text>{displayMessage || message}</text>
        </box>
      </box>
    </box>
  );
};
