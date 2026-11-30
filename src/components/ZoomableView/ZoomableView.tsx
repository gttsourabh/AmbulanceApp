import React, { useMemo, useRef, useState } from 'react';
import {
    Animated,
    GestureResponderEvent,
    LayoutChangeEvent,
    PanResponder,
    PanResponderGestureState,
    StyleProp,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import { AppIcon } from '../../icons';

/**
 * Dependency-free zoom container (no gesture-handler / reanimated needed).
 *  - Pinch to zoom (MIN_SCALE … MAX_SCALE)
 *  - Drag to pan while zoomed (clamped to content edges)
 *  - Double-tap toggles DOUBLE_TAP_SCALE ↔ 1x
 *  - Optional +/−/reset buttons
 */

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;
const BUTTON_STEP = 0.75;
const DOUBLE_TAP_DELAY = 280;
const TAP_SLOP = 10;

interface ZoomableViewProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    showControls?: boolean;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

const distance = (e: GestureResponderEvent) => {
    const [a, b] = e.nativeEvent.touches;
    return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
};

const ZoomableView: React.FC<ZoomableViewProps> = ({ children, style, showControls = true }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const xAnim = useRef(new Animated.Value(0)).current;
    const yAnim = useRef(new Animated.Value(0)).current;

    // Live values (JS side) + gesture bookkeeping
    const cur = useRef({ scale: 1, x: 0, y: 0 }).current;
    const g = useRef({
        size: { w: 0, h: 0 },
        pinchStartDist: 0,
        pinchStartScale: 1,
        panStartX: 0,
        panStartY: 0,
        wasPinching: false,
        lastTapAt: 0,
    }).current;

    const [zoomLabel, setZoomLabel] = useState(1);

    const clampOffset = (x: number, y: number, scale: number) => {
        const maxX = (g.size.w * (scale - 1)) / 2;
        const maxY = (g.size.h * (scale - 1)) / 2;
        return { x: clamp(x, -maxX, maxX), y: clamp(y, -maxY, maxY) };
    };

    const setImmediate = (scale: number, x: number, y: number) => {
        cur.scale = scale;
        cur.x = x;
        cur.y = y;
        scaleAnim.setValue(scale);
        xAnim.setValue(x);
        yAnim.setValue(y);
    };

    const animateTo = (scale: number, x = cur.x, y = cur.y) => {
        const s = clamp(scale, MIN_SCALE, MAX_SCALE);
        const o = s === 1 ? { x: 0, y: 0 } : clampOffset(x, y, s);
        cur.scale = s;
        cur.x = o.x;
        cur.y = o.y;
        setZoomLabel(s);
        const cfg = { useNativeDriver: true, friction: 8, tension: 60 };
        Animated.parallel([
            Animated.spring(scaleAnim, { toValue: s, ...cfg }),
            Animated.spring(xAnim, { toValue: o.x, ...cfg }),
            Animated.spring(yAnim, { toValue: o.y, ...cfg }),
        ]).start();
    };

    const panResponder = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => true,
                onMoveShouldSetPanResponder: (e) =>
                    e.nativeEvent.touches.length >= 2 || cur.scale > 1,
                // Don't let a parent (e.g. modal backdrop / ScrollView) steal an active zoom/pan
                onPanResponderTerminationRequest: () => cur.scale <= 1,

                onPanResponderGrant: () => {
                    g.pinchStartDist = 0;
                    g.panStartX = cur.x;
                    g.panStartY = cur.y;
                    g.wasPinching = false;
                },

                onPanResponderMove: (e, gs: PanResponderGestureState) => {
                    const touches = e.nativeEvent.touches;

                    if (touches.length >= 2) {
                        const d = distance(e);
                        if (!g.pinchStartDist) {
                            g.pinchStartDist = d;
                            g.pinchStartScale = cur.scale;
                        }
                        const s = clamp((g.pinchStartScale * d) / g.pinchStartDist, MIN_SCALE, MAX_SCALE);
                        const o = clampOffset(cur.x, cur.y, s);
                        setImmediate(s, o.x, o.y);
                        g.wasPinching = true;
                        return;
                    }

                    if (cur.scale > 1) {
                        // Re-anchor pan after lifting one finger from a pinch
                        if (g.wasPinching) {
                            g.wasPinching = false;
                            g.pinchStartDist = 0;
                            g.panStartX = cur.x - gs.dx;
                            g.panStartY = cur.y - gs.dy;
                        }
                        const o = clampOffset(g.panStartX + gs.dx, g.panStartY + gs.dy, cur.scale);
                        setImmediate(cur.scale, o.x, o.y);
                    }
                },

                onPanResponderRelease: (_e, gs) => {
                    const isTap =
                        !g.wasPinching &&
                        Math.abs(gs.dx) < TAP_SLOP &&
                        Math.abs(gs.dy) < TAP_SLOP;

                    if (isTap) {
                        const now = Date.now();
                        if (now - g.lastTapAt < DOUBLE_TAP_DELAY) {
                            g.lastTapAt = 0;
                            animateTo(cur.scale > 1 ? 1 : DOUBLE_TAP_SCALE, 0, 0);
                            return;
                        }
                        g.lastTapAt = now;
                    }

                    // Snap back / settle
                    animateTo(cur.scale < 1.05 ? 1 : cur.scale);
                },
                onPanResponderTerminate: () => animateTo(cur.scale < 1.05 ? 1 : cur.scale),
            }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
    );

    const onLayout = (e: LayoutChangeEvent) => {
        const { width, height } = e.nativeEvent.layout;
        g.size = { w: width, h: height };
    };

    return (
        <View style={[styles.container, style]} onLayout={onLayout}>
            <Animated.View
                style={[
                    styles.content,
                    {
                        transform: [
                            { translateX: xAnim },
                            { translateY: yAnim },
                            { scale: scaleAnim },
                        ],
                    },
                ]}
                {...panResponder.panHandlers}
            >
                {children}
            </Animated.View>

            {showControls && (
                <View style={styles.controls} pointerEvents="box-none">
                    <TouchableOpacity
                        style={[styles.controlBtn, zoomLabel <= MIN_SCALE && styles.controlBtnDisabled]}
                        disabled={zoomLabel <= MIN_SCALE}
                        onPress={() => animateTo(cur.scale - BUTTON_STEP)}
                        accessibilityLabel="Zoom out"
                        accessibilityRole="button"
                    >
                        <AppIcon family="material" name="magnify-minus-outline" size={20} color="#FFFFFF" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.zoomBadge}
                        onPress={() => animateTo(1, 0, 0)}
                        accessibilityLabel="Reset zoom"
                        accessibilityRole="button"
                    >
                        <Text style={styles.zoomText}>{Math.round(zoomLabel * 100)}%</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.controlBtn, zoomLabel >= MAX_SCALE && styles.controlBtnDisabled]}
                        disabled={zoomLabel >= MAX_SCALE}
                        onPress={() => animateTo(cur.scale + BUTTON_STEP)}
                        accessibilityLabel="Zoom in"
                        accessibilityRole="button"
                    >
                        <AppIcon family="material" name="magnify-plus-outline" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

export default ZoomableView;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        overflow: 'hidden',
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    controls: {
        position: 'absolute',
        bottom: 12,
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        borderRadius: 24,
        padding: 4,
        gap: 4,
    },
    controlBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    controlBtnDisabled: {
        opacity: 0.35,
    },
    zoomBadge: {
        minWidth: 56,
        paddingHorizontal: 8,
        height: 38,
        alignItems: 'center',
        justifyContent: 'center',
    },
    zoomText: {
        fontFamily: 'GoogleSans-Medium',
        fontSize: 13,
        color: '#FFFFFF',
        includeFontPadding: false,
    },
});
