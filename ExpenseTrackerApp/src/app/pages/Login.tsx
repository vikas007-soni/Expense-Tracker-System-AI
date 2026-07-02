import { View, StyleSheet } from 'react-native';
import React, { useEffect, useState } from 'react';
import CustomText from '../components/CustomText';
import CustomBox from '../components/CustomBox';
import { GestureHandlerRootView, TextInput } from 'react-native-gesture-handler';
import { Button } from '@gluestack-ui/themed';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoginService from '../api/LoginService';

type Props = {
  navigation: any;
};

const Login = ({ navigation }: Props) => {
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(false); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loginService = new LoginService();
  const SERVER_BASE_URL = "http://10.81.45.89:8000"; 

  const refreshToken = async () => {
    try {
      console.log('Inside Refresh token');

      const storedRefreshToken = await AsyncStorage.getItem('refreshToken');
      if (!storedRefreshToken) return false; // safety

      const response = await fetch(`${SERVER_BASE_URL}/auth/v1/refreshToken`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          token: storedRefreshToken,
        }),
      });

      if (response.ok) {
        const data = await response.json();

        await AsyncStorage.setItem('accessToken', data['accessToken']);
        await AsyncStorage.setItem('refreshToken', data['token']);

        console.log('Token refreshed successfully');
        return true;
      }

      return false;
    } catch (err) {
      console.log('Refresh token error', err);
      setError('Session expired. Please login again.');
      return false;
    }
  };

  const gotoHomePageWithLogin = async () => {
    if (!userName || !password) {
      setError('Please enter username and password'); // validation
      return;
    }

    try {
      setLoading(true);
      setError('');
      console.log(SERVER_BASE_URL);
      console.log('Inside Login');

      const response = await fetch(`${SERVER_BASE_URL}/auth/v1/login`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          username: userName,
          password: password,
        }),
      });

      if (response.ok) {
        const data = await response.json();

        await AsyncStorage.setItem('refreshToken', data['token']);
        await AsyncStorage.setItem('accessToken', data['accessToken']);

        console.log('Login success');

        navigation.navigate('Home', { name: 'Home' });
      } else {
        setError('Invalid username or password'); //  better UX
      }
    } catch (err) {
      console.log('Login error', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const gotoSignup = () => {
    navigation.navigate('SignUp');
  };

  useEffect(() => {
    const handleLogin = async () => {
      const isLogged = await loginService.isLoggedIn();
      setLoggedIn(isLogged);

      if (isLogged) {
        navigation.navigate('Home', { name: 'Home' });
      } else {
        const refreshed = await refreshToken();

        if (refreshed) {
          navigation.navigate('Home', { name: 'Home' });
        }
      }
    };

    handleLogin();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>

        {/* Decorative Background Layer */}
        <View style={styles.topGlow} />
        <View style={styles.bottomGlow} />

        {/* Brand Section */}
        <View style={styles.brandContainer}>
          <CustomText style={styles.appName}>Expense Tracker</CustomText>
          <CustomText style={styles.tagline}>
            Manage money. Build habits. Stay free.
          </CustomText>
        </View>

        {/* Login Card */}
        <CustomBox style={styles.loginBox}>
          <CustomText style={styles.title}>Welcome Back</CustomText>

          {error ? (
            <CustomText style={styles.errorText}>{error}</CustomText>
          ) : null}

          <TextInput
            placeholder="Username"
            value={userName}
            onChangeText={setUserName}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
          />

          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
            secureTextEntry
          />

          <Button
            onPress={gotoHomePageWithLogin} 
            style={[styles.primaryBtn, loading && { opacity: 0.6 }]}
            disabled={loading}
          >
            <CustomText style={styles.primaryBtnText}>
              {loading ? 'Signing in...' : 'Sign In'}
            </CustomText>
          </Button>

          <Button onPress={gotoSignup} style={styles.secondaryBtn}>
            <CustomText style={styles.secondaryBtnText}>
              Create new account
            </CustomText>
          </Button>
        </CustomBox>

      </View>
    </GestureHandlerRootView>
  );
};

export default Login;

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

  brandContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },

  appName: {
    fontSize: 30,
    fontWeight: '800',
    color: '#111827',
  },

  tagline: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 6,
    textAlign: 'center',
  },

  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 18,
    color: '#111827',
    textAlign: 'center',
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

  loginBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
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

  errorText: {
    color: '#DC2626',
    marginBottom: 10,
    textAlign: 'center',
  },
});