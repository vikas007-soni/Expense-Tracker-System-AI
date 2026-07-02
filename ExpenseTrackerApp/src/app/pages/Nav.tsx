import { View, StyleSheet, TouchableOpacity } from 'react-native';
import React from 'react';
import { Avatar } from '@gluestack-ui/themed';
import CustomText from '../components/CustomText';
import { useNavigation } from '@react-navigation/native';

const Nav = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>

      <View>
        <CustomText style={styles.title}>
          Expense Tracker
        </CustomText>

        <CustomText style={styles.subtitle}>
          Welcome back
        </CustomText>
      </View>

      <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
        <Avatar>
          <CustomText>U</CustomText>
        </Avatar>
      </TouchableOpacity>

    </View>
  );
};

export default Nav;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    alignItems: 'center',
  },

  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },

  subtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
});