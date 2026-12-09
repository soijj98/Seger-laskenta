// Copyright (c) 2026 Saija Joronen
// Licensed under the MIT License.

import { StyleSheet, Text, View } from "react-native";
import { R2O3, RO2, RO_R2O } from "../lib/glaze-engine";
import i18n from "../lib/i18n/i18n";

import { useAppTheme } from '@/context/themeContext';
import { Colors } from '@/constants/theme';

interface Props {
  seger: Record<string, number>;
}

function SegerGrid({ seger }: { seger: Record<string, number> }) {
  // grouping oxides to the seger formulas traditional order
  const groups = [
    { label: i18n.t("segerGroupSmelter"), oxides: [...RO_R2O] },
    { label: i18n.t("segerGroupStab"), oxides: [...R2O3] },
    { label: i18n.t("segerGroupGlass"), oxides: [...RO2] },
  ];

  const { colorScheme } = useAppTheme();
    const theme = Colors[colorScheme];
  
    const styles = createStyles(theme);

  return (
    <View>
      {groups.map((group) => (
        <View key={group.label} style={styles.segerGroup}>
          <Text style={styles.segerGroupLabel}>{group.label}</Text>
          <View style={styles.grid}>
            {group.oxides.map((oxide) => {
              const val = seger[oxide];
              if (!val || val < 0.0001) return null;
              return (
                <View key={oxide} style={styles.gridItem}>
                  <Text style={styles.oxideName}>{oxide.toUpperCase()}</Text>
                  <Text style={styles.oxideValue}>{val.toFixed(3)}</Text>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}


const createStyles = (theme: typeof Colors.light | typeof Colors.dark) => 
  StyleSheet.create({
    segerGroup: { 
      marginBottom: 10 
    },
    segerGroupLabel: {
      fontSize: 13,
      color: theme.textSecondary,
      fontWeight: "600",
      marginBottom: 6,
    },
    grid: { 
      flexDirection: "row", 
      flexWrap: "wrap", 
      gap: 8 
    },
    gridItem: {
      width: "30%",
      backgroundColor: theme.backgroundElement,
      padding: 10,
      borderRadius: 5,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.border,
    },
    oxideName: { 
      fontWeight: "bold", 
      fontSize: 13, 
      color: theme.textSecondary 
    },
    oxideValue: { 
      fontSize: 15, 
      color: "#007bff" 
    },
  });

export default SegerGrid;
