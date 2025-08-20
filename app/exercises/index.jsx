import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link, Stack } from "expo-router";

export default function ExercisesList() {
  const [sections, setSections] = useState([]);

  const loadExercises = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("exercises");
      const savedExercises = jsonValue ? JSON.parse(jsonValue) : [];

      const normalized = savedExercises.map((ex, i) => ({
        ...ex,
        id: ex?.id != null ? String(ex.id) : String(i),
        sessions: Array.isArray(ex.sessions) ? ex.sessions : [],
      }));

      const grouped = normalized.reduce((acc, exercise) => {
        const category = exercise?.target || "Other";
        if (!acc[category]) acc[category] = [];
        acc[category].push(exercise);
        return acc;
      }, {});

      const sectionArray = Object.keys(grouped).map((category) => ({
        title: category,
        data: grouped[category],
      }));

      setSections(sectionArray);
    } catch (e) {
      console.error("Failed to load exercises:", e);
    }
  };

  useEffect(() => {
    loadExercises();
  }, []);

  // // ✅ Clear all exercises
  // const clearExercises = async () => {
  //   Alert.alert(
  //     "Clear All",
  //     "Are you sure you want to delete all saved exercises?",
  //     [
  //       { text: "Cancel", style: "cancel" },
  //       {
  //         text: "Yes, Delete",
  //         style: "destructive",
  //         onPress: async () => {
  //           try {
  //             await AsyncStorage.removeItem("exercises");
  //             setSections([]); // reset UI
  //           } catch (e) {
  //             console.error("Failed to clear exercises:", e);
  //           }
  //         },
  //       },
  //     ]
  //   );
  // };

  return (
    <>
      <Stack.Screen options={{ title: "Exercises" }} />
      <ImageBackground
        source={require("@/assets/images/davidLaidDark.jpg")}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.overlay}>
          <Text style={styles.title}>Saved Exercises</Text>

          {/* <TouchableOpacity style={styles.clearButton} onPress={clearExercises}>
            <Text style={styles.clearButtonText}>Clear All Exercises</Text>
          </TouchableOpacity> */}

          {sections.length === 0 ? (
            <Text style={styles.noExercisesText}>No exercises saved yet.</Text>
          ) : (
            <SectionList
              sections={sections}
              keyExtractor={(item) => item.id}
              renderSectionHeader={({ section: { title } }) => (
                <Text style={styles.sectionHeader}>{title} Exercises:</Text>
              )}
              renderItem={({ item }) => (
                <Link
                  href={{
                    pathname: "/exercises/[id]", // ✅ route to dynamic page
                    params: { id: item.id }, // ✅ pass id as param
                  }}
                  asChild
                >
                  <TouchableOpacity
                    style={{
                      paddingVertical: 8,
                      borderBottomWidth: 1,
                      borderColor: "#444",
                    }}
                  >
                    <Text style={styles.exerciseName}>{item.name}</Text>
                  </TouchableOpacity>
                </Link>
              )}
            />
          )}
        </View>
      </ImageBackground>
    </>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.75)", padding: 20 },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#fff",
    textAlign: "center",
  },
  clearButton: {
    backgroundColor: "#FF4444",
    padding: 10,
    borderRadius: 10,
    marginBottom: 15,
    alignSelf: "center",
  },
  clearButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  sectionHeader: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFD700",
    marginTop: 15,
    marginBottom: 5,
  },
  noExercisesText: { color: "#aaa", fontStyle: "italic", textAlign: "center" },
  exerciseName: { fontSize: 18, color: "#fff", paddingVertical: 8 },
});
