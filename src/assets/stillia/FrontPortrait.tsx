import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Path,
} from "react-native-svg";
import { useId } from "react";
import type { RunwayMood } from "@/src/lib/runway";
import { Paint, eyelidCrease, ink, sclera } from "./portrait";

// Coordinates describe the left eye from its outer corner toward the nose.
const faces = {
  Crying: {
    upper: "M-18 2Q-3 -11 16 2",
    lower: "Q0 9 -18 2Z",
    brow: "M-17 -14Q0 -17 15 -28Q17 -24 14 -21Q0 -10 -16 -12Z",
    mouth:
      "M89 138Q100 122 111 138Q110 142 105 139Q99 135 95 140Q91 143 89 138Z",
  },
  Mad: {
    upper: "M-18 -4Q-2 -7 16 2",
    lower: "Q3 14 -9 7Q-16 4 -18 -4Z",
    brow: "M-18 -20Q-5 -20 16 -10L16 -5Q-3 -12 -16 -16Z",
    mouth: "M89 137Q97 128 110 134L110 137Q99 134 91 139Z",
  },
  Indifferent: {
    upper: "M-18 -1Q-3 -2 16 -1",
    lower: "Q7 9 -5 8Q-13 7 -18 -1Z",
    brow: "M-17 -16Q0 -19 15 -16L15 -13Q-1 -15 -16 -13Z",
    mouth: "M91 135Q101 136 109 134Q109 137 106 137Q97 139 91 137Z",
  },
  Happy: {
    upper: "M-18 1Q-5 -17 11 -7Q15 -4 16 1",
    lower: "Q7 13 -5 10Q-14 8 -18 1Z",
    brow: "M-17 -18Q-4 -30 13 -22L15 -19Q-1 -24 -15 -15Z",
    mouth: "M86 131Q100 139 115 130Q111 145 100 145Q91 143 86 131Z",
  },
} as const;

function Eye({ mood, right }: { mood: RunwayMood; right?: boolean }) {
  const clip = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { upper, lower, brow } = faces[mood];
  const lid = upper + lower;
  return (
    <G
      transform={right ? "translate(128 101) scale(-1 1)" : "translate(72 101)"}
    >
      <Defs>
        <ClipPath id={clip}>
          <Path d={lid} />
        </ClipPath>
      </Defs>
      <Path d={lid} fill={sclera} />
      <G clipPath={`url(#${clip})`}>
        <Ellipse cx={0} cy={0} rx={8.5} ry={11} fill="url(#iris)" />
        <Circle cx={right ? 2 : -2} cy={-3} r={2} fill={sclera} />
      </G>
      <Path
        d={upper}
        fill="none"
        stroke={ink}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path d="M-18 1Q-22 -1 -23 -5Q-19 -2 -15 -3Z" fill={ink} />
      <Path d={brow} fill={ink} />
      {mood === "Crying" && (
        <G fill={sclera} stroke={eyelidCrease} strokeWidth={0.8}>
          <Path d="M-13 5Q-9 7 -8 5C-8 12 -10 15 -10 20C-10 24 -15 24 -15 20C-15 16 -12 13 -13 5Z" />
          <Ellipse cx={-13} cy={28} rx={2.3} ry={3.5} />
        </G>
      )}
    </G>
  );
}

export function FrontPortrait({ mood }: { mood: RunwayMood }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 200 203"
      accessibilityRole="image"
      accessibilityLabel={`Stillia · ${mood}`}
    >
      <Paint />
      <Path
        fill="url(#hair)"
        d="M105 15C139 3 175 30 178 68C179 93 190 111 187 135C185 158 192 167 198 174Q184 173 177 165Q183 184 170 190C149 200 56 201 28 190Q11 183 14 171Q8 176 2 175C13 162 12 147 13 132C10 108 20 89 23 68C24 41 45 18 73 14Q89 7 105 15Z"
      />
      <Path
        fill="url(#ribbon)"
        d="M26 98C29 132 7 148 13 174Q24 168 28 150Q22 177 32 188Q16 183 17 170C12 149 20 133 26 98ZM169 96C166 128 186 143 181 166Q177 181 185 183C169 182 165 169 170 154Q173 141 169 130Z"
      />
      <Path
        fill="url(#neck)"
        d="M81 147Q85 166 76 172C67 177 47 176 37 187Q99 214 163 187C151 176 133 177 124 172Q115 164 119 147Z"
      />
      <Path
        fill={ink}
        d="M33 185Q41 178 48 185Q54 177 64 186Q72 180 80 190Q91 184 100 193Q109 185 119 190Q128 181 137 186Q148 178 155 185Q162 180 169 185Q150 201 100 202Q48 201 33 185Z"
      />
      <Path
        fill="url(#complexion)"
        d="M42 78C43 49 64 30 99 31C137 29 158 51 158 82L156 110C154 129 140 146 119 158Q99 171 81 158C59 146 45 130 43 110Z"
      />
      <Ellipse cx="63" cy="118" rx="14" ry="8" fill="url(#blush)" />
      <Ellipse cx="137" cy="118" rx="14" ry="8" fill="url(#blush)" />
      <Eye mood={mood} />
      <Eye mood={mood} right />
      <Path
        d="M97 120Q101 117 104 119Q104 122 100 123Z"
        fill={eyelidCrease}
        opacity={0.42}
      />
      <Path d={faces[mood].mouth} fill={eyelidCrease} />
      <Path
        fill="url(#hair)"
        d="M111 30C103 43 94 56 77 65C61 74 46 82 42 100C38 119 45 133 57 141C44 138 35 126 34 113C31 132 37 147 48 155C28 150 21 131 25 110C31 84 23 77 31 55C40 26 71 10 101 16Q126 5 150 24C171 40 175 63 172 86C168 109 182 129 161 149Q169 133 160 116Q162 136 150 143C156 129 150 110 153 97C156 75 142 64 131 54Q116 42 111 30Z"
      />
      <Path
        fill="url(#ribbon)"
        d="M29 78Q26 38 65 23C82 16 96 17 105 20C78 20 62 38 48 54Q38 68 29 78ZM36 99C41 76 60 65 79 49Q95 35 103 24Q98 47 75 60C55 72 43 84 36 99ZM116 23C145 15 170 49 168 74C161 53 146 46 135 36Q124 25 116 23Z"
      />
      <Path
        fill="url(#hair)"
        d="M102 18C81 1 56 9 44 23C54 3 86 -4 106 14Z M108 31C106 53 94 59 96 77C89 63 99 49 108 31Z"
      />
    </Svg>
  );
}
