
import { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, Text, TextInput } from "react-native-paper";

import { supabase } from "../lib/supabase";
import { useAppTheme } from "@/context/themeContext";
import { Colors } from "@/constants/theme";

export default function ResetPasswordScreen() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  const { colorScheme } = useAppTheme();
  const theme = Colors[colorScheme];
  const styles = createStyles(theme);

  useEffect(() => {
    const exchangeCode = async () => {
      if (!code) {
        setError("Palautuslinkki ei ole kelvollinen tai siitä puuttuu koodi.");
        return;
      }

      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        setError("Palautuslinkki on vanhentunut tai virheellinen. Pyydä uusi linkki.");
        return;
      }

      setReady(true);
    };

    exchangeCode();
  }, [code]);

  const handleUpdatePassword = async () => {
    setError("");
    setMessage("");

    if (password.length < 6) {
      setError("Salasanan on oltava vähintään 6 merkkiä.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Salasanat eivät täsmää.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message || "Salasanan vaihtaminen epäonnistui.");
      return;
    }

    setMessage("Salasana vaihdettu onnistuneesti!");

    setTimeout(() => {
      router.replace("/"); 
    }, 1500);
  };

  return (
    <View style={styles.container}>
      <Text variant="headlineSmall" style={styles.title}>
        Uusi salasana
      </Text>

      <Text variant="bodyMedium" style={styles.description}>
        Aseta tilillesi uusi salasana.
      </Text>

      {ready && (
        <>
          <TextInput
            mode="outlined"
            label="Uusi salasana"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
            textColor={theme.text}
            outlineColor={theme.border}
            activeOutlineColor={theme.primary}
          />

          <TextInput
            mode="outlined"
            label="Vahvista uusi salasana"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            style={styles.input}
            textColor={theme.text}
            outlineColor={theme.border}
            activeOutlineColor={theme.primary}
          />

          <Button
            mode="contained"
            onPress={handleUpdatePassword}
            loading={loading}
            disabled={loading}
            buttonColor={theme.primary}
            textColor="#FFFFFF"
          >
            Vaihda salasana
          </Button>
        </>
      )}

      {error !== "" && (
        <Text style={styles.error}>{error}</Text>
      )}

      {message !== "" && (
        <Text style={styles.success}>{message}</Text>
      )}
    </View>
  );
}

const createStyles = (theme: typeof Colors.light | typeof Colors.dark) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      padding: 24,
      backgroundColor: theme.background,
    },
    title: {
      color: theme.text,
      fontWeight: "bold",
      marginBottom: 10,
    },
    description: {
      color: theme.textSecondary,
      marginBottom: 24,
    },
    input: {
      marginBottom: 14,
      backgroundColor: theme.backgroundElement,
    },
    error: {
      color: theme.error,
      marginTop: 16,
    },
    success: {
      color: theme.success,
      marginTop: 16,
    },
  });
