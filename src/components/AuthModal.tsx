
import { useEffect, useState } from "react";
import { Modal, StyleSheet, View } from "react-native";
import {
  Avatar,
  Button as PaperButton,
  Text,
  TextInput,
} from "react-native-paper";
import type { User } from "@supabase/supabase-js";

import { supabase } from "../lib/supabase";
import { mergeGuestDataToUser } from "../lib/db";
import { useAppTheme } from "@/context/themeContext";
import { Colors } from "@/constants/theme";

type AuthModalProps = {
  visible: boolean;
  onClose: () => void;
  user: User | null;
  onUserChange: (user: User | null) => void;
};

export default function AuthModal({
  visible,
  onClose,
  user,
  onUserChange,
}: AuthModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPassword, setForgotPassword] = useState(false);

  const { colorScheme } = useAppTheme();
  const theme = Colors[colorScheme];

  // Kuunnellaan Supabasen kirjautumistilan muutoksia
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      onUserChange(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      onUserChange(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [onUserChange]);

  const handleAuth = async (isSignUp: boolean) => {
    setAuthError("");
    setAuthMessage("");

    if (!email.trim() || !password) {
      setAuthError("Täytä sähköposti ja salasana.");
      return;
    }

    if (isSignUp && password.length < 6) {
      setAuthError("Salasanan on oltava vähintään 6 merkkiä.");
      return;
    }

    setAuthLoading(true);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        if (data.user && data.session) {
          await mergeGuestDataToUser(data.user.id);
          onClose();
        } else {
          setAuthMessage(
            "Tarkista sähköpostisi ja vahvista tilisi."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        onClose();
      }

      setEmail("");
      setPassword("");
    } catch (error: any) {
      if (error.code === "invalid_credentials") {
        setAuthError("Virheellinen sähköpostiosoite tai salasana.");
      } else if (error.code === "email_not_confirmed") {
        setAuthError("Vahvista ensin sähköpostiosoitteesi.");
      } else {
        setAuthError(error.message || "Jokin meni pieleen.");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setAuthError("Uloskirjautuminen epäonnistui.");
      return;
    }

    onClose();
  };

  const handlePasswordReset = async () => {
    setAuthError("");
    setAuthMessage("");

    if (!email.trim()) {
        setAuthError("Anna ensin sähköpostiosoitteesi.");
        return;
    }

    setAuthLoading(true);

    try {
        const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
            redirectTo: "myapp://reset-password",
        }
        );

        if (error) throw error;

        setAuthMessage(
        "Salasanan palautuslinkki lähetettiin sähköpostiisi. Tarkista myös roskapostikansio."
        );
    } catch (error: any) {
        setAuthError(
        error.message || "Salasanan palautusviestin lähettäminen epäonnistui."
        );
    } finally {
        setAuthLoading(false);
    }
   };


  const styles = createStyles(theme);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {user ? (
            <View style={styles.loggedInContainer}>
              <Avatar.Icon
                size={64}
                icon="account"
                style={styles.avatar}
              />

              <Text variant="titleMedium" style={styles.title}>
                Olet kirjautunut sisään
              </Text>

              <Text variant="bodyMedium" style={styles.secondaryText}>
                {user.email}
              </Text>

              <PaperButton
                mode="contained"
                onPress={handleLogout}
                buttonColor={theme.primary}
                textColor="#FFFFFF"
                style={styles.fullButton}
              >
                Kirjaudu ulos
              </PaperButton>

              <PaperButton mode="text" onPress={onClose}>
                Sulje
              </PaperButton>
            </View>
          ) : (
            <View>
              <Text variant="headlineSmall" style={styles.title}>
                Pilvitallennus
              </Text>

              <Text variant="bodyMedium" style={styles.secondaryText}>
                Kirjaudu sisään tai luo tili pitääksesi lasitteesi
                tallessa ja synkronoituna laitteiden välillä.
              </Text>

              <TextInput
                mode="outlined"
                label="Sähköposti"
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setAuthError("");
                }}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
                textColor={theme.text}
                outlineColor={theme.border}
                activeOutlineColor={theme.primary}
              />

              
        {!forgotPassword && (
        <TextInput
            mode="outlined"
            label="Salasana"
            value={password}
            onChangeText={(value) => {
            setPassword(value);
            setAuthError("");
            }}
            secureTextEntry={!showPassword}
            style={styles.input}
            textColor={theme.text}
            outlineColor={theme.border}
            activeOutlineColor={theme.primary}
            right={
            <TextInput.Icon
                icon={showPassword ? "eye-off" : "eye"}
                onPress={() => setShowPassword(!showPassword)}
            />
            }
        />
        )}

        {authError !== "" && (
        <Text style={styles.authError}>{authError}</Text>
        )}

        {authMessage !== "" && (
        <Text style={styles.authMessage}>{authMessage}</Text>
        )}

        {forgotPassword ? (
        <>
            <PaperButton
            mode="contained"
            onPress={handlePasswordReset}
            loading={authLoading}
            disabled={authLoading}
            buttonColor={theme.primary}
            textColor="#FFFFFF"
            style={styles.fullButton}
            >
            Lähetä palautuslinkki
            </PaperButton>

            <PaperButton
            mode="text"
            onPress={() => {
                setForgotPassword(false);
                setAuthError("");
                setAuthMessage("");
            }}
            >
            Takaisin kirjautumiseen
            </PaperButton>
        </>
        ) : (
        <>
            <PaperButton
            mode="text"
            onPress={() => {
                setForgotPassword(true);
                setAuthError("");
                setAuthMessage("");
            }}
            >
            Unohtuiko salasana?
            </PaperButton>

            <View style={styles.buttonRow}>
            <PaperButton
                mode="outlined"
                onPress={() => handleAuth(true)}
                disabled={authLoading}
                style={styles.halfButton}
                textColor={theme.primary}
            >
                Luo tili
            </PaperButton>

            <PaperButton
                mode="contained"
                onPress={() => handleAuth(false)}
                loading={authLoading}
                disabled={authLoading}
                buttonColor={theme.primary}
                textColor="#FFFFFF"
                style={styles.halfButton}
            >
                Kirjaudu
            </PaperButton>
            </View>
        </>
        )}


              <PaperButton mode="text" onPress={onClose}>
                Peruuta
              </PaperButton>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (
  theme: typeof Colors.light | typeof Colors.dark
) =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "center",
      padding: 20,
    },
    modalContainer: {
      backgroundColor: theme.backgroundElement,
      padding: 25,
      borderRadius: 12,
      elevation: 5,
    },
    loggedInContainer: {
      alignItems: "center",
    },
    avatar: {
      backgroundColor: theme.primary,
      marginBottom: 15,
    },
    title: {
      color: theme.text,
      marginBottom: 15,
      fontWeight: "bold",
    },
    secondaryText: {
      color: theme.textSecondary,
      marginBottom: 20,
    },
    input: {
      marginBottom: 10,
      backgroundColor: theme.backgroundElement,
    },
    buttonRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 15,
      gap: 10,
    },
    halfButton: {
      flex: 1,
    },
    fullButton: {
      width: "100%",
      marginBottom: 10,
    },
    authError: {
      color: theme.error,
      backgroundColor: theme.backgroundSelected,
      padding: 12,
      borderRadius: 8,
      marginBottom: 15,
      fontSize: 13,
    },
    authMessage: {
      color: theme.success,
      backgroundColor: theme.backgroundSelected,
      padding: 12,
      borderRadius: 8,
      marginBottom: 15,
      fontSize: 13,
    },
  });
