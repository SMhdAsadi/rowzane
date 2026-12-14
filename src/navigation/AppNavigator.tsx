import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import React from 'react';
import { Platform } from 'react-native';
import { RowzaneScreen } from '../components/RowzaneScreen';
import { FA } from '../copy/fa';
import { COLORS } from '../theme/tokens';
import { ScreenShell } from './ScreenShell';

export type AppStackParamList = {
  Welcome: undefined;
  Home: undefined;
  Rowzanegar: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: COLORS.bg,
    card: COLORS.bg,
    text: COLORS.textPrimary,
    primary: COLORS.accent,
    border: COLORS.border,
  },
};

function WelcomeScreen() {
  return <ScreenShell title={FA.appName} />;
}

function RowzanegarScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Rowzanegar'>) {
  return (
    <ScreenShell title={FA.metrics.heatmapLabel} onBack={navigation.goBack} />
  );
}

function SettingsScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Settings'>) {
  return (
    <ScreenShell
      title={FA.navigation.settings}
      titleTestID="settings-title"
      onBack={navigation.goBack}
    />
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer direction="rtl" theme={theme}>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          animation: Platform.OS === 'android' ? 'slide_from_left' : 'default',
          contentStyle: { backgroundColor: COLORS.bg },
        }}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Home" component={RowzaneScreen} />
        <Stack.Screen name="Rowzanegar" component={RowzanegarScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
