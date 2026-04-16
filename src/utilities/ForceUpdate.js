import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { apiUrl } from '../api-services/api-constants';
import { compareVersions } from 'compare-versions';

const ForceUpdate = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [appChecked, setAppChecked] = useState(false);

  console.log('compareVersions:', compareVersions);

  const checkForUpdate = async () => {
    try {
      const currentVersion = DeviceInfo.getVersion();
      console.log('Current App Version:', currentVersion);

      // Fetch latest version info from backend
      const response = await fetch(`${apiUrl.BASEURL}${apiUrl.LATEST_VERSION}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Backend Response:', JSON.stringify(data, null, 2));

      const latestVersion = data.version;
      const forceUpdate = data.forceUpdate;

      console.log('Latest Version:', latestVersion, 'Force Update:', forceUpdate);

      // Defensive: check types before comparing
      if (
        typeof currentVersion !== 'string' ||
        typeof latestVersion !== 'string'
      ) {
        throw new Error(
          `Invalid version values! currentVersion: ${currentVersion}, latestVersion: ${latestVersion}`
        );
      }

      // Use .compare for compare-versions >= 7.x
      const result = compareVersions(currentVersion, latestVersion);
      console.log(
        `Compare result for (${currentVersion}, ${latestVersion}):`,
        result
      );

      if (result === -1) {
        // current app version < latest version
        if (forceUpdate) {
          setModalVisible(true); // Only show modal for force update
        } else {
          // Optional: show modal for non-forced updates if desired
          setModalVisible(true);
        }
      } else {
        setModalVisible(false);
      }
    } catch (error) {
      console.log('Error checking for updates:', error.message || error);
      // Optionally inform user or fail silently, depending on UX needs
    } finally {
      setAppChecked(true);
      console.log('App check completed, appChecked:', appChecked);
    }
  };

  useEffect(() => {
    console.log('Checking for updates...');
    checkForUpdate();
  }, []);

  useEffect(() => {
    console.log('Modal visibility state:', modalVisible);
  }, [modalVisible]);

  const handleUpdateNow = () => {
    const storeUrl =
      Platform.OS === 'ios'
        ? 'itms-apps://apps.apple.com/app/id<your-app-id>'
        : 'market://details?id=com.nithyaevents.userapp';
    console.log('Opening store URL:', storeUrl);
    Linking.openURL(storeUrl).catch(err =>
      console.log('Error opening app store:', err),
    );
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => {
          console.log('Modal close requested');
          setModalVisible(false);
        }}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>New Update Available</Text>
            <Text style={styles.modalMessage}>
              A new version of the app is available. Please update to continue
              using the app.
            </Text>
            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdateNow}>
              <Text style={styles.updateButtonText}>Update Now</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                console.log('Cancel button pressed');
                setModalVisible(false);
              }}>
              <Text style={styles.cancelButtonText}>Later</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    width: '80%',
    maxWidth: 350,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 250,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#23408B', // Changed back to original color for visibility
    marginBottom: 10,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  updateButton: {
    backgroundColor: '#32984D',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 30,
    marginBottom: 10,
    width: '100%',
    alignItems: 'center',
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#ccc',
    width: '100%',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#475569',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ForceUpdate;
