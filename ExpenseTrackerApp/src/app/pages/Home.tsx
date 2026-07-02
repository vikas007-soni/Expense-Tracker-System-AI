import React, { useEffect, useState, useCallback } from 'react';
import { SafeAreaView, StyleSheet, View, ScrollView, RefreshControl } from 'react-native';
import { GluestackUIProvider } from '@gluestack-ui/themed';
import { config } from '@gluestack-ui/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ExpenseTrackerGraph from '../pages/ExpenseTrackerGraph';
import { useFocusEffect } from '@react-navigation/native';
import { initMessageListener } from '../listeners/MessageListener';

import Nav from './Nav';
import Spends from './Spends';
import SpendsInsights from './SpendsInsights';
import CustomText from '../components/CustomText';
import { Button } from '@gluestack-ui/themed';

const Home = ({navigation}: any) => {
  const [totalSpent, setTotalSpent] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    initMessageListener();
  }, []);

  const gotToAddCashExpenses = () => {
    navigation.navigate('AddExpense');
  };

  const gotToAllExpenses = () => {
    navigation.navigate('AllExpenses');
  };

  // Centralized function to fetch data and recalculate totals
  const calculateTotal = async () => {
    try {
      const SERVER_BASE_URL = "http://10.81.45.89:8000";
      const accessToken = await AsyncStorage.getItem('accessToken');
      console.log(accessToken);

      const response = await fetch(
        `${SERVER_BASE_URL}/expense/v1/getExpense`,
        {
          method: 'GET',
          headers: {
            'X-Requested-With': 'XMLHttpRequest',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();

      const total = data.reduce((sum: number, item: any) => {
        return sum + (item.amount || 0);
      }, 0);

      setTotalSpent(total);

      // Trigger child components (Spends, SpendsInsights) to update
      setRefreshKey(prev => prev + 1);

    } catch (err) {
      console.log('Error calculating total:', err);
    } finally {
      // Ensure the loading spinner disappears when done
      setRefreshing(false);
    }
  };

  // Triggers when the user manually pulls down the ScrollView
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    calculateTotal();
  }, []);

  // Automatically fetches fresh data whenever the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      calculateTotal();
    }, [])
  );

  return (
    <GluestackUIProvider config={config}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh} 
              colors={['#4F46E5']} // Spinner color for Android
              tintColor={'#4F46E5'} // Spinner color for iOS
            />
          }
        >

          <Nav />

          {/* HERO */}
          <View style={styles.heroCard}>
            <CustomText style={styles.heroTitle}>
              Digital Paymts Tracked📱
            </CustomText>

            <CustomText style={styles.heroSmallTitle}>
              Add Cash Expenses If Done 💵
              
            </CustomText>

            <CustomText style={styles.heroSubtitle}>
              Track every rupee and stay financially aware.
            </CustomText>
          </View>

          <Button onPressIn={gotToAddCashExpenses} style={styles.addExpenseBtn}>
            <CustomText style={styles.addExpenseText}>
              $ Add Cash Expenses
            </CustomText>
          </Button>

          {/* TOTAL SPENT */}
          <View style={styles.totalCard}>
            <CustomText style={styles.totalLabel}>
              Total Spent This Month
            </CustomText>

            <CustomText style={styles.totalAmount}>
              ₹ {totalSpent.toFixed(2)}
            </CustomText>
          </View>

          <View style={styles.section}>
            <CustomText style={styles.sectionTitle}>
              Expense Limit Tracker
            </CustomText>
            <ExpenseTrackerGraph totalSpent={totalSpent} limit={30000} />
          </View>

          {/* INSIGHTS */}
          <View style={styles.section}>
            <CustomText style={styles.sectionTitle}>
              Spending Insights
            </CustomText>

            <SpendsInsights key={`insights-${refreshKey}`} />
          </View>

          {/* TRANSACTIONS */}
          <View style={styles.section}>
            <CustomText style={styles.sectionTitle}>
              Recent Transactions
            </CustomText>

            <Spends key={`spends-${refreshKey}`} limit={3} />
          </View>

          <Button onPressIn={gotToAllExpenses} style={styles.addAllExpensesBtn}>
            <CustomText style={styles.addAllExpensesText}>
              $ Show All Expenses
            </CustomText>
          </Button>

        </ScrollView>
      </SafeAreaView>
    </GluestackUIProvider>
  );
};

export default Home;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F8FC',
  },

  heroCard: {
    backgroundColor: '#4F46E5',
    margin: 16,
    padding: 20,
    borderRadius: 20,
  },

  heroTitle: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '800',
  },

  heroSmallTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center'
  },

  heroSubtitle: {
    color: '#E0E7FF',
    marginTop: 6,
  },

  totalCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 10,
    padding: 18,
    borderRadius: 20,
  },

  totalLabel: {
    color: '#6B7280',
  },

  totalAmount: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827',
    marginTop: 6,
  },

  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
    color: '#111827',
  },

  addExpenseBtn: {
    backgroundColor: '#814172a6',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
  },

  addExpenseText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  addAllExpensesBtn: {
    backgroundColor: '#884aaaa9',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
  },

  addAllExpensesText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
