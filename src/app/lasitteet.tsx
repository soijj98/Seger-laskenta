import { useEffect, useState } from "react";
import { Alert, Modal, StyleSheet, View } from "react-native";
import { FlatList, Swipeable } from "react-native-gesture-handler";
import { Avatar, Card, IconButton, Button as PaperButton, TextInput as PaperTextInput, Text } from 'react-native-paper';
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from '@/constants/theme';
import { useAppTheme } from '@/context/themeContext';

import AuthModal from "@/components/AuthModal";
import type { User } from "@supabase/supabase-js";

import { addGlazes, deleteGlazes, getGlazes, mergeGuestDataToUser } from "../lib/db";
import i18n from "../lib/i18n/i18n";
import { supabase } from "../lib/supabase";

interface Glazes {
  id: number;
  name: string;
  date: string;
  temperature: number;
  archived: number;
}

export default function GlazesScreen() {
  const [glazes, setGlazes] = useState<Glazes[]>([]);
  const [newGlaze, setNewGlaze] = useState("");


  const [recipeModalVisible, setRecipeModalVisible] = useState(false);
  const [selectedGlaze, setSelectedGlaze] = useState<Glazes | null>(null);
  const [recipeDetails, setRecipeDetails] = useState<any[]>([]);

  const [user, setUser] = useState<User | null>(null);
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changePasswordVisible, SetChangePasswordVisible] = useState(false);
  const { colorScheme, toggleTheme } = useAppTheme();

  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];


  const loadData = async () => {
    try {
      const data = (await getGlazes()) as Glazes[];
      setGlazes(data);
    } catch (error) {
      console.error(i18n.t("dbErr"), error);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]); 




  

  // --- LASITTEIDEN HALLINTA ---
  const handleAddGlaze = async () => {
    if (!newGlaze) return Alert.alert(i18n.t("error"), i18n.t("glazeNamePlaceholder"));
    
    // Syötetään tyhjät arvot päivämäärälle ja lämpötilalle, jotta db.ts ei kaadu
    await addGlazes(newGlaze, "", 0);
    setNewGlaze("");
    loadData();
  };

  const handleSwipeDelete = async (id: number) => {
    await deleteGlazes(id);
    loadData();
  };

  const openRecipe = async (glaze: Glazes) => {
    setSelectedGlaze(glaze);
    setRecipeModalVisible(true);
    setRecipeDetails([]);

    const { data: rows } = await supabase.from('recipe_rows').select('*').eq('glaze_id', glaze.id);

    if (rows && rows.length > 0) {
      const { data: mats } = await supabase.from('ingredients').select('id, name');
      const matMap: Record<number, string> = {};
      mats?.forEach(m => matMap[m.id] = m.name);

      const enriched = rows.map(row => ({
        ...row,
        materialName: matMap[row.raw_material_id] || "Tuntematon raaka-aine"
      }));
      setRecipeDetails(enriched);
    }
  };

  const renderItem = ({ item }: { item: Glazes }) => {
    const renderRightActions = () => (
      <View style={styles.deleteSwipe}>
        <IconButton icon="trash-can" iconColor="#fff" onPress={() => handleSwipeDelete(item.id)} />
      </View>
    );

    return (
      <Swipeable renderRightActions={renderRightActions}>
        <Card style={styles.glazeCard} onPress={() => openRecipe(item)}>
          <Card.Title 
            title={item.name} 
            titleStyle={{ fontWeight: 'bold' }}
            right={(props) => <IconButton {...props} icon="chevron-right" />}
          />
        </Card>
      </Swipeable>
    );
  };

  return (
    
    <SafeAreaView style={styles.container}>
      <View>

      <PaperButton
        mode="outlined"
        buttonColor={theme.primary}
        icon={colorScheme === 'dark' ? 'white-balance-sunny' : 'weather-night'}
        onPress={toggleTheme}
      >
        {colorScheme === 'dark' ? 'Vaalea tila' : 'Tumma tila'}
      </PaperButton>

      </View>
       

      <View style={styles.headerRow}>
        <Text variant="headlineMedium" style={styles.headerTitle}>Omat Lasitteet</Text>
        <IconButton 
          icon="account-circle" 
          size={32} 
          iconColor={user ? "#2a7" : "#888"} 
          onPress={() => setAuthModalVisible(true)} 
        />
      </View>

      {/* PIKALISÄYS */}
      <Card style={styles.addCard}>
        <Card.Content style={styles.addRow}>
          <PaperTextInput
            mode="outlined"
            style={styles.addInput}
            placeholder={i18n.t("glazeNamePlaceholder")}
            placeholderTextColor={theme.backgroundElement}
            value={newGlaze}
            onChangeText={setNewGlaze}
            dense
          />
          <PaperButton 
            mode="contained" 
            onPress={handleAddGlaze} 
            buttonColor={theme.primary}
            textColor={theme.backgroundElement}
            style={styles.addButton}>
            Lisää lasite
          </PaperButton>
        </Card.Content>
      </Card>

      {/* LASITELISTA */}
      <FlatList
        data={glazes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      <Modal visible={recipeModalVisible} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.recipeModalContainer}>
            <Text variant="headlineSmall" style={styles.modalTitle}>{selectedGlaze?.name}</Text>
            
            {recipeDetails.length > 0 ? (
              recipeDetails.map((r, i) => (
                <View key={i} style={styles.recipeRow}>
                  <Text style={styles.materialName}>{r.materialName}</Text>
                  <Text style={styles.percent}>{r.amount_perc} %</Text>
                </View>
              ))
            ) : (
              <Text style={{ marginBottom: 15, fontStyle: 'italic', color: '#666' }}>Tälle lasitteelle ei ole tallennettu reseptiä.</Text>
            )}
            
            <PaperButton mode="contained" style={{ marginTop: 20 }} onPress={() => setRecipeModalVisible(false)} buttonColor="#333">
              Sulje
            </PaperButton>
          </View>
        </View>
      </Modal>
      <AuthModal
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
        user={user}
        onUserChange={setUser}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    paddingHorizontal: 15, 
    backgroundColor: "#f5f5f5" 
  },
  headerRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginTop: 10, 
    marginBottom: 15 
  },
  headerTitle: { 
    fontWeight: 'bold', 
    color: '#333' 
  },
  addCard: {
    marginBottom: 20, 
    backgroundColor: "#fff" 
  },
  addRow: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  epInputs:{
        padding: 2,
        borderRadius: 5,
        fontSize: 15,
        backgroundColor: "rgba(251, 255, 251, 0.66)",
        marginRight: 8,
        marginBottom: 10,
  },
  addInput: { 
    flex: 1, 
    marginRight: 10, 
    backgroundColor: '#fff',
    color: 'black'
  },
  addButton: { 
    justifyContent: 'center' ,
  },
  glazeCard: { 
    marginBottom: 10, 
    backgroundColor: '#fff' 
  },
  deleteSwipe: { 
    backgroundColor: "red", 
    justifyContent: "center", 
    alignItems: "flex-end", 
    marginBottom: 10, 
    borderRadius: 8, 
    paddingRight: 10 
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    padding: 20 
  },
  recipeModalContainer: { 
    backgroundColor: '#fff', 
    padding: 25, 
    borderRadius: 12, 
    elevation: 5 
  },
  modalTitle: { 
    fontWeight: 'bold', 
    marginBottom: 15, 
    color: 'black'
  },
  recipeRow: { 
    flexDirection: 'row', 
    borderBottomWidth: 1, 
    color: 'black', 
    borderColor: '#eee', 
    paddingVertical: 12 
  },
  percent: {
    fontWeight: 'bold', 
    fontSize: 16,
    color: 'black',
  },
  materialName: {
    flex: 1, 
    fontSize: 16,
    color: 'black',

  },

  authError: {
  color: "#b91c1c",
  backgroundColor: "#fee2e2",
  padding: 12,
  borderRadius: 8,
  marginBottom: 15,
  fontSize: 13,
  },
  authMessage: {
    color: "#166534",
    backgroundColor: "#dcfce7",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 13,
  },

});