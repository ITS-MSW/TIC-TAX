import { useId, type PropsWithChildren } from "react";
import Animated, {
  useAnimatedProps,
  type SharedValue,
} from "react-native-reanimated";
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Mask,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import type { RunwayMood } from "@/src/lib/runway";
import { Paint, ink, sclera, eyelidCrease } from "./portrait";

// The master eye runs from the outer lash at (349, 620) to the inner corner at (535, 635).
const expressions = {
  Indifferent: {
    lid: 0,
    brow: 0,
    mouth:
      "M558 819C573 812 604 812 620 818Q625 822 619 822Q588 824 560 822Q556 821 558 819Z",
  },
  Happy: {
    lid: -14,
    brow: -3,
    mouth:
      "M549 811C572 825 604 826 633 806C626 829 603 842 583 839C568 837 554 826 549 811Z",
  },
  Mad: {
    lid: 13,
    brow: 13,
    mouth:
      "M554 829C576 811 603 809 625 821Q631 829 623 827C597 821 579 823 558 834Q553 834 554 829Z",
  },
  Crying: {
    lid: 8,
    brow: -13,
    mouth:
      "M549 833C560 822 569 808 580 811Q589 815 596 812C607 807 619 817 631 833Q631 840 623 836C610 829 604 825 597 827Q588 832 579 827Q570 825 555 838Q548 839 549 833Z",
  },
} as const;

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedPath = Animated.createAnimatedComponent(Path);

function BlinkingEye({
  blink,
  children,
}: PropsWithChildren<{ blink: SharedValue<number> }>) {
  const open = useAnimatedProps(() => ({ opacity: 1 - blink.get() }));
  const closed = useAnimatedProps(() => ({ opacity: blink.get() }));
  return (
    <>
      <AnimatedG animatedProps={open}>{children}</AnimatedG>
      <AnimatedPath
        animatedProps={closed}
        fill={ink}
        d="M310 617Q331 633 348 628C397 653 473 664 534 632C496 665 421 673 356 646L345 654L347 642Q327 639 310 617Z M380 650L374 661L389 654Z M409 656L406 667L417 659Z"
      />
    </>
  );
}

