import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Heading from '../components/Heading';
import Expense from '../components/Expense';
import CustomBox from '../components/CustomBox';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomText from '../components/CustomText';
import { ExpenseDto } from '../pages/dto/ExpenseDto';

const Spends = ({ limit, refreshKey }: { limit?: number; refreshKey?: number }) => {
  const [expenses, setExpenses] = useState<ExpenseDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchExpenses();
  }, [refreshKey]);

  const fetchExpenses = async () => {
    try {
      const SERVER_BASE_URL = "http://10.81.45.89:8000";

      const accessToken = await AsyncStorage.getItem('accessToken');

      if (!accessToken) {
        throw new Error('No access token found.');
      }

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

      const transformedExpenses: ExpenseDto[] = data.map(
        (expense: any, index: number) => ({
          key: index + 1,
          amount: expense['amount'],
          merchant: expense['merchant'],
          currency: expense['currency'],
          createdAt: new Date(expense['created_at']),
        })
      );

      // setExpenses(transformedExpenses);
      const sorted = transformedExpenses.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
      );

      const finalExpenses = limit ? sorted.slice(0, limit) : sorted;

      setExpenses(finalExpenses);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Heading heading="Recent Spends" />

      <CustomBox style={styles.box}>

        {isLoading ? (
          <CustomText style={styles.message}>
            Loading expenses...
          </CustomText>
        ) : error ? (
          <CustomText style={[styles.message, styles.error]}>
            {error}
          </CustomText>
        ) : expenses.length === 0 ? (
          <CustomText style={styles.message}>
            No expenses found
          </CustomText>
        ) : (
          <View style={styles.expenses}>
            {expenses.map(expense => {
              const { key, ...rest } = expense;
              return <Expense key={key} {...rest} />;
            })}
          </View>
        )}

      </CustomBox>
    </View>
  );
};

export default Spends;

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
  },

  box: {
    borderRadius: 18,
    padding: 14,
  },

  expenses: {
    marginTop: 10,
  },

  message: {
    textAlign: 'center',
    color: '#6B7280',
    paddingVertical: 20,
    fontSize: 14,
  },

  error: {
    color: '#DC2626',
  },
});