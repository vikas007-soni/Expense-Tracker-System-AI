import React, { useCallback } from 'react';
import { SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import Spends from './Spends';
import CustomText from '../components/CustomText';
import { useFocusEffect } from '@react-navigation/native';

const AllExpenses = () => {
  const [refreshKey, setRefreshKey] = React.useState(0);

  useFocusEffect(
    useCallback(() => {
      setRefreshKey(prev => prev + 1);
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <CustomText style={styles.title}>
          All Expenses
        </CustomText>

        <Spends refreshKey={refreshKey} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default AllExpenses;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FC',
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
  },
});