function FrontEye({
  mood,
  right = false,
  blink,
}: {
  mood: RunwayMood;
  right?: boolean;
  blink?: SharedValue<number>;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { lid, brow } = expressions[mood];
  const inner = mood === "Mad" ? 16 : 0;
  const upper = `M349 619C389 ${603 + lid} 482 ${592 + lid} 535 ${635 + inner}`;
  const opening = upper + "C532 664 496 682 452 681C409 684 370 665 349 619Z";
  const eye = (
    <>
      <Path d={opening} fill={sclera} />
      <G clipPath={`url(#${id})`}>
        <Circle cx={460} cy={625} r={51.5} fill="url(#iris)" />
        <Path
          fill={ink}
          opacity={0.09}
          d={`M339 581Q451 ${537 + lid} 547 ${619 + inner}L542 ${651 + inner}Q454 ${601 + lid} 341 633Z`}
        />
      </G>
      <Path
        fill={ink}
        d={`M294 597Q317 609 342 597Q333 590 329 578Q346 591 367 590C418 ${578 + lid} 489 ${582 + lid} 520 ${612 + inner}Q531 ${625 + inner} 536 ${636 + inner}C477 ${596 + lid} 401 ${600 + lid} 355 621C373 661 404 681 451 680Q414 687 382 667L368 677L374 665Q350 648 337 624Q315 619 294 597Z M407 675L400 689L413 678Z M440 679L438 693L448 680Z`}
      />
    </>
  );
  return (
    <G transform={right ? "translate(1175 0) scale(-1 1)" : undefined}>
      <Defs>
        <ClipPath id={id}>
          <Path d={opening} />
        </ClipPath>
      </Defs>
      <Path
        fill={ink}
        transform={`rotate(${brow} 449 511)`}
        d="M367 523C391 503 442 493 486 505C507 510 521 518 521 523C520 527 513 526 505 524C474 519 438 516 403 520L367 526Z"
      />
      <Path
        fill={eyelidCrease}
        opacity={0.84}
        d={`M359 ${588 + lid}C408 ${552 + lid} 489 ${554 + lid} 529 ${609 + inner}C485 ${565 + lid} 418 ${558 + lid} 359 ${588 + lid}Z`}
      />
      {blink ? <BlinkingEye blink={blink}>{eye}</BlinkingEye> : eye}
      {mood === "Crying" && (
        <G fill={sclera} stroke={eyelidCrease} strokeWidth={2}>
          <Path d="M383 668Q391 676 403 676C402 692 393 703 395 720Q397 736 387 737C375 737 378 723 381 713Q389 689 383 668Z" />
          <Ellipse cx={387} cy={756} rx={5} ry={8} />
        </G>
      )}
    </G>
  );
}

function Hair() {
  return (
    <G>
      {/* The off-center part, crown loop and single long forelock define this view. */}
      <Path
        fill="url(#hair)"
        d="M239 212C323 151 440 66 526 58C582 52 629 63 655 102Q664 94 677 90C745 67 814 117 885 196C939 250 962 303 974 357C1029 412 1059 468 1042 529C1100 618 1079 675 1044 718C1078 649 1057 584 1018 535C1041 642 1047 755 978 823C946 843 930 873 946 915C918 878 905 837 920 795C896 838 886 876 906 910C858 855 855 790 870 730C826 749 811 820 718 801C774 812 814 752 820 680C831 611 805 552 778 500C763 471 753 443 752 409C735 350 670 291 612 311C593 300 563 303 538 314C525 363 527 422 545 479C562 531 567 573 532 624C551 572 542 521 519 477C502 439 496 409 493 378C472 464 427 519 367 580C350 611 340 679 356 736C372 777 413 805 455 799C411 813 359 792 326 732C316 779 292 820 245 857C276 818 291 763 289 722L287 661C246 635 221 663 221 695C218 730 242 758 280 775C250 831 208 876 170 929C191 880 202 841 197 819C169 899 104 946 67 993C121 901 142 852 133 824C86 787 77 738 84 702C47 763 68 840 120 880C22 832 -1 727 49 601C72 541 107 483 141 440C150 338 192 268 239 212Z"
      />
      <Path
        fill="url(#hair)"
        d="M237 214C268 101 385 8 527 7C600 6 667 29 677 90L656 104C628 41 568 25 510 30C395 37 297 103 251 206Z M264 188C194 249 105 335 80 416Q61 487 86 539C31 464 54 377 116 304Q179 242 264 188Z M952 273C1024 346 1069 426 1044 523Q1047 409 963 319Z M535 476C573 553 589 677 495 730C589 692 579 556 535 476Z M777 330C794 425 757 530 686 576C741 517 757 439 752 406Z"
      />
      <Path
        fill="url(#ribbon)"
        d="M140 443C274 395 361 190 488 134C564 100 625 128 638 210C606 138 551 147 491 187C413 244 392 361 322 431Q362 372 387 316C318 402 244 423 140 443Z M643 185C707 118 777 139 838 168C908 204 956 281 969 330Q914 259 848 234C766 149 703 141 643 185Z"
      />
      <Path
        fill="url(#ribbon)"
        d="M24 739C38 628 111 553 211 500C294 456 368 407 414 351C377 425 314 484 237 529C150 585 100 640 84 703C61 750 54 805 75 839C46 809 26 773 24 739Z"
      />
      <Path
        fill="url(#ribbon)"
        d="M123 752C126 632 257 574 362 498C436 441 469 363 493 289C511 239 549 222 576 231C604 238 614 258 616 281C622 243 648 208 693 207C754 202 808 251 843 293C786 253 752 236 707 240C663 244 632 270 613 310C590 299 558 304 538 316C524 370 530 436 545 485C518 447 501 411 493 378C457 508 393 567 318 605C236 644 157 671 123 752Z M776 326C813 432 895 476 965 550C1028 617 1035 735 957 810C1050 748 1053 635 1007 541C977 467 900 398 843 336Q798 284 774 264Q788 293 776 326Z"
      />
    </G>
  );
}

export const stilliaShirt = "#392548";

function Sunglasses({ lifted }: { lifted: boolean }) {
  return (
    <G transform={lifted ? "translate(18 -340) rotate(-6 588 640)" : undefined}>
      <Defs>
        <LinearGradient id="stillia-lens" x1="0%" y1="0%" x2="85%" y2="100%">
          <Stop stopColor="#533b67" />
          <Stop offset=".42" stopColor="#302637" />
          <Stop offset="1" stopColor="#211a2b" />
        </LinearGradient>
      </Defs>
      <Path
        d="M276 610L330 632 M548 627Q586 594 626 627 M844 632L892 606"
        stroke={ink}
        strokeWidth={17}
        strokeLinecap="round"
        fill="none"
      />
      {[441, 733].map((cx) => (
        <G key={cx}>
          <Circle
            cx={cx}
            cy={638}
            r={113}
            fill="url(#stillia-lens)"
            stroke={ink}
            strokeWidth={15}
          />
          <Path
            d={`M${cx - 82} 599Q${cx - 57} 551 ${cx - 13} 549`}
            fill="none"
            stroke="#a790b7"
            strokeOpacity={0.64}
            strokeWidth={8}
            strokeLinecap="round"
          />
        </G>
      ))}
    </G>
  );
}

export function FrontPortrait({
  mood,
  fadeBottom = false,
  blink,
  poster,
}: {
  mood: RunwayMood;
  fadeBottom?: boolean;
  poster?: { width: number; height: number; lifted: boolean; circle?: boolean };
  blink?: SharedValue<number>;
}) {
  const fadeId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fadeGradientId = `${fadeId}gradient`;
  // Keep the neckline at the bottom and let both shoulders reach the screen edges.
  const frameWidth = poster
    ? Math.max(1380, (1550 * poster.width) / poster.height)
    : 1122;
  const frameHeight = poster
    ? (frameWidth * poster.height) / poster.width
    : 1402;
  const left = (1122 - frameWidth) / 2;
  const right = 1122 - left;
  const artwork = (
    <G mask={fadeBottom ? `url(#${fadeId})` : undefined}>
      <Path
        fill="url(#hair)"
        d="M0 1335C40 1274 59 1229 41 1155C40 1103 67 1001 112 917C137 855 150 790 140 715C128 634 172 473 250 352C326 232 457 182 586 185C800 156 954 348 984 531C1003 655 976 732 978 825C990 897 1062 954 1090 1041C1111 1099 1086 1155 1085 1158C1111 1203 1143 1245 1144 1283L1135 1412H-6Z"
      />
      <Path
        fill="url(#ribbon)"
        d="M0 1137C76 1002 147 930 249 837C296 794 312 748 321 712C332 808 258 866 199 945C101 1074 81 1170 113 1271C129 1320 151 1368 130 1402H99C104 1300 40 1252 35 1162C29 1117 42 1087 56 1057L0 1152Z M139 1179C147 1079 225 1030 284 967C235 1055 244 1104 191 1164L153 1274Z M837 731C861 832 930 876 967 960C1010 1066 978 1146 1033 1237C977 1178 936 1138 900 1077C837 972 805 882 837 731Z M998 942C1070 1024 1101 1096 1085 1159C1071 1133 1052 1108 1027 1083C1046 1029 1019 983 998 942Z M984 1115C1064 1171 1121 1275 1106 1402H1080C1064 1285 1043 1226 984 1115Z"
      />
      <Path
        fill="url(#neck)"
        d="M449 865C467 944 477 1031 433 1094C397 1143 325 1161 257 1170C193 1178 160 1224 148 1312L145 1403H984L968 1299C955 1227 916 1186 849 1172C766 1155 724 1132 700 1083C679 1034 687 954 705 867Z"
      />
      <Path
        fill="#ce9eb6"
        d="M453 883C474 927 529 980 572 995C606 1009 662 954 695 930L705 875Z"
      />
      <Path
        fill="#d7a7ba"
        d="M283 1173C380 1169 469 1196 531 1243Q403 1189 283 1173Z M635 1237C682 1202 763 1182 832 1179Q724 1205 635 1237Z"
      />
      <Path
        fill="url(#hair)"
        d="M142 1404L150 1310Q173 1285 206 1303C227 1249 306 1251 351 1318C406 1291 447 1326 451 1376Q476 1360 503 1376C532 1335 599 1333 627 1378Q660 1355 693 1376C709 1328 750 1307 790 1318C819 1251 893 1248 927 1297Q951 1279 970 1300L992 1404Z"
      />
      <Path
        fill="url(#ribbon)"
        d="M283 1333C346 1308 396 1345 420 1402H384Q354 1358 283 1333Z M749 1402C773 1348 814 1317 863 1329Q821 1351 810 1402Z"
      />
      <Path
        fill="url(#complexion)"
        d="M286 564C290 433 408 279 565 267C718 244 840 388 864 550C879 648 834 771 786 837C752 882 687 917 627 938C598 948 575 947 550 941C480 919 413 879 382 841C320 773 277 672 286 564Z"
      />
      <G fill="url(#complexion)">
        <Path d="M320 675C281 640 233 640 223 669C210 714 243 762 290 781Q316 789 341 783Z" />
      </G>
      <G fill="#e9acb9">
        <Path d="M303 710Q280 675 252 673C226 674 249 734 282 748L309 751Z" />
      </G>
      <Ellipse cx={430} cy={726} rx={105} ry={92} fill="url(#blush)" />
      <Ellipse cx={746} cy={725} rx={96} ry={88} fill="url(#blush)" />
      <Path
        fill="#efadb5"
        d="M571 733C578 728 606 728 612 732Q619 737 598 757Q592 763 587 758Q565 740 571 733Z"
      />
      <Path fill="#c67894" d={expressions[mood].mouth} />
      <Hair />
      <Path
        fill="url(#complexion)"
        d="M872 658C899 639 920 649 925 672C932 702 910 749 868 771C864 745 867 690 872 658Z"
      />
      <Path
        fill="#e9acb9"
        d="M869 687Q888 668 901 674C915 683 898 727 866 743Z"
      />
      <Path
        fill="url(#ribbon)"
        d="M288 660C292 713 292 753 274 793C240 860 147 935 114 1024C133 948 160 896 203 849C255 796 281 754 288 660Z M831 732C845 794 882 831 922 878C971 936 988 1000 977 1056C965 976 920 923 875 867C838 821 825 784 831 732Z"
      />
      <Path
        fill="url(#ribbon)"
        d="M385 894C416 996 428 1072 366 1139C319 1171 271 1163 230 1185C270 1149 330 1114 358 1064Q394 998 385 894Z M780 901C754 983 771 1069 824 1168C780 1156 735 1136 719 1101C740 1051 756 954 780 901Z"
      />
      <FrontEye blink={blink} mood={mood} />
      <FrontEye blink={blink} mood={mood} right />
      {poster && (
        <>
          <Path
            fill={stilliaShirt}
            d={`M420 1098Q562 1182 712 1098C770 1150 835 1150 967 1186Q${right - 80} 1240 ${right + 2} 1454V1530H${left - 2}V1454Q${left + 80} 1240 173 1186C306 1150 372 1150 420 1098Z`}
          />
          <Path
            d="M420 1098Q562 1182 712 1098L728 1110Q564 1212 405 1110Z"
            fill="#50365f"
          />
          <Sunglasses lifted={poster.lifted} />
        </>
      )}
    </G>
  );
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={
        poster?.circle
          ? "-70 -110 1260 1480"
          : poster
            ? `${left} ${1500 - frameHeight} ${frameWidth} ${frameHeight}`
            : "0 0 1122 1402"
      }
      accessibilityRole="image"
      accessibilityLabel={
        poster
          ? "Stillia in round sunglasses and a plum crewneck"
          : `Stillia · ${mood}`
      }
    >
      <Paint />
      {fadeBottom && (
        <Defs>
          <LinearGradient
            id={fadeGradientId}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="0"
            y2="1402"
          >
            <Stop offset="0" stopColor="white" stopOpacity="1" />
            <Stop offset="0.72" stopColor="white" stopOpacity="1" />
            <Stop offset="1" stopColor="white" stopOpacity="0" />
          </LinearGradient>
        </Defs>
      )}
      {fadeBottom && (
        <Mask
          id={fadeId}
          x="0"
          y="0"
          width="1122"
          height="1402"
          maskUnits="userSpaceOnUse"
          maskContentUnits="userSpaceOnUse"
        >
          <Rect
            x="0"
            y="0"
            width="1122"
            height="1402"
            fill={`url(#${fadeGradientId})`}
          />
        </Mask>
      )}
      {artwork}
    </Svg>
  );
}
