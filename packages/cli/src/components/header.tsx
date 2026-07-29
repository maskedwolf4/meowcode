import { useTheme } from "../providers/theme";

const CAT_ART = [
  "    /\\_/\\   ",
  "   ( o.o )  ",
  "    > ^ <   ",
  "   /|   |\\  ",
  "  (_|   |_) ",
];

export function Header() {
  const { colors } = useTheme();

  return (
    <box justifyContent="center" alignItems="center" gap={1}>
      <box flexDirection="column" alignItems="center">
        {CAT_ART.map((line, i) => (
          <text key={i} fg={colors.primary}>
            {line}
          </text>
        ))}
      </box>
      <box flexDirection="row" justifyContent="center" gap={0.5} alignItems="center">
        <ascii-font font="tiny" text="Meow" color="blue" />
        <ascii-font font="tiny" text="Code" />
      </box>
    </box>
  );
};
