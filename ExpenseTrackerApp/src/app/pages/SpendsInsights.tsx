import { View, StyleSheet } from 'react-native';
import React from 'react';
import CustomText from '../components/CustomText';

const SpendsInsights = () => {
  const data = [
    { label: 'Status', value: 'At Risk', emoji: '⚠️' },
    { label: 'Monthly Limit', value: '₹30,000', emoji: '💰' },
    { label: 'Top Category', value: 'Shopping', emoji: '🛍️' },
  ];

  return (
    <View style={styles.container}>
      {data.map((item, index) => (
        <View key={index} style={styles.row}>
          <CustomText style={styles.emoji}>
            {item.emoji}
          </CustomText>

          <View>
            <CustomText style={styles.label}>
              {item.label}
            </CustomText>

            <CustomText style={styles.value}>
              {item.value}
            </CustomText>
          </View>
        </View>
      ))}
    </View>
  );
};

export default SpendsInsights;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 18,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },

  emoji: {
    fontSize: 20,
    marginRight: 10,
  },

  label: {
    fontSize: 12,
    color: '#6B7280',
  },

  value: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
});