import { Audio } from "expo-av";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  GestureResponderEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";

import { getRandomCatGreeting } from "@/constants/cat-greetings";
import { copy } from "@/constants/strings";
import { theme } from "@/constants/theme";

const CAT_MOUTH_CLOSED = require("../../assets/images/1.png");
const CAT_MOUTH_OPEN = require("../../assets/images/2.png");
const CAT_EYES_CLOSED = require("../../assets/images/3.png");
const CAT_MOUTH_OPEN_EYES_CLOSED = require("../../assets/images/4.png");
const PETTING_HAND = require("../../assets/images/hand.png");
const CAT_ASPECT_RATIO = 1024 / 1536;
const MOUTH_FADE_DURATION = 100;
const BLINK_FADE_DURATION = 60;
const BLINK_HOLD_DURATION = 90;
const DOUBLE_BLINK_CHANCE = 0.2;
const DOUBLE_BLINK_PAUSE_MIN = 70;
const DOUBLE_BLINK_PAUSE_MAX = 150;
const BLINK_MIN_DELAY = 1800;
const BLINK_MAX_DELAY = 5200;
const TALKING_BLINK_MIN_DELAY = 80;
const TALKING_BLINK_MAX_DELAY = 420;
const TALKING_BLINK_CHANCE = 0.65;
const IDLE_MIN_DURATION = 1100;
const IDLE_MAX_DURATION = 1800;
const IDLE_MIN_SCALE_X = 1.006;
const IDLE_MAX_SCALE_X = 1.014;
const IDLE_MIN_SCALE_Y = 0.992;
const IDLE_MAX_SCALE_Y = 0.997;
const FLOAT_ANIMATION_DURATION = 2400;
const TALKING_MOTION_FADE_DURATION = 180;
const TAP_REACTION_DURATION = 140;
const BUBBLE_ASPECT_RATIO = 360 / 156;
const PETTING_HAND_SIZE = 56;
const PETTING_DRAG_THRESHOLD = 8;

const SOUND_MODULES = [
  require("../../assets/sounds/meow1.wav"),
  require("../../assets/sounds/meow2.wav"),
  require("../../assets/sounds/meow3.wav"),
];
const PURR_SOUND_MODULE = require("../../assets/sounds/purr.mp3");

const randomBetween = (min: number, max: number) =>
  min + Math.random() * (max - min);

