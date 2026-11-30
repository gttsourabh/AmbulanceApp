import React from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { colors, typography } from '../../theme';
import { AppIcon } from '../../icons';
import { dialSupport, SUPPORT_PHONE_DISPLAY } from '../../config/support';

interface SupportContactCardProps {
    title: string;
    description: string;
}

/**
 * Displays the support helpline number for help and support purposes only,
 * with a tap-to-dial action.
 */
const SupportContactCard: React.FC<SupportContactCardProps> = ({
    title,
    description,
}) => {
    return (
        <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
                <View style={styles.iconCircle}>
                    <AppIcon
                        family="material"
                        name="lifebuoy"
                        size={20}
                        color={colors.primary}
                    />
                </View>
                <Text style={styles.sectionTitle}>{title}</Text>
            </View>

            <Text style={styles.sectionDescription}>{description}</Text>

            <TouchableOpacity
                activeOpacity={0.75}
                style={styles.phoneCard}
                onPress={dialSupport}
            >
                <View style={styles.phoneBadge}>
                    <AppIcon
                        family="material"
                        name="phone"
                        size={18}
                        color={colors.white}
                    />
                </View>
                <View style={styles.phoneInfo}>
                    <Text style={styles.phoneLabel}>
                        Helpdesk Phone (Help & Support Only)
                    </Text>
                    <Text style={styles.phoneNumber}>{SUPPORT_PHONE_DISPLAY}</Text>
                </View>
            </TouchableOpacity>
        </View>
    );
};

export default SupportContactCard;

const styles = StyleSheet.create({
    sectionCard: {
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#EAEFF2',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 8,
        elevation: 2,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 10,
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sectionTitle: {
        flex: 1,
        fontSize: 15,
        fontWeight: '700',
        color: colors.textPrimary,
        fontFamily: typography.fontFamily.semiBold,
    },
    sectionDescription: {
        fontFamily: typography.fontFamily.regular,
        fontSize: 13,
        lineHeight: 20,
        color: colors.textSecondary,
        marginBottom: 12,
    },
    phoneCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: colors.primaryLight,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    phoneBadge: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    phoneInfo: {
        flex: 1,
    },
    phoneLabel: {
        fontFamily: typography.fontFamily.medium,
        fontSize: 11,
        color: colors.textSecondary,
        marginBottom: 2,
    },
    phoneNumber: {
        fontFamily: typography.fontFamily.bold,
        fontSize: 15,
        fontWeight: '700',
        color: colors.primary,
    },
});
