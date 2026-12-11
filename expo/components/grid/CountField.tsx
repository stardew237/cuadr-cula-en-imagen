import { useEffect, useState } from "react";
import { Platform, Pressable, View } from "react-native";

import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { clampCount, MAX_COUNT, MIN_COUNT, parseCount } from "@/lib/grid";

interface CountFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

const mono = Platform.select({ ios: "Menlo", default: "monospace" });

/** A count the person can type or step: the label, minus, the figure, plus. */
export function CountField({ label, value, onChange }: CountFieldProps) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    // Keep what is being typed (an empty field mid-edit) unless the value really changed elsewhere.
    setText((current) => (parseCount(current) === value ? current : String(value)));
  }, [value]);

  const step = (by: number) => {
    const next = clampCount(value + by);
    if (next === value) return;
    tick();
    onChange(next);
  };

  const button = (by: 1 | -1) => {
    const off = by > 0 ? value >= MAX_COUNT : value <= MIN_COUNT;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={by > 0 ? `Más ${label.toLowerCase()}` : `Menos ${label.toLowerCase()}`}
        disabled={off}
        onPress={() => step(by)}
        className="min-h-[52px] min-w-[52px] items-center justify-center rounded-control bg-secondary active:bg-border"
        style={{ opacity: off ? 0.4 : 1 }}
      >
        <Text className="text-[26px] leading-[30px] text-foreground">{by > 0 ? "+" : "−"}</Text>
      </Pressable>
    );
  };

  return (
    <View className="flex-row items-center gap-stack">
      <Text className="flex-1 text-[17px] leading-[22px]">{label}</Text>
      {button(-1)}
      <Input
        accessibilityLabel={label}
        value={text}
        onChangeText={(next) => {
          setText(next.replace(/\D/g, ""));
          const parsed = parseCount(next);
          if (parsed != null && parsed !== value) onChange(parsed);
        }}
        onBlur={() => setText(String(value))}
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={2}
        selectTextOnFocus
        className="min-h-[52px] w-[72px] px-0 py-0 text-center text-[28px] font-semibold"
        style={{ fontFamily: mono, fontVariant: ["tabular-nums"] }}
      />
      {button(1)}
    </View>
  );
}
