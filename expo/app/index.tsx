import AsyncStorage from "@react-native-async-storage/async-storage";
import { Asset } from "expo-asset";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
  type ViewInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { CountField } from "@/components/grid/CountField";
import { GridPhoto } from "@/components/grid/GridPhoto";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import {
  fitRect,
  LINE_COLORS,
  LINE_WIDTHS,
  lineColor,
  lineWidth,
  parseCount,
  squareRows,
  type LineColorId,
  type LineWidthId,
} from "@/lib/grid";
import { success, tick } from "@/lib/haptics";
import { pickerAvailable, pickPhotos } from "@/lib/picker";
import { saveAvailable, saveGridPhoto } from "@/lib/save";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

interface Photo {
  id: string;
  source: number | { uri: string };
  width: number;
  height: number;
}

const SAMPLE: Photo = { id: "ejemplo", source: require("../assets/ejemplo.jpg"), width: 1472, height: 1104 };
const SETTINGS_KEY = "cuadricula.ajustes";
const PANEL_WIDTH = 360;

let nextId = 0;

export default function GridScreen() {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const colors = useThemeColors();
  const toast = useToast();
  const wide = window.width >= 700 && window.width > window.height * 0.9;

  const [cols, setCols] = useState(4);
  const [rows, setRows] = useState(3);
  const [colorId, setColorId] = useState<LineColorId>("azul");
  const [widthId, setWidthId] = useState<LineWidthId>("media");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const photoRef = useRef<ViewInstance>(null);

  // The last grid comes back on the next visit; the screen draws with the defaults until it is read.
  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as { cols?: number; rows?: number; colorId?: string; widthId?: string };
        const c = parseCount(String(saved.cols ?? ""));
        const r = parseCount(String(saved.rows ?? ""));
        if (c) setCols(c);
        if (r) setRows(r);
        if (LINE_COLORS.some((l) => l.id === saved.colorId)) setColorId(saved.colorId as LineColorId);
        if (LINE_WIDTHS.some((l) => l.id === saved.widthId)) setWidthId(saved.widthId as LineWidthId);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ cols, rows, colorId, widthId })).catch(() => {});
  }, [loaded, cols, rows, colorId, widthId]);

  const isSample = photos.length === 0;
  const photo = photos.find((p) => p.id === currentId) ?? photos[0] ?? SAMPLE;
  const fitted = fitRect(photo.width, photo.height, box.width, box.height);
  const color = lineColor(colorId);
  const thickness = lineWidth(widthId);

  const onCanvasLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox({ width, height });
  };

  const addPhotos = async () => {
    const picked = await pickPhotos();
    if (picked.length === 0) return;
    const added = picked.map((p) => ({ id: `foto-${++nextId}`, source: { uri: p.uri }, width: p.width, height: p.height }));
    setPhotos((list) => [...list, ...added]);
    setCurrentId(added[0].id);
  };

  const removeCurrent = () => {
    if (isSample) return;
    const index = photos.findIndex((p) => p.id === photo.id);
    const removed = photo;
    const rest = photos.filter((p) => p.id !== removed.id);
    setPhotos(rest);
    setCurrentId(rest[Math.min(index, rest.length - 1)]?.id ?? null);
    toast.show({
      message: "Foto quitada",
      action: {
        label: "Deshacer",
        onPress: () => {
          setPhotos((list) => [...list.slice(0, index), removed, ...list.slice(index)]);
          setCurrentId(removed.id);
        },
      },
    });
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    const uri = typeof photo.source === "number" ? Asset.fromModule(photo.source).uri : photo.source.uri;
    const result = await saveGridPhoto({ viewRef: photoRef, uri, width: photo.width, height: photo.height, cols, rows, color, thickness, shownWidth: fitted.width });
    setSaving(false);
    if (result === "saved") {
      success();
      toast.show({ message: Platform.OS === "web" ? "Foto descargada" : "Guardada en la galería", symbol: "checkmark" });
    } else if (result === "denied") {
      toast.show({ message: "Sin permiso para guardar en la galería" });
    } else {
      toast.show({ message: "No se pudo guardar la foto" });
    }
  };

  const panel = (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        padding: space.margin,
        gap: space.group,
        paddingTop: (wide ? insets.top : 0) + space.margin,
        paddingRight: (wide ? insets.right : 0) + space.margin,
        paddingLeft: (wide ? 0 : insets.left) + space.margin,
        paddingBottom: insets.bottom + space.margin,
      }}
    >
      <View className="gap-item">
        <CountField label="Columnas" value={cols} onChange={setCols} />
        <CountField label="Filas" value={rows} onChange={setRows} />
        <Button
          variant="tinted"
          onPress={() => {
            tick();
            setRows(squareRows(cols, photo.width, photo.height));
          }}
        >
          Celdas cuadradas
        </Button>
      </View>

      <View className="gap-stack">
        <Text className="text-[13px] leading-[18px] text-muted-foreground">Grosor de la línea</Text>
        <SegmentedControl
          options={LINE_WIDTHS.map((w) => ({ label: w.label, value: w.id }))}
          value={widthId}
          onChange={setWidthId}
        />
      </View>

      <View className="gap-stack">
        <Text className="text-[13px] leading-[18px] text-muted-foreground">Color de la línea</Text>
        <View className="flex-row flex-wrap gap-stack">
          {LINE_COLORS.map((c) => {
            const selected = c.id === colorId;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="radio"
                accessibilityLabel={c.label}
                accessibilityState={{ selected }}
                onPress={() => {
                  tick();
                  setColorId(c.id);
                }}
                className="min-h-[48px] min-w-[48px] items-center justify-center active:opacity-70"
              >
                <View
                  className="items-center justify-center rounded-full"
                  style={{ width: 44, height: 44, borderWidth: 2, borderColor: selected ? colors.primary : "transparent" }}
                >
                  <View
                    className="rounded-full"
                    style={{ width: 30, height: 30, backgroundColor: c.value, borderWidth: 1, borderColor: colors.mutedForeground }}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="gap-item">
        {photos.length > 1 ? (
          <FlatList
            horizontal
            data={photos}
            keyExtractor={(p) => p.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: space.stack }}
            renderItem={({ item, index }) => {
              const selected = item.id === photo.id;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Foto ${index + 1} de ${photos.length}`}
                  accessibilityState={{ selected }}
                  onPress={() => setCurrentId(item.id)}
                  className="overflow-hidden rounded-control active:opacity-70"
                  style={{ width: 64, height: 64, borderWidth: 2, borderColor: selected ? colors.primary : "transparent" }}
                >
                  <Image source={item.source} contentFit="cover" style={{ flex: 1 }} />
                </Pressable>
              );
            }}
          />
        ) : undefined}
        {isSample ? (
          <Text className="text-[15px] leading-[20px] text-muted-foreground">
            Esta es una foto de ejemplo. Añade las tuyas para ponerles la cuadrícula.
          </Text>
        ) : undefined}
        <Pressable
          accessibilityRole="button"
          disabled={!pickerAvailable}
          onPress={addPhotos}
          className="min-h-[52px] flex-row items-center justify-center gap-stack rounded-control bg-primary px-4 active:bg-primary/90"
          style={{ opacity: pickerAvailable ? 1 : 0.5 }}
        >
          <SymbolView {...symbolProps("photo.on.rectangle")} size={20} tintColor={colors.primaryForeground} />
          <Text className="text-[17px] font-semibold leading-[22px] text-primary-foreground">Añadir fotos</Text>
        </Pressable>
        {pickerAvailable ? undefined : (
          <Text className="text-[13px] leading-[18px] text-muted-foreground">
            Esta instalación todavía no puede abrir tus fotos. Actualiza la app para cargarlas.
          </Text>
        )}
        <Button variant="tinted" disabled={!saveAvailable || saving} onPress={save} style={{ opacity: saveAvailable ? 1 : 0.5 }}>
          {saving ? "Guardando…" : "Guardar en la galería"}
        </Button>
        {saveAvailable ? undefined : (
          <Text className="text-[13px] leading-[18px] text-muted-foreground">
            Esta instalación todavía no puede guardar en la galería. Actualiza la app para usarlo.
          </Text>
        )}
        {isSample ? undefined : (
          <Button variant="ghost" onPress={removeCurrent}>
            Quitar esta foto
          </Button>
        )}
      </View>
    </ScrollView>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      className="bg-background"
    >
      <View className="flex-1" style={{ flexDirection: wide ? "row" : "column" }}>
        <View
          className="flex-1"
          style={{
            paddingTop: insets.top + space.inset,
            paddingLeft: insets.left + space.inset,
            paddingRight: (wide ? 0 : insets.right) + space.inset,
            paddingBottom: (wide ? insets.bottom : 0) + space.inset,
          }}
        >
          <View className="flex-1 items-center justify-center" onLayout={onCanvasLayout}>
            {fitted.width > 0 ? (
              <GridPhoto
                ref={photoRef}
                source={photo.source}
                width={fitted.width}
                height={fitted.height}
                cols={cols}
                rows={rows}
                color={color}
                thickness={thickness}
              />
            ) : undefined}
          </View>
        </View>
        <View className="bg-card" style={wide ? { width: PANEL_WIDTH + insets.right } : { maxHeight: window.height * 0.48 }}>
          {panel}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
