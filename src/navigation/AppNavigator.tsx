import { DarkTheme, NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import React, { useCallback, useEffect } from 'react';
import { Platform } from 'react-native';
import { RooznegarScreen } from '../components/RooznegarScreen';
import { RowzaneScreen } from '../components/RowzaneScreen';
import { RulesManifesto } from '../components/RulesManifesto';
import { SettingsScreen } from '../components/SettingsScreen';
import { useRowzaneState } from '../state/RowzaneState';
import { COLORS } from '../theme/tokens';

export type AppStackParamList = {
  Welcome: undefined;
  Home: undefined;
  Rooznegar: undefined;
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

export function AppNavigator() {
  const { persistedState, env } = useRowzaneState();
  const navigation = useNavigationContainerRef<AppStackParamList>();
  useEffect(() => {
    return env.widget.subscribeOpenHome(() => {
      if (navigation.getCurrentRoute()?.name !== 'Home') {
        navigation.resetRoot({ index: 0, routes: [{ name: 'Home' }] });
      }
    });
  }, [env.widget, navigation]);

  const initialRouteName = persistedState.welcomeShown ? 'Home' : 'Welcome';

  return (
    <NavigationContainer ref={navigation} direction="rtl" theme={theme}>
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
        <Stack.Screen name="Rooznegar" component={RooznegarScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Rules" component={RulesScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
