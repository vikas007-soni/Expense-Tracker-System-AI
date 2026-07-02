import { View, StyleSheet } from 'react-native';
import React, { useState } from 'react';
import CustomText from '../components/CustomText';
import CustomBox from '../components/CustomBox';
import { GestureHandlerRootView, TextInput } from 'react-native-gesture-handler';
import { Button } from '@gluestack-ui/themed';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Props = {
  navigation: any;
};

const SignUp = ({ navigation }: Props) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const SERVER_BASE_URL = "http://10.81.45.89:8000";

  const navigateToLoginScreen = async () => {
    try {
      // const SERVER_BASE_URL = "http://Expens-KongA-ChasZNdaOM4K-1208155051.ap-south-1.elb.amazonaws.com";
      const SERVER_BASE_URL = "http://10.81.45.89:8000";

      const response = await fetch(`${SERVER_BASE_URL}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({
          'first_name': firstName,
          'last_name': lastName,
          'email': email,
          'phone_number': phoneNumber,
          'password': password,
          'username': userName
        }),
      });

      const data = await response.json();
      console.log(data);
      console.log(data["accessToken"]);
      console.log(data["token"]);
      await AsyncStorage.setItem('accessToken', data["accessToken"]);
      await AsyncStorage.setItem('refreshToken', data["token"]);

      navigation.navigate('Home',  {name: 'Home'});
    } catch (error) {
      console.error('Error during sign up:', error);
    }
  };

  const gotLoginWithoutValidation = ()=>{
    navigation.navigate('Login', {name: 'Login'}); 
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>

        {/* Background Glow */}
        <View style={styles.topGlow} />
        <View style={styles.bottomGlow} />

        {/* Header */}
        <View style={styles.header}>
          <CustomText style={styles.title}>Create Account</CustomText>
          <CustomText style={styles.subtitle}>
            Join and start tracking your expenses
          </CustomText>
        </View>

        {/* Signup Card */}
        <CustomBox style={styles.card}>

          <TextInput
            placeholder="First Name"
            value={firstName}
            onChangeText={setFirstName}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
          />

          <TextInput
            placeholder="Last Name"
            value={lastName}
            onChangeText={setLastName}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
          />

          <TextInput
            placeholder="Username"
            value={userName}
            onChangeText={setUserName}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
          />

          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
          />

          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
            secureTextEntry
          />

          <TextInput
            placeholder="Phone Number"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
            keyboardType="phone-pad"
          />

          <Button onPressIn={navigateToLoginScreen} style={styles.primaryBtn}>
            <CustomText style={styles.primaryBtnText}>Sign Up</CustomText>
          </Button>

          <Button onPressIn={gotLoginWithoutValidation} style={styles.secondaryBtn}>
            <CustomText style={styles.secondaryBtnText}>
              Back to Login
            </CustomText>
          </Button>

        </CustomBox>

      </View>
    </GestureHandlerRootView>
  );
};

export default SignUp;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FC',
    justifyContent: 'center',
    padding: 20,
  },

  topGlow: {
    position: 'absolute',
    top: -120,
    left: -80,
    width: 200,
    height: 200,
    backgroundColor: '#4F46E5',
    borderRadius: 100,
    opacity: 0.15,
  },

  bottomGlow: {
    position: 'absolute',
    bottom: -120,
    right: -80,
    width: 220,
    height: 220,
    backgroundColor: '#6366F1',
    borderRadius: 110,
    opacity: 0.12,
  },

  header: {
    alignItems: 'center',
    marginBottom: 25,
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
  },

  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 6,
    textAlign: 'center',
  },

  card: {
    borderRadius: 20,
    padding: 20,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    color: '#111827',
  },

  primaryBtn: {
    backgroundColor: '#4F46E5',
    borderRadius: 14,
    marginTop: 10,
    paddingVertical: 12,
  },

  primaryBtnText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
  },

  secondaryBtn: {
    backgroundColor: '#EEF2FF',
    borderRadius: 14,
    marginTop: 10,
    paddingVertical: 12,
  },

  secondaryBtnText: {
    color: '#4F46E5',
    textAlign: 'center',
    fontWeight: '600',
  },
});