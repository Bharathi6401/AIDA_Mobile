import React, { useState } from 'react';
import {
    View,
    TextInput,
    Button,
    Text,
    StyleSheet,
    useColorScheme,
} from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { Redirect } from 'expo-router';

export default function LoginScreen() {
    const { login, isLoading, token } = useAuthStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const theme = useColorScheme();

    if (token) {
        return <Redirect href="/home" />;
    }

    const handleLogin = async () => {
        try {
            await login(email, password);
        } catch (err: any) {
            setError('Login failed. Check credentials.');
        }
    };

    const isDark = theme === 'dark';
    const themedStyles = styles(isDark);

    return (
        <View style={themedStyles.container}>
            <Text style={themedStyles.label}>Email</Text>
            <TextInput
                style={themedStyles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                placeholder="Enter your email"
                placeholderTextColor={isDark ? '#aaa' : '#666'}
            />
            <Text style={themedStyles.label}>Password</Text>
            <TextInput
                style={themedStyles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Enter your password"
                placeholderTextColor={isDark ? '#aaa' : '#666'}
            />
            <Button title={isLoading ? 'Logging in...' : 'Login'} onPress={handleLogin} />
            {error && <Text style={themedStyles.error}>{error}</Text>}
        </View>
    );
}

const styles = (isDark: boolean) =>
    StyleSheet.create({
        container: {
            padding: 16,
            flex: 1,
            justifyContent: 'center',
            backgroundColor: isDark ? '#000' : '#fff',
        },
        label: {
            color: isDark ? '#fff' : '#000',
            marginBottom: 4,
        },
        input: {
            borderWidth: 1,
            borderColor: isDark ? '#555' : '#ccc',
            backgroundColor: isDark ? '#222' : '#fff',
            color: isDark ? '#fff' : '#000',
            padding: 10,
            marginBottom: 16,
            borderRadius: 6,
        },
        error: {
            color: 'red',
            marginTop: 10,
        },
    });
