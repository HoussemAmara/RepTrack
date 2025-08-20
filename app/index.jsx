import {View, Text, StyleSheet, ImageBackground,Pressable } from 'react-native'
import { useEffect } from "react";
import davidLaidImage from'@/assets/images/davidLaidDark.jpg'
import {Link} from 'expo-router'
import AsyncStorage from "@react-native-async-storage/async-storage";
import seedData from "@/assets/data/seedData.json";
const app=() =>{
  async function loadExercises() {
  try {
    const existing = await AsyncStorage.getItem("exercises");
    if (!existing || JSON.parse(existing).length === 0) {
      // Seed
      await AsyncStorage.setItem("exercises", JSON.stringify(seedData));
      console.log("Seed data loaded into storage");
    } else {
      console.log("Exercises already in storage");
    }
  } catch (error) {
    console.error("Error loading exercises:", error);
  }
}

  useEffect(() => {
    loadExercises();
  }, []);


  return (
    <View style={styles.container}>
      <ImageBackground 
      source={davidLaidImage}
      resizeMode='cover'
      style={styles.image}
      >
      <Text style={styles.text}>RepTrack</Text>
      <Link href="/createExercise" style={{marginHorizontal:'auto'}} asChild>
      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Add exercise</Text>
      </Pressable>
      </Link>
      <Link href="/exercises" style={{marginHorizontal:'auto'}} asChild>
      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Exercises</Text>
      </Pressable>
      </Link>
      </ImageBackground>
    </View>
  )
}
export default app
const styles =StyleSheet.create({
  container:{
    flex:1,
    flexDirection:'column',
  },
  image:{
    width:'100%',
    height:'100%',
    flex:1,
    resizeMode:'cover',
    justifyContent:'center',
  },
  text:{
    color:'white',
    fontSize:42,
    fontWeight: 'bold',
    textAlign:'center',
  },
  button:{
    justifyContent:'center',
    height:60,
    borderRadius:20,
    backgroundColor:'rgba(0,0,0,0.75)',
    padding:2,
    margin:2,
  },
  buttonText:{
    color:'white',
    fontSize:16,
    fontWeight:'bold',
    textAlign:'center',
    padding:4,

  }
})