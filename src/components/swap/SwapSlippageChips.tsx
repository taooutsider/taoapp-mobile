/**
 * Quick slippage answers on the trade ticket: 0.5%, 1%, and Custom (opens the gear).
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useModeLayout } from '@/src/hooks/useModeLayout';
import {
    alpha,
    commandDress,
    componentSizes,
    spacing,
    useTheme,
    type ColorPalette,
    type ModeLayout,
} from '@/src/theme';
import { memoStyles } from '@/src/theme/styles-cache';

const PRESETS = [0.5, 1] as const;

export function SwapSlippageChips({
    slippage,
    onSelect,
    onCustom,
}: {
    slippage: number;
    onSelect: (percent: number) => void;
    onCustom: () => void;
}) {
    const { colors } = useTheme();
    const layout = useModeLayout();
    const s = styles(colors, layout);
    const custom = slippage !== 0.5 && slippage !== 1;
    return (
        <View style={s.row} testID="swap-slippage-chips">
            {PRESETS.map(percent => {
                const selected = slippage === percent;
                return (
                    <TouchableOpacity
                        key={percent}
                        style={[s.chip, selected && s.chipSelected]}
                        onPress={() => onSelect(percent)}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={`Slippage ${percent}%`}
                        testID={`swap-slippage-${percent}`}
                    >
                        <Text style={[s.label, selected && s.labelSelected]}>{percent}%</Text>
                    </TouchableOpacity>
                );
            })}
            <TouchableOpacity
                style={[s.chip, custom && s.chipSelected]}
                onPress={onCustom}
                accessibilityRole="button"
                accessibilityState={{ selected: custom }}
                accessibilityLabel="Custom slippage"
                testID="swap-slippage-custom"
            >
                <Text style={[s.label, custom && s.labelSelected]}>
                    {custom ? `${slippage}%` : 'Custom'}
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = memoStyles((colors: ColorPalette, layout: ModeLayout) =>
    StyleSheet.create({
        row: { flexDirection: 'row', gap: spacing.sm },
        chip: {
            flex: 1,
            minHeight: componentSizes.touchTarget,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: layout.radius.pill,
            ...commandDress(colors).fill,
        },
        chipSelected: {
            backgroundColor: colors.accent.primary + alpha.tint,
        },
        label: commandDress(colors).label,
        labelSelected: { color: colors.accent.primary },
    })
);
