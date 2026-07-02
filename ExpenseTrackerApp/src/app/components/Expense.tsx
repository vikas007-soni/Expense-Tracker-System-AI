import { View, StyleSheet } from 'react-native';
import React from 'react';
import CustomText from '../components/CustomText';

type ExpenseProps = {
  amount: number;
  merchant: string;
  currency: string;
  createdAt: Date;
};

const Expense = ({ amount, merchant, currency, createdAt }: ExpenseProps) => {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <View style={styles.container}>

      <View style={styles.iconBox}>
        <CustomText style={styles.icon}>💳</CustomText>
      </View>

      <View style={styles.middle}>
        <CustomText style={styles.merchant}>
          {merchant}
        </CustomText>

        <CustomText style={styles.date}>
          {formatDate(createdAt)}
        </CustomText>
      </View>

      <CustomText style={styles.amount}>
        {currency} {amount.toFixed(2)}
      </CustomText>

    </View>
  );
};

export default Expense;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
  },

  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  icon: {
    fontSize: 18,
  },

  middle: {
    flex: 1,
    marginLeft: 12,
  },

  merchant: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },

  date: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },

  amount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4F46E5',
  },
});