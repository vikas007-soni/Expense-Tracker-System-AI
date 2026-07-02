import React, { useState } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomText from '../components/CustomText';

const AddExpense = ({ navigation }: any) => {
    const [amount, setAmount] = useState('');
    const [merchant, setMerchant] = useState('');
    const [currency, setCurrency] = useState('INR');
    const [loading, setLoading] = useState(false);

    const SERVER_BASE_URL = "http://10.81.45.89:8000";

    const handleSubmit = async () => {
        try {
            setLoading(true);

            const accessToken = await AsyncStorage.getItem('accessToken');
            const userId = await AsyncStorage.getItem('userId'); // assuming you store it

            const payload = {
                amount: parseFloat(amount),
                merchant,
                currency,
            };

            const response = await fetch(
                `${SERVER_BASE_URL}/expense/v1/addExpense`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-User-Id': userId || '',
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify(payload),
                }
            );

            const data = await response.json();

            if (response.ok && data === true) {
                Alert.alert('Success', 'Expense added successfully');
                navigation.goBack();
            } else {
                Alert.alert('Error', 'Failed to add expense');
            }

        } catch (err) {
            Alert.alert('Error', 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>

            <CustomText style={styles.title}>
                Add Cash Expense
            </CustomText>

            <CustomText style={styles.subtitle}>
                Enter cash expenses here so we can track your complete spending.
            </CustomText>

            <TextInput
                placeholder="Amount"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
                style={styles.input}
            />

            <TextInput
                placeholder="Merchant (e.g. Grocery Store)"
                value={merchant}
                onChangeText={setMerchant}
                style={styles.input}
            />

            <TextInput
                placeholder="Currency (INR)"
                value={currency}
                onChangeText={setCurrency}
                style={styles.input}
            />

            <TouchableOpacity
                style={styles.button}
                onPress={handleSubmit}
                disabled={loading}
            >
                <CustomText style={styles.buttonText}>
                    {loading ? 'Saving...' : 'Save Expense'}
                </CustomText>
            </TouchableOpacity>

        </View>
    );
};

export default AddExpense;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#F6F8FC',
    },

    title: {
        fontSize: 24,
        fontWeight: '800',
        marginBottom: 6,
        color: '#111827',
    },

    subtitle: {
        color: '#6B7280',
        marginBottom: 20,
    },

    input: {
        backgroundColor: '#FFFFFF',
        padding: 14,
        borderRadius: 12,
        marginBottom: 12,
    },

    button: {
        backgroundColor: '#4F46E5',
        padding: 14,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 10,
    },

    buttonText: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
});