import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  ScrollView,
  ImageBackground,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack } from "expo-router";


export default function CreateExerciseScreen() {
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [sets, setSets] = useState("");
  const [targetReps, setTargetReps] = useState("");
  const [rest, setRest] = useState("");
  const [tempo, setTempo] = useState("");
  
  const [date, setDate] = useState("");
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");
  const [sessions, setSessions] = useState([]);
  
  const handleAddSession = () => {
    if (!date || !reps || !weight) {
      return alert("Please enter date, reps, and weight");
    }

    const newSession = {
      date,
      reps: Number(reps),
      weight: Number(weight),
    };

    setSessions([...sessions, newSession]);
    setDate("");
    setReps("");
    setWeight("");
  };

  const handleSaveExercise = async () => {
  if (!name.trim()) {
    alert("Please enter the exercise name");
    return;
  }

  const newExercise = {
    id: Date.now().toString(),
    name,
    target,
    sets: Number(sets),
    reps: targetReps,
    rest: Number(rest),
    tempo,
    sessions,
  };

  try {
    // Get existing exercises array from storage
    const jsonValue = await AsyncStorage.getItem("exercises");
    const exercises = jsonValue != null ? JSON.parse(jsonValue) : [];

    // Add new exercise
    exercises.push(newExercise);

    // Save updated array back to storage
    await AsyncStorage.setItem("exercises", JSON.stringify(exercises));

    alert("Exercise saved!");

    // Clear form
    setName("");
    setTarget("");
    setRest("");
    setTempo("");
    setSessions([]);
  } catch (e) {
    console.error("Error saving exercise:", e);
    alert("Failed to save exercise");
  }
};


  const formatDate = (dateString) => {
    const parts = dateString.split("/"); // expecting MM/DD/YYYY or MM/DD
    if (parts.length >= 2) {
      return `${parts[0]}/${parts[1]}`; // Month/Day only
    }
    return dateString;
  };

  return (
    <>
    
          <Stack.Screen options={{ title: "Add Exercise" }} />
    <ImageBackground
      source={require("@/assets/images/davidLaidDark.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.overlay}>
          <Text style={styles.title}>Create Exercise</Text>

          {/* Exercise Name */}
          <Text style={styles.label}>Exercise Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Bench Press"
            placeholderTextColor="#888"
          />

          {/* Target Muscle Dropdown */}
          <Text style={styles.label}>Target Muscle</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={target}
              onValueChange={(value) => setTarget(value)}
              dropdownIconColor="#000"
              style={styles.picker}
              mode="dropdown"
            >
              <Picker.Item label="Chest" value="Chest" color="#000" />
              <Picker.Item label="Legs" value="Legs" color="#000" />
              <Picker.Item label="Shoulders" value="Shoulders" color="#000" />
              <Picker.Item label="Arms" value="Arms" color="#000" />
              <Picker.Item label="Back" value="Back" color="#000" />
              <Picker.Item label="Abs" value="Abs" color="#000" />
            </Picker>
          </View>

          {/* SETS */}
          <Text style={styles.label}>SETS</Text>
          <TextInput
            style={styles.input}
            value={sets}
            onChangeText={setSets}
            placeholder="e.g. 5"
            keyboardType="numeric"
            placeholderTextColor="#888"
          />
          
          {/* REPS */}
          <Text style={styles.label}>REPS</Text>
          <TextInput
            style={styles.input}
            value={targetReps}
            onChangeText={setTargetReps}
            placeholder="e.g. 8-12"
            keyboardType="numeric"
            placeholderTextColor="#888"
          />
          
          {/* Rest */}
          <Text style={styles.label}>REST</Text>
          <TextInput
            style={styles.input}
            value={rest}
            onChangeText={setRest}
            placeholder="e.g. 120"
            keyboardType="numeric"
            placeholderTextColor="#888"
          />

          {/* Tempo */}
          <Text style={styles.label}>Tempo</Text>
          <TextInput
            style={styles.input}
            value={tempo}
            onChangeText={setTempo}
            placeholder="e.g. 2-0-2"
            placeholderTextColor="#888"
          />

          {/* Add Session */}
          <Text style={styles.label}>Log Session</Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="MM/DD/YYYY"
            placeholderTextColor="#888"
          />
          <TextInput
            style={styles.input}
            value={reps}
            onChangeText={setReps}
            placeholder="Reps"
            keyboardType="numeric"
            placeholderTextColor="#888"
          />
          <TextInput
            style={styles.input}
            value={weight}
            onChangeText={setWeight}
            placeholder="Weight (kg)"
            keyboardType="numeric"
            placeholderTextColor="#888"
          />
          <Button title="Add Session" onPress={handleAddSession} color="#1DB954" />

          {/* Show past sessions */}
          <Text style={[styles.label, { marginTop: 20 }]}>Past Sessions</Text>
          {sessions.length === 0 && (
            <Text style={{ color: "#888", fontStyle: "italic" }}>
              No sessions yet.
            </Text>
          )}
          {sessions.map((s, index) => (
            <Text key={index} style={{ color: "#fff" }}>
              {formatDate(s.date)} — {s.reps} reps @ {s.weight}kg
            </Text>
          ))}

          {/* Save exercise */}
          <View style={styles.button}>
            <Button
              title="Save Exercise"
              onPress={handleSaveExercise}
              color="#FF6B00"
            />
          </View>
        </View>
      </ScrollView>
    </ImageBackground>
    </>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    backgroundColor: "rgba(0,0,0,0.75)",
    padding: 20,
    borderRadius: 10,
  },
  container: {
    padding: 20,
    flexGrow: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#fff",
    textAlign: "center",
  },
  label: {
    fontSize: 16,
    marginTop: 10,
    color: "#ccc",
  },
  input: {
    borderWidth: 1,
    borderColor: "#555",
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 10,
    borderRadius: 5,
    marginTop: 5,
    color: "#fff",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#555",
    borderRadius: 5,
    overflow: "hidden",
    marginTop: 5,
    backgroundColor: "#000", // black background
  },
  picker: {
    color: "#fff", // white text
  },
  button: {
    marginTop: 20,
  },
});
