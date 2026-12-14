import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { Platform } from 'react-native';
import { RowzaneScreen } from '../components/RowzaneScreen';
import { RulesManifesto } from '../components/RulesManifesto';
import { FA } from '../copy/fa';
import { useRowzaneState } from '../state/RowzaneState';
import { COLORS } from '../theme/tokens';
import { ScreenShell } from './ScreenShell';

export type AppStackParamList = {
  Welcome: undefined;
  Home: undefined;
  Rowzanegar: undefined;
  Settings: undefined;
  Rules: undefined;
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

function WelcomeScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Welcome'>) {
  const { completeWelcome } = useRowzaneState();
  const handleEnter = useCallback(() => {
    completeWelcome();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  }, [completeWelcome, navigation]);

  return <RulesManifesto mode="welcome" onEnter={handleEnter} />;
}

function RulesScreen({
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'Rules'>) {
  return <RulesManifesto mode="rules" onBack={navigation.goBack} />;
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
  const { persistedState } = useRowzaneState();
  const initialRouteName = persistedState.welcomeShown ? 'Home' : 'Welcome';

  return (
    <NavigationContainer direction="rtl" theme={theme}>
      <Stack.Navigator
        initialRouteName={initialRouteName}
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
        <Stack.Screen name="Rules" component={RulesScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
