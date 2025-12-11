import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  FlatList,
  Linking,
  Dimensions,
  ActivityIndicator,
  StyleSheet,
  Image,
  Modal,
  Animated,
  Easing,
} from 'react-native';
import { Camera, CameraType, FlashMode } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';

const { width, height } = Dimensions.get('window');

const colors = {
  primary: '#FF0000',
  primaryDark: '#CC0000',
  accent: '#FF4C00',
  black: '#000000',
  darkGray: '#1A1A1A',
  gray: '#333333',
  lightGray: '#4D4D4D',
  white: '#FFFFFF',
  yellow: '#FFD700',
  background: '#0A0A0A',
  cardBg: '#1A1A1A',
  text: '#FFFFFF',
  textSecondary: '#CCCCCC',
  error: '#FF3333',
  success: '#00FF00',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.black,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  title: {
    fontWeight: '900',
    fontSize: 48,
    color: colors.white,
    marginBottom: 5,
    textAlign: 'center',
    letterSpacing: 2,
    textShadowColor: colors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  subtitle: {
    fontWeight: '600',
    fontSize: 18,
    color: colors.textSecondary,
    marginBottom: 40,
    textAlign: 'center',
    lineHeight: 24,
    letterSpacing: 1,
  },

  buttonGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  squareButton: {
    width: width * 0.42,
    height: width * 0.42,
    backgroundColor: colors.cardBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.primary,
    overflow: 'hidden',
    position: 'relative',
  },
  buttonIcon: {
    fontSize: 50,
    marginBottom: 15,
    color: colors.white,
  },
  buttonLabel: {
    fontWeight: '700',
    fontSize: 16,
    color: colors.white,
    letterSpacing: 1,
    position: 'absolute',
    bottom: 15,
    textAlign: 'center',
  },
  buttonGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary + '20',
  },

  scannerContainer: {
    flex: 1,
    backgroundColor: colors.black,
  },
  scannerOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerFrame: {
    width: width * 0.7,
    height: width * 0.7,
    borderWidth: 3,
    borderColor: colors.primary,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  scannerCorner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: colors.primary,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 5,
    borderLeftWidth: 5,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 5,
    borderRightWidth: 5,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 5,
    borderLeftWidth: 5,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 5,
    borderRightWidth: 5,
  },

  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBg,
    padding: 20,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 5,
  },
  qrIcon: {
    width: 60,
    height: 60,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  historyContent: {
    flex: 1,
  },
  historyText: {
    fontWeight: '500',
    fontSize: 16,
    color: colors.white,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  historyDate: {
    fontWeight: '400',
    fontSize: 14,
    color: colors.textSecondary,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: width * 0.95,
    height: height * 0.85,
    backgroundColor: colors.cardBg,
    padding: 25,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.primary,
  },
  modalTitle: {
    fontWeight: '800',
    fontSize: 24,
    color: colors.white,
    marginBottom: 20,
    textAlign: 'center',
    letterSpacing: 1,
  },
  imageContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.black,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.gray,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  imageControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 25,
    gap: 15,
  },
  closeButton: {
    backgroundColor: colors.black,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderWidth: 2,
    borderColor: colors.primary,
    flex: 1,
  },
  saveButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderWidth: 2,
    borderColor: colors.white,
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanWave: {
    position: 'absolute',
    width: width * 0.7,
    height: 10,
    backgroundColor: colors.primary + '80',
  },
  titleContainer: {
    position: 'relative',
    marginBottom: 30,
    alignItems: 'center',
  },
  titleUnderline: {
    width: 200,
    height: 4,
    backgroundColor: colors.primary,
    marginTop: 10,
  },
  statsContainer: {
    backgroundColor: colors.cardBg,
    padding: 20,
    marginBottom: 30,
    borderWidth: 2,
    borderColor: colors.primary,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontWeight: '800',
    fontSize: 28,
    color: colors.primary,
    marginBottom: 5,
  },
  statLabel: {
    fontWeight: '500',
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  featureBox: {
    backgroundColor: colors.cardBg,
    padding: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  featureTitle: {
    fontWeight: '700',
    fontSize: 20,
    color: colors.white,
    marginBottom: 10,
    letterSpacing: 1,
  },
  featureText: {
    fontWeight: '400',
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  backButton: {
    position: 'absolute',
    bottom: 30,
    width: 100,
    height: 100,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  backButtonText: {
    fontWeight: '700',
    fontSize: 16,
    color: colors.white,
    letterSpacing: 1,
  },
  buttonText: {
    fontWeight: '700',
    fontSize: 20,
    color: colors.white,
    letterSpacing: 1.5,
  },
  buttonTextSecondary: {
    color: colors.primary,
  },
});

class SimpleStorage {
  constructor() {
    this.history = [];
  }

  async saveQRCode(data, type = 'text') {
    try {
      const newItem = {
        id: Date.now().toString(),
        data: data,
        timestamp: new Date().toISOString(),
        type: type,
      };
      this.history = [newItem, ...this.history.slice(0, 49)];
      return newItem;
    } catch (error) {
      return null;
    }
  }

  async getHistory() {
    return this.history;
  }

  async clearHistory() {
    try {
      this.history = [];
      return true;
    } catch (error) {
      return false;
    }
  }

  async removeFromHistory(id) {
    try {
      this.history = this.history.filter(item => item.id !== id);
      return true;
    } catch (error) {
      return false;
    }
  }
}

const storage = new SimpleStorage();

const isImageUrl = (url) => {
  if (!url) return false;

  const isHttp = url.startsWith('http://') || url.startsWith('https://');
  if (!isHttp) return false;

  try {
    const withoutQuery = url.split('?')[0].split('#')[0];
    const lowerUrl = withoutQuery.toLowerCase();

    const imageExtensions = [
      '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp',
      '.svg', '.tiff', '.tif', '.ico', '.jfif', '.pjpeg', '.pjp'
    ];

    return imageExtensions.some(ext => lowerUrl.endsWith(ext));
  } catch (error) {
    return false;
  }
};

const isGifUrl = (url) => {
  if (!url) return false;
  const lowerUrl = url.toLowerCase();
  return lowerUrl.includes('.gif');
};

const getContentType = (data) => {
  if (!data) return 'text';

  if (data.startsWith('http://') || data.startsWith('https://')) {
    if (isImageUrl(data)) {
      return 'image';
    }
    return 'url';
  }

  if (data.startsWith('tel:')) return 'phone';
  if (data.startsWith('mailto:')) return 'email';
  if (data.startsWith('WIFI:')) return 'wifi';
  if (data.startsWith('BEGIN:VCARD')) return 'contact';
  if (data.startsWith('geo:')) return 'geo';
  if (data.length < 200) return 'text';

  return 'text';
};

const getIconForType = (type) => {
  switch (type) {
    case 'image': return '🖼️';
    case 'url': return '🔗';
    case 'phone': return '📱';
    case 'email': return '📧';
    case 'wifi': return '📶';
    case 'contact': return '👤';
    case 'geo': return '📍';
    default: return '📄';
  }
};

const openContent = (data, type) => {
  if (type === 'image' || isImageUrl(data)) {
    return 'showImage';
  } else if (type === 'url') {
    return 'openUrl';
  } else {
    return 'showAlert';
  }
};

export default function App() {
  const [screen, setScreen] = useState('home');
  const [recentScans, setRecentScans] = useState([]);
  const [allHistory, setAllHistory] = useState([]);
  const [hasPermission, setHasPermission] = useState(null);
  const [torch, setTorch] = useState(false);
  const lastScannedData = useRef(null);
  const lastScannedTime = useRef(0);

  const waveAnim = useRef(new Animated.Value(0)).current;
  const wavePosition = useRef(new Animated.Value(0)).current;
  const buttonGlowAnim1 = useRef(new Animated.Value(0)).current;
  const buttonGlowAnim2 = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        const { status } = await Camera.requestCameraPermissionsAsync();
        setHasPermission(status === 'granted');

        await loadRecentScans();

        setAppIsReady(true);
      } catch (e) {
        console.log('Error:', e);
        setAppIsReady(true);
      }
    }
    prepare();
  }, []);

  useEffect(() => {
    if (screen === 'home') {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(buttonGlowAnim1, {
            toValue: 1,
            duration: 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(buttonGlowAnim1, {
            toValue: 0.3,
            duration: 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(buttonGlowAnim2, {
            toValue: 1,
            duration: 1800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(buttonGlowAnim2, {
            toValue: 0.3,
            duration: 1800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else if (screen === 'scan') {
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(wavePosition, {
              toValue: width * 0.7,
              duration: 2000,
              easing: Easing.linear,
              useNativeDriver: true,
            }),
            Animated.timing(wavePosition, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
          Animated.loop(
            Animated.sequence([
              Animated.timing(waveAnim, {
                toValue: 1,
                duration: 500,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
              Animated.timing(waveAnim, {
                toValue: -1,
                duration: 500,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
              Animated.timing(waveAnim, {
                toValue: 0,
                duration: 500,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
              Animated.timing(waveAnim, {
                toValue: 1,
                duration: 500,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
              Animated.timing(waveAnim, {
                toValue: -1,
                duration: 500,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
              Animated.timing(waveAnim, {
                toValue: 0,
                duration: 500,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
            ])
          ),
        ])
      ).start();
    }
  }, [screen]);

  const loadRecentScans = async () => {
    const history = await storage.getHistory();
    setRecentScans(history.slice(0, 3));
    setAllHistory(history);
  };

  const showImage = (url) => {
    if (!url) return;

    setCurrentImageUrl(url);
    setImageLoading(true);
    setImageError(false);
    setImageModalVisible(true);
  };

  const handleBarCodeScanned = async ({ data }) => {
    const currentTime = Date.now();
    if (lastScannedData.current === data && currentTime - lastScannedTime.current < 2000) {
      return;
    }

    lastScannedData.current = data;
    lastScannedTime.current = currentTime;

    const contentType = getContentType(data);

    const savedItem = await storage.saveQRCode(data, contentType);
    await loadRecentScans();

    if (contentType === 'image' || isImageUrl(data)) {
      showImage(data);
      return;
    }

    let buttons = [
      {
        text: 'Закрыть',
        style: 'cancel',
      },
    ];

    if (contentType === 'url') {
      buttons.unshift({
        text: 'Открыть в браузере',
        onPress: () => {
          Linking.openURL(data).catch(err =>
            Alert.alert('Ошибка', 'Не удалось открыть ссылку')
          );
        },
      });
    } else if (contentType === 'phone') {
      buttons.unshift({
        text: 'Позвонить',
        onPress: () => {
          Linking.openURL(data);
        },
      });
    } else if (contentType === 'email') {
      buttons.unshift({
        text: 'Написать email',
        onPress: () => {
          Linking.openURL(data);
        },
      });
    }

    Alert.alert(
      'QR-КОД РАСПОЗНАН',
      `Тип: ${contentType}\n\n${data.substring(0, 100)}${data.length > 100 ? '...' : ''}`,
      buttons
    );
  };

  const renderHomeScreen = () => {
    const handleClearHistory = () => {
      Alert.alert(
        'ОЧИСТИТЬ ИСТОРИЮ',
        'Вы уверены, что хотите удалить всю историю?',
        [
          { text: 'Отмена', style: 'cancel' },
          {
            text: 'Очистить',
            style: 'destructive',
            onPress: async () => {
              await storage.clearHistory();
              setRecentScans([]);
              setAllHistory([]);
            },
          },
        ]
      );
    };

    const handleItemPress = (item) => {
      const action = openContent(item.data, item.type);

      if (action === 'showImage') {
        showImage(item.data);
      } else if (action === 'openUrl') {
        Linking.openURL(item.data).catch(err =>
          Alert.alert('ОШИБКА', 'Не удалось открыть ссылку')
        );
      } else {
        Alert.alert('СОДЕРЖИМОЕ QR-КОДА', item.data);
      }
    };

    const button1GlowOpacity = buttonGlowAnim1;
    const button2GlowOpacity = buttonGlowAnim2;

    return (
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              <View style={styles.titleContainer}>
                <Text style={styles.title}>QR SCANNER</Text>
                <View style={styles.titleUnderline} />
              </View>

              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{allHistory.length}</Text>
                  <Text style={styles.statLabel}>ВСЕГО СКАНОВ</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {allHistory.filter(item => item.type === 'image' || isImageUrl(item.data)).length}
                  </Text>
                  <Text style={styles.statLabel}>ИЗОБРАЖЕНИЙ</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {allHistory.filter(item => item.type === 'url' && !isImageUrl(item.data)).length}
                  </Text>
                  <Text style={styles.statLabel}>ССЫЛОК</Text>
                </View>
              </View>

              <View style={styles.buttonGrid}>
                <TouchableOpacity
                  style={styles.squareButton}
                  onPress={() => setScreen('scan')}
                  activeOpacity={0.8}
                >
                  <Animated.View style={[
                    styles.buttonGlow,
                    { opacity: button1GlowOpacity }
                  ]} />
                  <Text style={styles.buttonIcon}>📷</Text>
                  <Text style={styles.buttonLabel}>СКАНИРОВАТЬ QR</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.squareButton}
                  onPress={() => {
                    loadRecentScans();
                    setScreen('history');
                  }}
                  activeOpacity={0.8}
                >
                  <Animated.View style={[
                    styles.buttonGlow,
                    { opacity: button2GlowOpacity }
                  ]} />
                  <Text style={styles.buttonIcon}>📋</Text>
                  <Text style={styles.buttonLabel}>ПОСМОТРЕТЬ ИСТОРИЮ</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.featureBox}>
                <Text style={styles.featureTitle}>🖼️ ПРЕДПРОСМОТР ИЗОБРАЖЕНИЙ</Text>
                <Text style={styles.featureText}>
                  QR-коды с ссылками на изображения и GIF открываются прямо в приложении.
                </Text>
              </View>

              <View style={styles.featureBox}>
                <Text style={styles.featureTitle}>⚡ АВТОМАТИЧЕСКОЕ СКАНИРОВАНИЕ</Text>
                <Text style={styles.featureText}>
                  Просто наведите камеру на QR-код. Приложение автоматически распознает его.
                </Text>
              </View>

              {recentScans.length > 0 && (
                <View style={{ marginTop: 20 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <Text style={[styles.subtitle, { fontSize: 22, marginBottom: 0, textAlign: 'left' }]}>
                      ПОСЛЕДНИЕ СКАНИРОВАНИЯ
                    </Text>
                    <TouchableOpacity onPress={handleClearHistory}>
                      <Text style={{ color: colors.error, fontWeight: '700', fontSize: 16 }}>ОЧИСТИТЬ</Text>
                    </TouchableOpacity>
                  </View>

                  {recentScans.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.historyItem}
                      onPress={() => handleItemPress(item)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.qrIcon}>
                        <Text style={{ fontSize: 24 }}>{getIconForType(item.type)}</Text>
                      </View>
                      <View style={styles.historyContent}>
                        <Text style={styles.historyText} numberOfLines={1}>
                          {item.data.length > 40 ? item.data.substring(0, 40) + '...' : item.data}
                        </Text>
                        <Text style={styles.historyDate}>
                          {new Date(item.timestamp).toLocaleDateString('ru-RU')} • {item.type}
                        </Text>
                      </View>
                      <Text style={{ color: colors.primary, fontSize: 24 }}>▶</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Animated.View>
    );
  };

  const renderScanScreen = () => {
    if (hasPermission === null) {
      return (
        <View style={[styles.container, styles.centerContent]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.white, marginTop: 20, fontWeight: '600' }}>ЗАПРОС РАЗРЕШЕНИЯ НА КАМЕРУ...</Text>
        </View>
      );
    }

    if (hasPermission === false) {
      return (
        <View style={[styles.container, styles.centerContent]}>
          <Text style={[styles.title, { fontSize: 28 }]}>НЕТ ДОСТУПА К КАМЕРЕ</Text>
          <Text style={[styles.subtitle, { marginBottom: 30 }]}>
            ДЛЯ СКАНИРОВАНИЯ QR-КОДОВ НЕОБХОДИМ ДОСТУП К КАМЕРЕ
          </Text>
          <TouchableOpacity
            style={styles.squareButton}
            onPress={async () => {
              const { status } = await Camera.requestCameraPermissionsAsync();
              setHasPermission(status === 'granted');
            }}
          >
            <Text style={styles.buttonIcon}>🔓</Text>
            <Text style={styles.buttonLabel}>РАЗРЕШИТЬ ДОСТУП</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.squareButton, { marginTop: 20 }]}
            onPress={() => setScreen('home')}
          >
            <Text style={styles.buttonIcon}>🏠</Text>
            <Text style={styles.buttonLabel}>НА ГЛАВНУЮ</Text>
          </TouchableOpacity>
        </View>
      );
    }

    const waveX = waveAnim.interpolate({
      inputRange: [-1, 0, 1],
      outputRange: [-20, 0, 20],
    });

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.scannerContainer}>
          <Camera
            style={{ flex: 1 }}
            type={CameraType.back}
            onBarCodeScanned={handleBarCodeScanned}
            flashMode={torch ? FlashMode.torch : FlashMode.off}
            barCodeScannerSettings={{
              barCodeTypes: ['qr'],
            }}
          >
            <View style={styles.scannerOverlay}>
              <View style={styles.scannerFrame}>
                <View style={[styles.scannerCorner, styles.topLeft]} />
                <View style={[styles.scannerCorner, styles.topRight]} />
                <View style={[styles.scannerCorner, styles.bottomLeft]} />
                <View style={[styles.scannerCorner, styles.bottomRight]} />

                <Animated.View style={[
                  styles.scanWave,
                  {
                    transform: [
                      { translateY: wavePosition },
                      { translateX: waveX },
                    ],
                  },
                ]} />
              </View>

              <TouchableOpacity
                style={styles.backButton}
                onPress={() => setScreen('home')}
              >
                <Text style={styles.backButtonText}>НАЗАД</Text>
              </TouchableOpacity>
            </View>
          </Camera>
        </View>
      </SafeAreaView>
    );
  };

  const renderHistoryScreen = () => {
    const handleClearHistory = () => {
      Alert.alert(
        'ОЧИСТИТЬ ИСТОРИЮ',
        'ВЫ УВЕРЕНЫ, ЧТО ХОТИТЕ УДАЛИТЬ ВСЮ ИСТОРИЮ?',
        [
          { text: 'ОТМЕНА', style: 'cancel' },
          {
            text: 'ОЧИСТИТЬ',
            style: 'destructive',
            onPress: async () => {
              await storage.clearHistory();
              setAllHistory([]);
            },
          },
        ]
      );
    };

    const handleDeleteItem = (id) => {
      Alert.alert(
        'УДАЛИТЬ ЗАПИСЬ',
        'ВЫ УВЕРЕНЫ, ЧТО ХОТИТЕ УДАЛИТЬ ЭТУ ЗАПИСЬ?',
        [
          { text: 'ОТМЕНА', style: 'cancel' },
          {
            text: 'УДАЛИТЬ',
            style: 'destructive',
            onPress: async () => {
              await storage.removeFromHistory(id);
              loadRecentScans();
            },
          },
        ]
      );
    };

    const handleItemPress = (item) => {
      const action = openContent(item.data, item.type);

      if (action === 'showImage') {
        showImage(item.data);
      } else if (action === 'openUrl') {
        Linking.openURL(item.data).catch(err =>
          Alert.alert('ОШИБКА', 'Не удалось открыть ссылку')
        );
      } else {
        Alert.alert('СОДЕРЖИМОЕ QR-КОДА', item.data);
      }
    };

    return (
      <SafeAreaView style={styles.safeArea}>
        <FlatList
          data={allHistory}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.historyItem}
              onPress={() => handleItemPress(item)}
              activeOpacity={0.7}
            >
              <View style={styles.qrIcon}>
                <Text style={{ fontSize: 24 }}>{getIconForType(item.type)}</Text>
              </View>
              <View style={styles.historyContent}>
                <Text style={styles.historyText} numberOfLines={2}>
                  {item.data}
                </Text>
                <Text style={styles.historyDate}>
                  {new Date(item.timestamp).toLocaleString('ru-RU', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })} • {item.type.toUpperCase()}
                </Text>
              </View>
              <TouchableOpacity onPress={() => handleDeleteItem(item.id)} style={{ padding: 5 }}>
                <Text style={{ color: colors.error, fontSize: 18 }}>✕</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.content, { paddingTop: 20 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={[styles.centerContent, { paddingTop: 100 }]}>
              <Text style={{ fontSize: 80 }}>📭</Text>
              <Text style={[styles.subtitle, { marginTop: 20 }]}>
                ИСТОРИЯ СКАНИРОВАНИЙ ПУСТА{'\n'}
                ОТСКАНИРУЙТЕ ПЕРВЫЙ QR-КОД!
              </Text>
            </View>
          }
          ListHeaderComponent={
            <View style={{ marginBottom: 20 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[styles.title, { fontSize: 32, marginBottom: 5 }]}>ИСТОРИЯ</Text>
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }} onPress={handleClearHistory}>
                  <Text style={{ color: colors.error, fontWeight: '700', marginRight: 5, fontSize: 16 }}>ОЧИСТИТЬ ВСЕ</Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.subtitle, { textAlign: 'left', marginBottom: 0 }]}>
                ВСЕГО ЗАПИСЕЙ: {allHistory.length}
                {allHistory.filter(item => item.type === 'image' || isImageUrl(item.data)).length > 0 &&
                  ` (ИЗОБРАЖЕНИЙ: ${allHistory.filter(item => item.type === 'image' || isImageUrl(item.data)).length})`}
              </Text>
            </View>
          }
        />
        <TouchableOpacity
          style={[styles.squareButton, { margin: 20, alignSelf: 'center', width: 150, height: 150 }]}
          onPress={() => setScreen('home')}
        >
          <Text style={styles.buttonIcon}>🏠</Text>
          <Text style={styles.buttonLabel}>ГЛАВНАЯ</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  };

  const renderImageModal = () => (
    <Modal
      animationType="fade"
      transparent={true}
      visible={imageModalVisible}
      onRequestClose={() => setImageModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            {isGifUrl(currentImageUrl) ? 'GIF ИЗОБРАЖЕНИЕ' : 'ИЗОБРАЖЕНИЕ'}
          </Text>

          <View style={styles.imageContainer}>
            {imageLoading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={{ color: colors.white, marginTop: 10, fontWeight: '600' }}>
                  {isGifUrl(currentImageUrl) ? 'ЗАГРУЗКА GIF...' : 'ЗАГРУЗКА ИЗОБРАЖЕНИЯ...'}
                </Text>
              </View>
            )}

            {imageError && (
              <View style={styles.loadingContainer}>
                <Text style={{ color: colors.error, fontSize: 20, marginBottom: 10, fontWeight: '700' }}>
                  ОШИБКА ЗАГРУЗКИ
                </Text>
                <Text style={{ color: colors.white, textAlign: 'center', fontWeight: '500' }}>
                  Не удалось загрузить изображение
                </Text>
                <Text style={{ color: colors.textSecondary, textAlign: 'center', marginTop: 10, fontSize: 12 }}>
                  URL: {currentImageUrl.length > 50 ? currentImageUrl.substring(0, 50) + '...' : currentImageUrl}
                </Text>
              </View>
            )}

            <Image
              source={{ uri: currentImageUrl }}
              style={styles.previewImage}
              onLoadStart={() => {
                setImageLoading(true);
                setImageError(false);
              }}
              onLoadEnd={() => setImageLoading(false)}
              onError={() => {
                setImageLoading(false);
                setImageError(true);
              }}
            />
          </View>

          <View style={styles.imageControls}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setImageModalVisible(false)}
            >
              <Text style={styles.buttonText}>ЗАКРЫТЬ</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={() => {
                Linking.openURL(currentImageUrl).catch(err =>
                  Alert.alert('ОШИБКА', 'Не удалось открыть изображение')
                );
                setImageModalVisible(false);
              }}
            >
              <Text style={styles.buttonText}>ОТКРЫТЬ В БРАУЗЕРЕ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (!appIsReady) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.white, marginTop: 20 }}>ЗАГРУЗКА ПРИЛОЖЕНИЯ...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={colors.black} />
      {screen === 'home' && renderHomeScreen()}
      {screen === 'scan' && renderScanScreen()}
      {screen === 'history' && renderHistoryScreen()}
      {renderImageModal()}
    </>
  );
}