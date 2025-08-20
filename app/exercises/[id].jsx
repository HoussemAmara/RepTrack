import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Button,
  TextInput,
  StyleSheet,
  ImageBackground,
  Alert,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";

export default function ExerciseDetail() {
  const { id } = useLocalSearchParams(); // get the id from URL
  const router = useRouter();

  const [exercise, setExercise] = useState(null);
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [remainingTime, setRemainingTime] = useState(null);
  const [timerRunning, setTimerRunning] = useState(false);

  // ⏱ Start the timer
  const startTimer = (duration) => {
    if (remainingTime === null || remainingTime <= 0) {
      setRemainingTime(duration);
    }
    setTimerRunning(true);
  };

  // ⏱ Reset timer
  const resetTimer = (duration) => {
    setRemainingTime(duration);
    setTimerRunning(false);
  };

  // ⏱ Stop timer
  const stopTimer = () => {
    setTimerRunning(false);
  };

  // Countdown effect
  useEffect(() => {
    let interval;
    if (timerRunning && remainingTime > 0) {
      interval = setInterval(() => {
        setRemainingTime((prev) => prev - 1);
      }, 1000);
    } else if (remainingTime === 0) {
      setTimerRunning(false);
      Alert.alert("Timer Finished", "Rest time is over!");
    }
    return () => clearInterval(interval);
  }, [timerRunning, remainingTime]);

  // Save session
  const saveSession = async () => {
    try {
      const repsNum = parseInt(reps, 10);
      const weightNum = parseFloat(weight);

      if (!reps || Number.isNaN(repsNum) || repsNum <= 0) {
        Alert.alert("Validation", "Please enter a valid number of reps.");
        return;
      }
      if (!weight || Number.isNaN(weightNum) || weightNum <= 0) {
        Alert.alert("Validation", "Please enter a valid weight.");
        return;
      }
      if (!id) {
        Alert.alert("Error", "No exercise selected.");
        return;
      }

      // Format date as MM/DD
      const d = new Date();
      const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
      const today = `${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;

      const jsonValue = await AsyncStorage.getItem("exercises");
      const exercises = jsonValue ? JSON.parse(jsonValue) : [];

      const idx = exercises.findIndex((ex) => String(ex.id) === String(id));
      if (idx === -1) {
        Alert.alert("Error", "Exercise not found.");
        return;
      }

      const current = exercises[idx];
      const list = Array.isArray(current.sessions) ? [...current.sessions] : [];

      const newSession = { date: today, weight: weightNum, reps: repsNum };

      // If today's session exists → keep only better one
      const existingIndex = list.findIndex((s) => s.date === today);
      if (existingIndex !== -1) {
        const s = list[existingIndex];
        const isBetter =
          weightNum > s.weight || (weightNum === s.weight && repsNum > s.reps);
        if (isBetter) {
          list[existingIndex] = newSession;
        } else {
          Alert.alert("Info", "Existing session for today is already better or equal.");
        }
      } else {
        list.push(newSession);
      }

      exercises[idx] = { ...current, sessions: list };
      await AsyncStorage.setItem("exercises", JSON.stringify(exercises));
      setExercise(exercises[idx]); // refresh UI
      setWeight("");
      setReps("");
    } catch (e) {
      console.error("Error saving session:", e);
      Alert.alert("Error", "Could not save session.");
    }
  };

  // Load exercise
  useEffect(() => {
    const loadExercise = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem("exercises");
        const exercises = jsonValue ? JSON.parse(jsonValue) : [];

        const foundExercise = exercises.find((ex) => String(ex.id) === String(id));

        if (foundExercise) {
          setExercise(foundExercise);
        } else {
          Alert.alert("Error", "Exercise not found");
          router.back();
        }
      } catch (e) {
        console.error("Error loading exercise:", e);
      }
    };

    if (id) loadExercise();
  }, [id]);

  // Delete exercise
  // const deleteExercise = async () => {
  //   try {
  //     const jsonValue = await AsyncStorage.getItem("exercises");
  //     const exercises = jsonValue ? JSON.parse(jsonValue) : [];
  //     const updated = exercises.filter((ex) => String(ex.id) !== String(id));
  //     await AsyncStorage.setItem("exercises", JSON.stringify(updated));
  //     router.back();
  //   } catch (e) {
  //     console.error("Error deleting exercise:", e);
  //     Alert.alert("Error", "Could not delete exercise.");
  //   }
  // };

  if (!exercise)
    return <Text style={{ color: "#fff", marginTop: 20, textAlign: "center" }}>Loading...</Text>;

  const sessions = exercise?.sessions || [];
  const displayedSessions = showAll ? sessions : sessions.slice(0, 5);

  return (
    <>
      <Stack.Screen options={{ title: exercise.name }} />
      <ImageBackground
        source={require("@/assets/images/chrisBumsteadIcon.jpg")}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.overlay}>
          <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>{exercise.name}</Text>
            <Text style={styles.detail}>Target: {exercise.target}</Text>
            <Text style={styles.detail}>Sets: {exercise.sets}</Text>
            <Text style={styles.detail}>Reps: {exercise.reps}</Text>
            <Text style={styles.detail}>Rest: {exercise.rest}s</Text>
            <Text style={styles.detail}>Tempo: {exercise.tempo}</Text>

            {/* Timer */}
            <View style={styles.timerContainer}>
              <TouchableOpacity
                style={styles.timerCircle}
                onPress={() =>
                  timerRunning ? stopTimer() : startTimer(exercise.rest || 60)
                }
              >
                <Text style={styles.timerText}>
                  {remainingTime !== null ? remainingTime : exercise.rest}
                </Text>
                <Text style={{ color: "#fff", marginTop: 4, fontSize: 12 }}>
                  {timerRunning ? "Tap to Stop" : "Tap to Start"}
                </Text>
              </TouchableOpacity>

              <View style={{ marginTop: 20 }}>
                <Button
                  title="Reset Timer"
                  onPress={() => resetTimer(exercise.rest || 60)}
                  color="#FF6B00"
                />
              </View>
            </View>

            {/* Add session */}
            <Text style={styles.sessionTitle}>Add Session Log</Text>
            <TextInput
              style={styles.input}
              placeholder="Reps"
              keyboardType="numeric"
              value={reps}
              onChangeText={setReps}
              placeholderTextColor="#ccc"
            />
            <TextInput
              style={styles.input}
              placeholder="Weight"
              keyboardType="numeric"
              value={weight}
              onChangeText={setWeight}
              placeholderTextColor="#ccc"
            />
            <Button title="Add Session" onPress={saveSession} color="#FF6B00" />

            {/* Past sessions */}
            <Text style={[styles.sessionTitle, { marginTop: 30 }]}>Past Sessions</Text>
            {displayedSessions.length === 0 && (
              <Text style={styles.noSessions}>No sessions yet.</Text>
            )}
            {displayedSessions.map((s, i) => (
              <Text key={i} style={styles.sessionText}>
                {s.date} — {s.reps} reps @ {s.weight}kg
              </Text>
            ))}
            {sessions.length > 5 && (
              <TouchableOpacity onPress={() => setShowAll(!showAll)}>
                <Text style={{ color: "#4DA1FF", marginTop: 5 }}>
                  {showAll ? "Show Less" : "Show All"}
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>

          {/* <Button title="Delete Exercise" onPress={deleteExercise} color="#FF3B30" /> */}
        </View>
      </ImageBackground>
    </>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.75)" },
  container: { padding: 20 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 15, color: "#fff" },
  detail: { fontSize: 16, color: "#ddd", marginBottom: 8 },
  sessionTitle: {
    fontSize: 22,
    marginTop: 20,
    marginBottom: 10,
    color: "#fff",
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "#555",
    borderRadius: 6,
    padding: 12,
    marginBottom: 15,
    color: "#fff",
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  noSessions: { color: "#aaa", fontStyle: "italic" },
  sessionText: { color: "#eee", fontSize: 16, marginBottom: 6 },
  timerContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  timerCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: "#FF6B00",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  timerText: { color: "#fff", fontSize: 28, fontWeight: "bold" },
});