export function CatScreen() {
  const [isTalking, setIsTalking] = useState(false);
  const [isPurring, setIsPurring] = useState(false);
  const [isPettingHandVisible, setIsPettingHandVisible] = useState(false);
  const [greeting, setGreeting] = useState<string | null>(null);
  const activeSoundRef = useRef<Audio.Sound | null>(null);
  const purrSoundRef = useRef<Audio.Sound | null>(null);
  const didLongPressRef = useRef(false);
  const isStartingPurrRef = useRef(false);
  const pressStartRef = useRef({ x: 0, y: 0 });
  const mouthAnimation = useRef(new Animated.Value(0)).current;
  const blinkAnimation = useRef(new Animated.Value(0)).current;
  const purrAnimation = useRef(new Animated.Value(0)).current;
  const pettingHandX = useRef(new Animated.Value(0)).current;
  const pettingHandY = useRef(new Animated.Value(0)).current;
  const idleScaleX = useRef(new Animated.Value(1)).current;
  const idleScaleY = useRef(new Animated.Value(1)).current;
  const floatAnimation = useRef(new Animated.Value(0)).current;
  const talkingMotionAnimation = useRef(new Animated.Value(0)).current;
  const tapScaleX = useRef(new Animated.Value(1)).current;
  const tapScaleY = useRef(new Animated.Value(1)).current;
  const { width } = useWindowDimensions();
  const catWidth = width * 0.77;
  const catHeight = catWidth / CAT_ASPECT_RATIO;
  const bubbleWidth = Math.min(width * 0.88, 360);
  const bubbleHeight = bubbleWidth / BUBBLE_ASPECT_RATIO;
  const bubbleLeft = (width - bubbleWidth) / 2;
  const translateYAnimation = Animated.add(
    Animated.multiply(floatAnimation, -3),
    Animated.multiply(
      Animated.multiply(floatAnimation, talkingMotionAnimation),
      -2,
    ),
  );
  const rotationAnimation = Animated.add(
    Animated.multiply(floatAnimation, -0.45),
    Animated.multiply(
      Animated.multiply(floatAnimation, talkingMotionAnimation),
      -0.25,
    ),
  );
  const catIdleStyle = {
    transform: [
      { translateY: translateYAnimation },
      {
        rotate: rotationAnimation.interpolate({
          inputRange: [-1, 0],
          outputRange: ["-1deg", "0deg"],
        }),
      },
      { scaleX: Animated.multiply(idleScaleX, tapScaleX) },
      { scaleY: Animated.multiply(idleScaleY, tapScaleY) },
    ],
  };
  const openMouthOpacity = Animated.multiply(
    mouthAnimation,
    Animated.subtract(1, blinkAnimation),
  );
  const closedEyesOpacity = Animated.multiply(
    blinkAnimation,
    Animated.subtract(1, mouthAnimation),
  );
  const openMouthClosedEyesOpacity = Animated.multiply(
    mouthAnimation,
    blinkAnimation,
  );

  const configureAudio = useCallback(
    () =>
      Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        staysActiveInBackground: false,
      }),
    [],
  );

  const updatePettingHandPosition = useCallback(
    (event: GestureResponderEvent) => {
      pettingHandX.setValue(event.nativeEvent.pageX - PETTING_HAND_SIZE * 0.42);
      pettingHandY.setValue(event.nativeEvent.pageY - PETTING_HAND_SIZE * 0.58);
    },
    [pettingHandX, pettingHandY],
  );

  const handleCatPressIn = useCallback((event: GestureResponderEvent) => {
    pressStartRef.current = {
      x: event.nativeEvent.pageX,
      y: event.nativeEvent.pageY,
    };
  }, []);

  const createBlinkAnimation = useCallback(
    () =>
      Animated.sequence([
        Animated.timing(blinkAnimation, {
          toValue: 1,
          duration: BLINK_FADE_DURATION,
          useNativeDriver: true,
        }),
        Animated.delay(BLINK_HOLD_DURATION),
        Animated.timing(blinkAnimation, {
          toValue: 0,
          duration: BLINK_FADE_DURATION,
          useNativeDriver: true,
        }),
      ]),
    [blinkAnimation],
  );

  const createBlinkSequence = useCallback(
    (forceDouble = false) => {
      const shouldDouble = forceDouble || Math.random() < DOUBLE_BLINK_CHANCE;

      if (!shouldDouble) {
        return createBlinkAnimation();
      }

      return Animated.sequence([
        createBlinkAnimation(),
        Animated.delay(
          randomBetween(DOUBLE_BLINK_PAUSE_MIN, DOUBLE_BLINK_PAUSE_MAX),
        ),
        createBlinkAnimation(),
      ]);
    },
    [createBlinkAnimation],
  );

  const playImmediateBlink = useCallback(() => {
    blinkAnimation.stopAnimation();
    blinkAnimation.setValue(0);
    createBlinkSequence().start();
  }, [blinkAnimation, createBlinkSequence]);

  const playTapReaction = useCallback(() => {
    tapScaleX.stopAnimation();
    tapScaleY.stopAnimation();
    tapScaleX.setValue(1);
    tapScaleY.setValue(1);

    Animated.sequence([
      Animated.parallel([
        Animated.timing(tapScaleX, {
          toValue: 0.985,
          duration: TAP_REACTION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(tapScaleY, {
          toValue: 1.018,
          duration: TAP_REACTION_DURATION,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(tapScaleX, {
          toValue: 1,
          duration: TAP_REACTION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(tapScaleY, {
          toValue: 1,
          duration: TAP_REACTION_DURATION,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [tapScaleX, tapScaleY]);

  const handleMeow = useCallback(async () => {
    let sound: Audio.Sound | null = null;

    if (purrSoundRef.current) {
      await purrSoundRef.current.unloadAsync();
      purrSoundRef.current = null;
      setIsPurring(false);
    }

    if (activeSoundRef.current) {
      await activeSoundRef.current.unloadAsync();
      activeSoundRef.current = null;
    }

    try {
      await configureAudio();

      const module =
        SOUND_MODULES[Math.floor(Math.random() * SOUND_MODULES.length)];
      const result = await Audio.Sound.createAsync(module, {
        shouldPlay: false,
        volume: 1,
      });
      sound = result.sound;
      activeSoundRef.current = sound;
      setIsTalking(true);

      sound.setOnPlaybackStatusUpdate(async (status) => {
        if (!status.isLoaded || !status.didJustFinish) {
          return;
        }

        if (activeSoundRef.current === sound) {
          activeSoundRef.current = null;
          setIsTalking(false);
        }

        await sound.unloadAsync();
      });

      await sound.setVolumeAsync(1);
      await sound.playFromPositionAsync(0);
    } catch (error) {
      if (activeSoundRef.current === sound) {
        activeSoundRef.current = null;
      }

      setIsTalking(false);
      await sound?.unloadAsync();

      if (__DEV__) {
        console.warn(error);
      }
    }
  }, [configureAudio]);

  const startPurring = useCallback(async (event: GestureResponderEvent) => {
    didLongPressRef.current = true;
    updatePettingHandPosition(event);
    setIsPettingHandVisible(true);

    if (purrSoundRef.current || isStartingPurrRef.current) {
      return;
    }

    isStartingPurrRef.current = true;

    if (activeSoundRef.current) {
      await activeSoundRef.current.unloadAsync();
      activeSoundRef.current = null;
      setIsTalking(false);
    }

    let sound: Audio.Sound | null = null;

    try {
      await configureAudio();

      const result = await Audio.Sound.createAsync(PURR_SOUND_MODULE, {
        isLooping: true,
        shouldPlay: false,
        volume: 0.85,
      });
      sound = result.sound;
      purrSoundRef.current = sound;
      setIsPurring(true);

      await sound.playFromPositionAsync(0);
    } catch (error) {
      if (purrSoundRef.current === sound) {
        purrSoundRef.current = null;
      }

      setIsPurring(false);
      await sound?.unloadAsync();

      if (__DEV__) {
        console.warn(error);
      }
    } finally {
      isStartingPurrRef.current = false;
    }
  }, [configureAudio, updatePettingHandPosition]);

  const stopPurring = useCallback(async () => {
    setIsPettingHandVisible(false);
    isStartingPurrRef.current = false;

    if (!purrSoundRef.current) {
      return;
    }

    const sound = purrSoundRef.current;
    purrSoundRef.current = null;
    setIsPurring(false);
    await sound.unloadAsync();
  }, []);

  const handleCatPressMove = useCallback(
    (event: GestureResponderEvent) => {
      updatePettingHandPosition(event);

      if (purrSoundRef.current || isStartingPurrRef.current) {
        return;
      }

      const dx = event.nativeEvent.pageX - pressStartRef.current.x;
      const dy = event.nativeEvent.pageY - pressStartRef.current.y;
      const distance = Math.hypot(dx, dy);

      if (distance >= PETTING_DRAG_THRESHOLD) {
        startPurring(event);
      }
    },
    [startPurring, updatePettingHandPosition],
  );

  const handleCatPress = useCallback(() => {
    if (didLongPressRef.current) {
      didLongPressRef.current = false;
      return;
    }

    setGreeting(getRandomCatGreeting());
    playTapReaction();
    playImmediateBlink();
    handleMeow();
  }, [handleMeow, playImmediateBlink, playTapReaction]);

  useEffect(() => {
    mouthAnimation.stopAnimation();
    Animated.timing(mouthAnimation, {
      toValue: isTalking && !isPurring ? 1 : 0,
      duration: MOUTH_FADE_DURATION,
      useNativeDriver: true,
    }).start();
  }, [isPurring, isTalking, mouthAnimation]);

  useEffect(() => {
    purrAnimation.stopAnimation();
    Animated.timing(purrAnimation, {
      toValue: isPurring ? 1 : 0,
      duration: MOUTH_FADE_DURATION,
      useNativeDriver: true,
    }).start();
  }, [isPurring, purrAnimation]);

  useEffect(() => {
    Animated.timing(talkingMotionAnimation, {
      toValue: isTalking ? 1 : 0,
      duration: TALKING_MOTION_FADE_DURATION,
      useNativeDriver: true,
    }).start();
  }, [isTalking, talkingMotionAnimation]);

  useEffect(() => {
    let isMounted = true;
    let currentAnimation: Animated.CompositeAnimation | undefined;

    const animateIdle = () => {
      if (!isMounted) {
        return;
      }

      const duration = randomBetween(IDLE_MIN_DURATION, IDLE_MAX_DURATION);

      currentAnimation = Animated.sequence([
        Animated.parallel([
          Animated.timing(idleScaleX, {
            toValue: randomBetween(IDLE_MIN_SCALE_X, IDLE_MAX_SCALE_X),
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(idleScaleY, {
            toValue: randomBetween(IDLE_MIN_SCALE_Y, IDLE_MAX_SCALE_Y),
            duration,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(idleScaleX, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(idleScaleY, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
        ]),
      ]);

      currentAnimation.start(({ finished }) => {
        if (finished) {
          animateIdle();
        }
      });
    };

    animateIdle();

    return () => {
      isMounted = false;
      currentAnimation?.stop();
      idleScaleX.setValue(1);
      idleScaleY.setValue(1);
    };
  }, [idleScaleX, idleScaleY]);

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnimation, {
          toValue: 1,
          duration: FLOAT_ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnimation, {
          toValue: 0,
          duration: FLOAT_ANIMATION_DURATION,
          useNativeDriver: true,
        }),
      ]),
    );

    floatLoop.start();

    return () => {
      floatLoop.stop();
      floatAnimation.setValue(0);
    };
  }, [floatAnimation]);

  useEffect(() => {
    let blinkTimeout: ReturnType<typeof setTimeout> | undefined;
    let currentBlinkAnimation: Animated.CompositeAnimation | undefined;
    let isMounted = true;

    const scheduleBlink = () => {
      if (!isMounted) {
        return;
      }

      if (isTalking && Math.random() > TALKING_BLINK_CHANCE) {
        return;
      }

      const delay = isTalking
        ? randomBetween(TALKING_BLINK_MIN_DELAY, TALKING_BLINK_MAX_DELAY)
        : randomBetween(BLINK_MIN_DELAY, BLINK_MAX_DELAY);

      blinkTimeout = setTimeout(() => {
        currentBlinkAnimation = createBlinkSequence();
        currentBlinkAnimation.start(({ finished }) => {
          if (finished) {
            scheduleBlink();
          }
        });
      }, delay);
    };

    scheduleBlink();

    return () => {
      isMounted = false;
      if (blinkTimeout) {
        clearTimeout(blinkTimeout);
      }

      currentBlinkAnimation?.stop();
      blinkAnimation.stopAnimation();
      blinkAnimation.setValue(0);
    };
  }, [blinkAnimation, createBlinkSequence, isTalking]);

  useEffect(() => {
    return () => {
      activeSoundRef.current?.unloadAsync();
      activeSoundRef.current = null;
      purrSoundRef.current?.unloadAsync();
      purrSoundRef.current = null;
    };
  }, []);

  return (
    <View style={styles.container}>
      {greeting ? (
        <View
          pointerEvents="none"
          style={[
            styles.dialogueBubble,
            {
              height: bubbleHeight,
              left: bubbleLeft,
              top: theme.spacing.xxl,
              width: bubbleWidth,
            },
          ]}
        >
          <Svg
            height="100%"
            style={styles.dialogueShape}
            viewBox="0 0 360 156"
            width="100%"
          >
            <Path
              d="M33 30C45 10 77 8 105 10C141 13 160 0 208 4C250 8 314 6 337 36C358 63 353 111 321 131C295 148 246 144 206 145C167 146 115 150 76 141C33 131 8 111 9 77C10 56 18 40 33 30Z"
              fill="#FFE4EC"
            />
            <Path d="M172 139L188 139L180 153Z" fill="#FF7AA8" />
          </Svg>
          <View style={styles.speakerBadge}>
            <Text style={styles.speakerText}>{copy.cat.speaker}</Text>
          </View>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.82}
            numberOfLines={3}
            style={styles.dialogueText}
          >
            {greeting}
          </Text>
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        delayLongPress={250}
        onLongPress={startPurring}
        onPress={handleCatPress}
        onPressIn={handleCatPressIn}
        onPressMove={handleCatPressMove}
        onPressOut={stopPurring}
        style={[styles.cat, { width: catWidth, height: catHeight }]}
      >
        <Animated.View style={[styles.catFrame, catIdleStyle]}>
          <Animated.Image
            resizeMode="contain"
            source={CAT_MOUTH_CLOSED}
            style={styles.catLayer}
          />
          <Animated.Image
            resizeMode="contain"
            source={CAT_EYES_CLOSED}
            style={[styles.catLayer, { opacity: closedEyesOpacity }]}
          />
          <Animated.Image
            resizeMode="contain"
            source={CAT_MOUTH_OPEN}
            style={[styles.catLayer, { opacity: openMouthOpacity }]}
          />
          <Animated.Image
            resizeMode="contain"
            source={CAT_MOUTH_OPEN_EYES_CLOSED}
            style={[styles.catLayer, { opacity: openMouthClosedEyesOpacity }]}
          />
          <Animated.Image
            resizeMode="contain"
            source={CAT_EYES_CLOSED}
            style={[styles.catLayer, { opacity: purrAnimation }]}
          />
        </Animated.View>
      </Pressable>
      {isPettingHandVisible ? (
        <Animated.Image
          pointerEvents="none"
          resizeMode="contain"
          source={PETTING_HAND}
          style={[
            styles.pettingHand,
            {
              transform: [
                { translateX: pettingHandX },
                { translateY: pettingHandY },
                { rotate: "-12deg" },
              ],
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    justifyContent: "flex-start",
    paddingTop: theme.spacing.xl,
  },
  buttonArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  dialogueBubble: {
    position: "absolute",
    zIndex: 3,
  },
  dialogueShape: {
    ...StyleSheet.absoluteFillObject,
  },
  speakerBadge: {
    alignItems: "center",
    backgroundColor: "#FF7AA8",
    borderRadius: 18,
    justifyContent: "center",
    left: 30,
    minWidth: 82,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    position: "absolute",
    top: 4,
    transform: [{ rotate: "-5deg" }],
  },
  speakerText: {
    color: theme.colors.surface,
    fontSize: theme.typography.caption,
    fontWeight: "800",
  },
  dialogueText: {
    color: "#766D5D",
    fontSize: 18,
    fontWeight: "800",
    left: 48,
    lineHeight: 25,
    position: "absolute",
    right: 36,
    top: 48,
  },
  cat: {
    position: "absolute",
    right: 0,
    bottom: -8,
    zIndex: 2,
  },
  catFrame: {
    flex: 1,
  },
  catLayer: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  pettingHand: {
    height: PETTING_HAND_SIZE,
    left: 0,
    position: "absolute",
    top: 0,
    width: PETTING_HAND_SIZE,
    zIndex: 4,
  },
});
