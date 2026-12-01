import { Image, View, type ImageSourcePropType } from "react-native";
import type { Icon as Glyph } from "phosphor-react-native";
import { ReceiptIcon } from "phosphor-react-native/src/icons/Receipt";
import { TaxiIcon } from "phosphor-react-native/src/icons/Taxi";
import { CoffeeIcon } from "phosphor-react-native/src/icons/Coffee";
import { ArrowDownLeftIcon } from "phosphor-react-native/src/icons/ArrowDownLeft";
import { RobotIcon } from "phosphor-react-native/src/icons/Robot";
import { TShirtIcon } from "phosphor-react-native/src/icons/TShirt";
import { ForkKnifeIcon } from "phosphor-react-native/src/icons/ForkKnife";
import { XLogoIcon } from "phosphor-react-native/src/icons/XLogo";
import { PhoneIcon } from "phosphor-react-native/src/icons/Phone";
import { GraduationCapIcon } from "phosphor-react-native/src/icons/GraduationCap";
import { Icon } from "@/src/components/ui/Icon";

const marks: Record<string, { image: ImageSourcePropType } | { glyph: Glyph }> =
  {
    General: { glyph: ReceiptIcon },
    OpenAI: { image: require("@/src/assets/brands/openai.png") },
    Claude: { image: require("@/src/assets/brands/claude.png") },
    Taxi: { glyph: TaxiIcon },
    Coffee: { glyph: CoffeeIcon },
    Google: { image: require("@/src/assets/brands/google.png") },
    OpenBot: { image: require("@/src/assets/brands/openbot.png") },
    GrokBot: { glyph: XLogoIcon },
    "Phone bill": { glyph: PhoneIcon },
    "School fee": { glyph: GraduationCapIcon },
    Bot: { glyph: RobotIcon },
    Shirt: { glyph: TShirtIcon },
    Food: { glyph: ForkKnifeIcon },
  };
export const transactionIcons = Object.keys(marks);

export function TransactionIcon({
  name,
  inflow = false,
}: {
  name: string;
  inflow?: boolean;
}) {
  const mark = inflow
    ? { glyph: ArrowDownLeftIcon }
    : (Object.hasOwn(marks, name) ? marks[name] : marks.General);
  return (
    <View
      aria-hidden
      className="size-control items-center justify-center rounded-inner bg-text/10"
    >
      {"image" in mark ? (
        <Image
          source={mark.image}
          resizeMode="contain"
          className="size-6 rounded-inner"
        />
      ) : (
        <Icon
          glyph={mark.glyph}
          weight={inflow ? "duotone" : "fill"}
          size={21}
        />
      )}
    </View>
  );
}
