import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { usePreview } from '@/context/PreviewContext';
import api, { gdprAPI, treeAPI, exportAPI, personsAPI, linksAPI } from '@/services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AdBanner from '@/components/AdBanner';
import { useTranslation } from 'react-i18next';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import * as Print from 'expo-print';
import * as MailComposer from 'expo-mail-composer';

export default function ProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user, logout, isAdmin } = useAuth();
  const { isPreviewMode: contextPreviewMode } = usePreview();
  const { t } = useTranslation();
  const isPreviewMode = params.preview === 'true' || contextPreviewMode;
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [clearingTree, setClearingTree] = useState(false);
  const [downloadingJSON, setDownloadingJSON] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);

  const performLogout = async () => {
    setLoggingOut(true);
    try {
      // Clear all local storage
      await AsyncStorage.clear();
      // Call logout from context
      await logout();
      // Navigate to home
      router.replace('/');
    } catch (error) {
      console.error('Logout error:', error);
      if (Platform.OS === 'web') {
        window.alert('Problème lors de la déconnexion');
      } else {
        Alert.alert('Erreur', 'Problème lors de la déconnexion');
      }
    } finally {
      setLoggingOut(false);
    }
  };

  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      // On web, use window.confirm instead of Alert
      const confirmed = window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?');
      if (confirmed) {
        await performLogout();
      }
    } else {
      // On mobile, use Alert
      Alert.alert(
        'Déconnexion',
        'Êtes-vous sûr de vouloir vous déconnecter ?',
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Déconnexion',
            style: 'destructive',
            onPress: performLogout,
          },
        ]
      );
    }
  };

  const notify = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  /** Write a text file and open the native share sheet (Files / Drive / Email…). */
  const shareTextFile = async (
    fileName: string,
    content: string,
    mimeType: string,
    dialogTitle: string
  ) => {
    if (Platform.OS === 'web') {
      const blob = new Blob([content], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      return;
    }

    const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, content, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType,
        dialogTitle,
        UTI: mimeType === 'application/json' ? 'public.json' : 'public.plain-text',
      });
    } else {
      await Share.share({ message: content, title: fileName });
    }
  };

  const buildCsvExport = (persons: any[], links: any[]) => {
    let csv = '\uFEFF';
    csv += 'Prénom,Nom,Genre,Date de naissance,Date de décès,Lieu de naissance,Profession,Notes\n';
    persons.forEach((p: any) => {
      csv += `"${p.first_name || ''}","${p.last_name || ''}","${p.gender === 'male' ? 'Homme' : p.gender === 'female' ? 'Femme' : 'Autre'}","${p.birth_date || ''}","${p.death_date || ''}","${p.birth_place || ''}","${p.occupation || ''}","${(p.notes || '').replace(/"/g, '""')}"\n`;
    });
    csv += '\n\nLiens familiaux\nPersonne 1,Relation,Personne 2\n';
    links.forEach((link: any) => {
      const p1 = persons.find((p: any) => p.id === link.person_id_1);
      const p2 = persons.find((p: any) => p.id === link.person_id_2);
      const p1Name = p1 ? `${p1.first_name} ${p1.last_name}` : 'Inconnu';
      const p2Name = p2 ? `${p2.first_name} ${p2.last_name}` : 'Inconnu';
      const linkType = link.link_type || link.relationship_type || 'autre';
      const rel =
        linkType === 'parent'
          ? 'Parent de'
          : linkType === 'spouse'
            ? 'Conjoint(e)'
            : linkType === 'sibling'
              ? 'Frère/Sœur'
              : linkType;
      csv += `"${p1Name}","${rel}","${p2Name}"\n`;
    });
    return csv;
  };

  const buildPrintHtml = (persons: any[], links: any[]) => {
    const rows = persons
      .map(
        (p: any) =>
          `<tr><td>${p.first_name || ''} ${p.last_name || ''}</td><td>${
            p.gender === 'male' ? 'H' : p.gender === 'female' ? 'F' : '-'
          }</td><td>${p.birth_date || ''}</td><td>${p.death_date || ''}</td></tr>`
      )
      .join('');
    const linkRows = links
      .map((link: any) => {
        const p1 = persons.find((p: any) => p.id === link.person_id_1);
        const p2 = persons.find((p: any) => p.id === link.person_id_2);
        return `<tr><td>${p1 ? `${p1.first_name} ${p1.last_name}` : '?'}</td><td>${
          link.link_type || ''
        }</td><td>${p2 ? `${p2.first_name} ${p2.last_name}` : '?'}</td></tr>`;
      })
      .join('');
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Arbre AÏLA</title>
      <style>body{font-family:sans-serif;padding:24px;color:#0A1628}h1{color:#1E3A5F}
      table{border-collapse:collapse;width:100%;margin:16px 0}th,td{border:1px solid #ccc;padding:8px;text-align:left}
      th{background:#1E3A5F;color:#D4AF37}</style></head><body>
      <h1>AÏLA — Mon arbre généalogique</h1>
      <p>Export du ${new Date().toLocaleDateString('fr-FR')} · ${persons.length} personnes · ${links.length} liens</p>
      <h2>Membres</h2>
      <table><thead><tr><th>Nom</th><th>Genre</th><th>Naissance</th><th>Décès</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <h2>Liens</h2>
      <table><thead><tr><th>Personne 1</th><th>Relation</th><th>Personne 2</th></tr></thead>
      <tbody>${linkRows}</tbody></table>
      </body></html>`;
  };

  /** Minimal GEDCOM → persons/links via API (no backend import route). */
  const importGedcomContent = async (content: string) => {
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const individuals: Record<
      string,
      { first_name: string; last_name: string; gender: string; birth_date?: string; death_date?: string }
    > = {};
    let currentId: string | null = null;
    let currentTag: string | null = null;

    for (const raw of lines) {
      const m = raw.match(/^(\d+)\s+(?:@([^@]+)@\s+)?(\S+)(?:\s+(.*))?$/);
      if (!m) continue;
      const level = Number(m[1]);
      const xref = m[2];
      const tag = m[3];
      const value = (m[4] || '').trim();

      if (level === 0 && tag === 'INDI' && xref) {
        currentId = xref;
        currentTag = 'INDI';
        individuals[xref] = { first_name: '', last_name: '', gender: 'other' };
      } else if (level === 0) {
        currentId = null;
        currentTag = tag;
      } else if (currentTag === 'INDI' && currentId && individuals[currentId]) {
        if (tag === 'NAME') {
          const nameMatch = value.match(/^([^/]*?)\s*\/([^/]*)\/?/);
          if (nameMatch) {
            individuals[currentId].first_name = nameMatch[1].trim() || 'Inconnu';
            individuals[currentId].last_name = nameMatch[2].trim();
          } else {
            individuals[currentId].first_name = value || 'Inconnu';
          }
        } else if (tag === 'SEX') {
          individuals[currentId].gender =
            value === 'M' ? 'male' : value === 'F' ? 'female' : 'other';
        } else if (tag === 'BIRT') {
          currentTag = 'BIRT';
        } else if (tag === 'DEAT') {
          currentTag = 'DEAT';
        }
      } else if ((currentTag === 'BIRT' || currentTag === 'DEAT') && currentId && tag === 'DATE') {
        if (currentTag === 'BIRT') individuals[currentId].birth_date = value;
        if (currentTag === 'DEAT') individuals[currentId].death_date = value;
        currentTag = 'INDI';
      }
    }

    const idMap: Record<string, string> = {};
    let created = 0;
    for (const [gedId, person] of Object.entries(individuals)) {
      if (!person.first_name && !person.last_name) continue;
      const res = await personsAPI.create({
        first_name: person.first_name || 'Inconnu',
        last_name: person.last_name || '',
        gender: person.gender,
        birth_date: person.birth_date || null,
        death_date: person.death_date || null,
      });
      idMap[gedId] = res.data.id;
      created += 1;
    }

    // Parent links from FAM records
    let famHusband: string | null = null;
    let famWife: string | null = null;
    const famChildren: string[] = [];
    let inFam = false;
    let linksCreated = 0;

    const flushFam = async () => {
      const parents = [famHusband, famWife].filter(Boolean) as string[];
      for (const childGed of famChildren) {
        const childId = idMap[childGed];
        if (!childId) continue;
        for (const parentGed of parents) {
          const parentId = idMap[parentGed];
          if (!parentId) continue;
          try {
            await linksAPI.create({
              person_id_1: parentId,
              person_id_2: childId,
              link_type: 'parent',
            });
            linksCreated += 1;
          } catch {
            // ignore duplicates / validation
          }
        }
      }
      if (famHusband && famWife && idMap[famHusband] && idMap[famWife]) {
        try {
          await linksAPI.create({
            person_id_1: idMap[famHusband],
            person_id_2: idMap[famWife],
            link_type: 'spouse',
          });
          linksCreated += 1;
        } catch {
          // ignore
        }
      }
    };

    for (const raw of lines) {
      const m = raw.match(/^(\d+)\s+(?:@([^@]+)@\s+)?(\S+)(?:\s+(.*))?$/);
      if (!m) continue;
      const level = Number(m[1]);
      const tag = m[3];
      const value = (m[4] || '').trim();
      if (level === 0 && tag === 'FAM') {
        if (inFam) await flushFam();
        inFam = true;
        famHusband = null;
        famWife = null;
        famChildren.length = 0;
      } else if (level === 0) {
        if (inFam) await flushFam();
        inFam = false;
      } else if (inFam) {
        const xref = value.replace(/@/g, '');
        if (tag === 'HUSB') famHusband = xref;
        if (tag === 'WIFE') famWife = xref;
        if (tag === 'CHIL') famChildren.push(xref);
      }
    }
    if (inFam) await flushFam();

    return { created, linksCreated };
  };

  const handleExportData = async () => {
    if (!user) {
      notify('Information', 'Créez un compte pour exporter vos données.');
      return;
    }

    setExporting(true);
    try {
      const response = await gdprAPI.exportData();
      const fileName = `aila_rgpd_${new Date().toISOString().slice(0, 10)}.json`;
      const jsonText = JSON.stringify(response.data, null, 2);
      await shareTextFile(
        fileName,
        jsonText,
        'application/json',
        'Exporter mes données RGPD'
      );
      notify(
        'Export réussi',
        `${response.data.persons?.length || 0} personnes · ${
          response.data.family_links?.length || response.data.links?.length || 0
        } liens. Utilisez le menu Partager pour sauvegarder le fichier.`
      );
    } catch (error) {
      console.error('Export error:', error);
      notify('Erreur', 'Impossible d\'exporter les données.');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    console.log('[DELETE] handleDeleteAccount called');
    console.log('[DELETE] user:', user?.email);
    console.log('[DELETE] Platform.OS:', Platform.OS);
    
    if (!user) {
      console.log('[DELETE] No user - showing alert');
      if (Platform.OS === 'web') {
        window.alert('Vous devez être connecté pour supprimer votre compte.');
      } else {
        Alert.alert('Erreur', 'Vous devez être connecté pour supprimer votre compte.');
      }
      return;
    }

    if (Platform.OS === 'web') {
      // WEB: Use native browser confirm dialogs
      console.log('[DELETE] Web platform detected - showing confirm');
      
      const confirmed = window.confirm(
        '⚠️ SUPPRIMER VOTRE COMPTE ?\n\n' +
        'Cette action est IRRÉVERSIBLE.\n' +
        'Toutes vos données seront supprimées définitivement.'
      );
      
      console.log('[DELETE] First confirm result:', confirmed);

      if (!confirmed) {
        console.log('[DELETE] User cancelled first confirm');
        return;
      }

      const finalConfirm = window.confirm(
        '🚨 DERNIÈRE CONFIRMATION\n\n' +
        'Êtes-vous vraiment sûr de vouloir supprimer votre compte ?\n' +
        'Cliquez OK pour confirmer la suppression définitive.'
      );
      
      console.log('[DELETE] Final confirm result:', finalConfirm);

      if (!finalConfirm) {
        console.log('[DELETE] User cancelled final confirm');
        return;
      }

      // Proceed with deletion
      console.log('[DELETE] Starting deletion process...');
      setDeleting(true);
      
      try {
        console.log('[DELETE] Calling gdprAPI.deleteAccount()...');
        await gdprAPI.deleteAccount();
        console.log('[DELETE] Account deleted successfully');
        
        console.log('[DELETE] Logging out...');
        await logout();
        
        window.alert('✅ Compte supprimé avec succès !');
        console.log('[DELETE] Redirecting to home...');
        router.replace('/');
      } catch (error: any) {
        console.error('[DELETE] Error:', error);
        const errorMsg = error?.response?.data?.detail || 'Échec de la suppression du compte';
        window.alert('❌ Erreur: ' + errorMsg);
      } finally {
        setDeleting(false);
      }
    } else {
      // MOBILE: Use React Native Alert
      console.log('[DELETE] Mobile platform - showing Alert');
      Alert.alert(
        '⚠️ Supprimer le compte',
        'Cette action est irréversible. Toutes vos données seront supprimées définitivement.',
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Supprimer',
            style: 'destructive',
            onPress: async () => {
              setDeleting(true);
              try {
                await gdprAPI.deleteAccount();
                await logout();
                Alert.alert('Succès', 'Compte supprimé avec succès.');
                router.replace('/');
              } catch (error: any) {
                Alert.alert('Erreur', error?.response?.data?.detail || 'Échec de la suppression');
              } finally {
                setDeleting(false);
              }
            },
          },
        ]
      );
    }
  };

  const handleClearPreview = async () => {
    Alert.alert(
      'Effacer les données',
      'Les données du mode aperçu seront supprimées.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Effacer',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('preview_token');
            Alert.alert('Succès', 'Les données du mode aperçu ont été effacées.');
            router.replace('/');
          },
        },
      ]
    );
  };

  // Clear entire tree (keep account)
  const handleClearTree = async () => {
    if (!user) {
      Alert.alert('Information', 'Connectez-vous pour gérer votre arbre.');
      return;
    }

    const confirmClear = () => {
      setClearingTree(true);
      treeAPI.clearTree()
        .then((response) => {
          const data = response.data;
          if (Platform.OS === 'web') {
            window.alert(`Arbre supprimé avec succès!\n\n${data.deleted_persons} personnes supprimées\n${data.deleted_links} liens supprimés`);
          } else {
            Alert.alert(
              'Arbre supprimé',
              `${data.deleted_persons} personnes et ${data.deleted_links} liens ont été supprimés.`,
              [{ text: 'OK' }]
            );
          }
        })
        .catch((error) => {
          console.error('Clear tree error:', error);
          if (Platform.OS === 'web') {
            window.alert('Erreur lors de la suppression de l\'arbre.');
          } else {
            Alert.alert('Erreur', 'Impossible de supprimer l\'arbre.');
          }
        })
        .finally(() => {
          setClearingTree(false);
        });
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        'ATTENTION: Cette action est irréversible!\n\nToutes les personnes et liens de votre arbre seront supprimés.\n\nVotre compte restera actif.\n\nVoulez-vous continuer?'
      );
      if (confirmed) {
        confirmClear();
      }
    } else {
      Alert.alert(
        'Supprimer l\'arbre',
        'ATTENTION: Cette action est irréversible!\n\nToutes les personnes et liens de votre arbre seront supprimés.\n\nVotre compte restera actif.',
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Supprimer tout',
            style: 'destructive',
            onPress: confirmClear,
          },
        ]
      );
    }
  };

  // Download tree as JSON file
  const handleDownloadJSON = async () => {
    if (!user) {
      if (Platform.OS === 'web') {
        window.alert('Connectez-vous pour télécharger votre arbre.');
      } else {
        Alert.alert('Information', 'Connectez-vous pour télécharger votre arbre.');
      }
      return;
    }

    setDownloadingJSON(true);
    try {
      const response = await exportAPI.downloadJSON();
      const fileName = `aila_tree_${new Date().toISOString().slice(0, 10)}.json`;
      const jsonText = JSON.stringify(response.data, null, 2);

      if (Platform.OS === 'web') {
        // Create blob and download
        const blob = new Blob([jsonText], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        window.alert('Fichier téléchargé avec succès!');
      } else {
        // Native: write a real .json file then open the system share sheet
        // (Files / Drive / Email / WhatsApp…) so the user can save it.
        const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
        await FileSystem.writeAsStringAsync(fileUri, jsonText, {
          encoding: FileSystem.EncodingType.UTF8,
        });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, {
            mimeType: 'application/json',
            dialogTitle: 'Sauvegarder mon arbre AÏLA (JSON)',
            UTI: 'public.json',
          });
        } else {
          await Share.share({
            message: jsonText,
            title: fileName,
          });
        }
      }
    } catch (error: any) {
      console.error('Download error:', error);
      if (
        error?.message === 'User did not share' ||
        error?.name === 'AbortError'
      ) {
        return;
      }
      const errorMsg = error?.response?.data?.detail || 'Erreur lors du téléchargement.';
      if (Platform.OS === 'web') {
        window.alert(errorMsg);
      } else {
        Alert.alert('Erreur', errorMsg);
      }
    } finally {
      setDownloadingJSON(false);
    }
  };

  // Import GEDCOM file (native document picker + client-side parse)
  const handleImportGedcom = async () => {
    if (!user) {
      notify('Information', 'Connectez-vous pour importer un fichier GEDCOM.');
      return;
    }

    try {
      let content = '';
      if (Platform.OS === 'web') {
        content = await new Promise<string>((resolve, reject) => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = '.ged,.gedcom,text/plain';
          input.onchange = async (e: any) => {
            const file = e.target.files?.[0];
            if (!file) return reject(new Error('cancelled'));
            const reader = new FileReader();
            reader.onload = (event) => resolve(String(event.target?.result || ''));
            reader.onerror = () => reject(new Error('read failed'));
            reader.readAsText(file);
          };
          input.click();
        });
      } else {
        const result = await DocumentPicker.getDocumentAsync({
          type: ['*/*', 'text/plain', 'application/octet-stream'],
          copyToCacheDirectory: true,
          multiple: false,
        });
        if (result.canceled || !result.assets?.[0]) return;
        content = await FileSystem.readAsStringAsync(result.assets[0].uri);
      }

      if (!content.trim()) {
        notify('Erreur', 'Fichier GEDCOM vide.');
        return;
      }

      const { created, linksCreated } = await importGedcomContent(content);
      notify(
        'Import réussi',
        `${created} personne(s) et ${linksCreated} lien(s) ajoutés à votre arbre.`
      );
    } catch (error: any) {
      if (error?.message === 'cancelled') return;
      console.error('Import error:', error);
      notify('Erreur', error?.response?.data?.detail || 'Erreur lors de l\'import GEDCOM.');
    }
  };

  const prepareExportAttachment = async (format: 'json' | 'pdf' | 'csv') => {
    const date = new Date().toISOString().slice(0, 10);
    if (format === 'json') {
      const response = await exportAPI.downloadJSON();
      const fileName = `aila_tree_${date}.json`;
      const content = JSON.stringify(response.data, null, 2);
      if (Platform.OS === 'web') {
        return { fileName, content, mimeType: 'application/json', uri: '' };
      }
      const uri = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(uri, content, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      return { fileName, content, mimeType: 'application/json', uri };
    }

    const [personsRes, linksRes] = await Promise.all([
      api.get('/persons'),
      api.get('/links'),
    ]);
    const persons = personsRes.data || [];
    const links = linksRes.data || [];

    if (format === 'csv') {
      const fileName = `arbre_aila_${date}.csv`;
      const content = buildCsvExport(persons, links);
      if (Platform.OS === 'web') {
        return { fileName, content, mimeType: 'text/csv', uri: '' };
      }
      const uri = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(uri, content, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      return { fileName, content, mimeType: 'text/csv', uri };
    }

    // pdf
    const html = buildPrintHtml(persons, links);
    if (Platform.OS === 'web') {
      return {
        fileName: `arbre_aila_${date}.html`,
        content: html,
        mimeType: 'text/html',
        uri: '',
      };
    }
    const { uri } = await Print.printToFileAsync({ html });
    return {
      fileName: `arbre_aila_${date}.pdf`,
      content: '',
      mimeType: 'application/pdf',
      uri,
    };
  };

  // Send tree by email — native mail composer with attachment (no web redirect)
  const handleSendByEmail = async () => {
    if (!user) {
      notify('Information', 'Connectez-vous pour envoyer votre arbre.');
      return;
    }

    const chooseAndSend = async (format: 'json' | 'pdf' | 'csv') => {
      try {
        const attachment = await prepareExportAttachment(format);
        if (Platform.OS === 'web') {
          await shareTextFile(
            attachment.fileName,
            attachment.content,
            attachment.mimeType,
            'Envoyer mon arbre'
          );
          notify(
            'Fichier prêt',
            'Le fichier a été téléchargé. Joignez-le à un email depuis votre boîte mail.'
          );
          return;
        }

        const isAvailable = await MailComposer.isAvailableAsync();
        if (isAvailable && attachment.uri) {
          await MailComposer.composeAsync({
            subject: 'Mon arbre généalogique AÏLA',
            body: 'Voici l’export de mon arbre généalogique depuis AÏLA.',
            attachments: [attachment.uri],
          });
        } else if (attachment.uri) {
          await Sharing.shareAsync(attachment.uri, {
            mimeType: attachment.mimeType,
            dialogTitle: 'Envoyer mon arbre AÏLA',
          });
        } else {
          notify('Erreur', 'Impossible de préparer le fichier.');
        }
      } catch (error: any) {
        console.error('Send email error:', error);
        notify('Erreur', error?.message || 'Erreur lors de la préparation de l\'email.');
      }
    };

    if (Platform.OS === 'web') {
      const formatChoice = window.prompt(
        'Format à joindre :\n1 - JSON\n2 - PDF/HTML\n3 - Excel/CSV\n\nEntrez 1, 2 ou 3 :',
        '2'
      );
      if (!formatChoice) return;
      const map: Record<string, 'json' | 'pdf' | 'csv'> = {
        '1': 'json',
        '2': 'pdf',
        '3': 'csv',
      };
      const format = map[formatChoice];
      if (!format) {
        notify('Erreur', 'Choix invalide.');
        return;
      }
      await chooseAndSend(format);
      return;
    }

    Alert.alert('Envoyer par email', 'Choisissez le format à joindre :', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'JSON', onPress: () => chooseAndSend('json') },
      { text: 'PDF', onPress: () => chooseAndSend('pdf') },
      { text: 'Excel/CSV', onPress: () => chooseAndSend('csv') },
    ]);
  };

  // Build tree structure using same algorithm as main tree display
  const buildTreeStructure = (persons: any[], links: any[]) => {
    const NODE_WIDTH = 150;
    const NODE_HEIGHT = 75;
    const LEVEL_HEIGHT = 130;
    const NODE_SPACING = 30;
    const COUPLE_SPACING = 15;
    
    if (persons.length === 0) return { nodes: [], connections: [], width: 800, height: 400 };
    
    // Build relationship maps
    const childToParents = new Map<string, Set<string>>();
    const parentToChildren = new Map<string, Set<string>>();
    const spouseMap = new Map<string, Set<string>>();
    const personById = new Map<string, any>();
    
    persons.forEach((p: any) => personById.set(p.id, p));
    
    links.forEach((link: any) => {
      if (link.link_type === 'parent') {
        const parentId = link.person_id_1;
        const childId = link.person_id_2;
        
        if (!childToParents.has(childId)) childToParents.set(childId, new Set());
        childToParents.get(childId)!.add(parentId);
        
        if (!parentToChildren.has(parentId)) parentToChildren.set(parentId, new Set());
        parentToChildren.get(parentId)!.add(childId);
      } else if (link.link_type === 'spouse') {
        if (!spouseMap.has(link.person_id_1)) spouseMap.set(link.person_id_1, new Set());
        if (!spouseMap.has(link.person_id_2)) spouseMap.set(link.person_id_2, new Set());
        spouseMap.get(link.person_id_1)!.add(link.person_id_2);
        spouseMap.get(link.person_id_2)!.add(link.person_id_1);
      }
    });
    
    // Find roots (people with no parents) - these go at TOP (level 0)
    const roots: string[] = [];
    persons.forEach((p: any) => {
      if (!childToParents.has(p.id) || childToParents.get(p.id)!.size === 0) {
        roots.push(p.id);
      }
    });
    
    // If no roots found, use first person
    if (roots.length === 0 && persons.length > 0) {
      roots.push(persons[0].id);
    }
    
    // BFS to assign levels (0 = top ancestors, higher = descendants)
    const personLevels = new Map<string, number>();
    const queue: { id: string; level: number }[] = roots.map(id => ({ id, level: 0 }));
    const visited = new Set<string>();
    
    while (queue.length > 0) {
      const { id, level } = queue.shift()!;
      
      if (visited.has(id)) continue;
      visited.add(id);
      personLevels.set(id, level);
      
      // Add children at next level (below)
      const children = parentToChildren.get(id);
      if (children) {
        children.forEach(childId => {
          if (!visited.has(childId)) {
            queue.push({ id: childId, level: level + 1 });
          }
        });
      }
    }
    
    // Handle unvisited persons
    persons.forEach((p: any) => {
      if (!personLevels.has(p.id)) {
        personLevels.set(p.id, 0);
      }
    });
    
    // Synchronize spouse levels
    let changed = true;
    while (changed) {
      changed = false;
      spouseMap.forEach((spouses, personId) => {
        const personLevel = personLevels.get(personId) || 0;
        spouses.forEach(spouseId => {
          const spouseLevel = personLevels.get(spouseId) || 0;
          if (spouseLevel !== personLevel) {
            const maxLevel = Math.max(personLevel, spouseLevel);
            personLevels.set(personId, maxLevel);
            personLevels.set(spouseId, maxLevel);
            changed = true;
          }
        });
      });
    }
    
    // Group by level
    const levelGroups = new Map<number, string[]>();
    personLevels.forEach((level, personId) => {
      if (!levelGroups.has(level)) levelGroups.set(level, []);
      levelGroups.get(level)!.push(personId);
    });
    
    // Sort levels
    const sortedLevels = Array.from(levelGroups.keys()).sort((a, b) => a - b);
    
    // Position nodes
    const nodes: any[] = [];
    const connections: any[] = [];
    const nodePositions = new Map<string, { x: number; y: number }>();
    const processedSpouses = new Set<string>();
    
    sortedLevels.forEach((level, levelIndex) => {
      const personsAtLevel = levelGroups.get(level) || [];
      let currentX = 50;
      const y = levelIndex * LEVEL_HEIGHT + 50;
      
      // Sort by birth date if available
      personsAtLevel.sort((a, b) => {
        const personA = personById.get(a);
        const personB = personById.get(b);
        const dateA = personA?.birth_date || '';
        const dateB = personB?.birth_date || '';
        return dateA.localeCompare(dateB);
      });
      
      personsAtLevel.forEach(personId => {
        if (processedSpouses.has(personId)) return;
        
        const person = personById.get(personId);
        if (!person) return;
        
        // Check for spouse
        const spouses = spouseMap.get(personId);
        const spouse = spouses ? personById.get(Array.from(spouses)[0]) : null;
        
        // Add main person
        nodes.push({
          person,
          x: currentX,
          y,
          width: NODE_WIDTH,
          height: NODE_HEIGHT
        });
        nodePositions.set(personId, { x: currentX, y });
        
        // Add spouse next to person
        if (spouse && !processedSpouses.has(spouse.id)) {
          processedSpouses.add(spouse.id);
          const spouseX = currentX + NODE_WIDTH + COUPLE_SPACING;
          
          nodes.push({
            person: spouse,
            x: spouseX,
            y,
            width: NODE_WIDTH,
            height: NODE_HEIGHT
          });
          nodePositions.set(spouse.id, { x: spouseX, y });
          
          // Spouse connection
          connections.push({
            type: 'spouse',
            from: { x: currentX + NODE_WIDTH, y: y + NODE_HEIGHT / 2 },
            to: { x: spouseX, y: y + NODE_HEIGHT / 2 }
          });
          
          currentX = spouseX + NODE_WIDTH + NODE_SPACING;
        } else {
          currentX += NODE_WIDTH + NODE_SPACING;
        }
      });
    });
    
    // Add parent-child connections
    links.forEach((link: any) => {
      if (link.link_type === 'parent') {
        const parentPos = nodePositions.get(link.person_id_1);
        const childPos = nodePositions.get(link.person_id_2);
        
        if (parentPos && childPos) {
          connections.push({
            type: 'parent-child',
            from: { x: parentPos.x + NODE_WIDTH / 2, y: parentPos.y + NODE_HEIGHT },
            to: { x: childPos.x + NODE_WIDTH / 2, y: childPos.y }
          });
        }
      }
    });
    
    // Calculate dimensions
    const maxX = Math.max(...nodes.map((n: any) => n.x + n.width), 800) + 50;
    const maxY = Math.max(...nodes.map((n: any) => n.y + n.height), 400) + 100;
    
    return { nodes, connections, width: maxX, height: maxY };
  };

  // Export PDF — native Print + share sheet (no web redirect)
  const handlePrintPDF = async () => {
    if (!user) {
      notify('Information', 'Veuillez vous connecter pour exporter votre arbre.');
      return;
    }

    setExportingPDF(true);
    try {
      const [personsRes, linksRes] = await Promise.all([
        api.get('/persons'),
        api.get('/links'),
      ]);
      const persons = personsRes.data || [];
      const links = linksRes.data || [];
      if (persons.length === 0) {
        notify('Information', 'Aucune personne dans votre arbre à exporter.');
        return;
      }

      const html = buildPrintHtml(persons, links);

      if (Platform.OS === 'web') {
        const w = window.open('', '_blank');
        if (w) {
          w.document.write(html);
          w.document.close();
          w.focus();
          w.print();
        } else {
          notify(
            'Impression',
            'Autorisez les pop-ups, ou ouvrez l’onglet Arbre puis Ctrl+P / Cmd+P.'
          );
          router.push('/(tabs)/tree');
        }
        return;
      }

      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Imprimer / partager mon arbre AÏLA',
          UTI: 'com.adobe.pdf',
        });
      } else {
        await Print.printAsync({ uri });
      }
    } catch (error: any) {
      console.error('PDF export error:', error);
      notify('Erreur', error?.message || 'Impossible de générer le PDF.');
    } finally {
      setExportingPDF(false);
    }
  };

  // Export Excel/CSV — works on native via share sheet
  const handleExportExcel = async () => {
    if (!user) {
      notify('Information', 'Veuillez vous connecter pour exporter votre arbre.');
      return;
    }

    setExportingExcel(true);
    try {
      const [personsRes, linksRes] = await Promise.all([
        api.get('/persons'),
        api.get('/links'),
      ]);
      const persons = personsRes.data || [];
      const links = linksRes.data || [];

      if (persons.length === 0) {
        notify(
          'Information',
          'Aucune personne dans votre arbre à exporter.\nAjoutez d’abord des membres.'
        );
        return;
      }

      const csv = buildCsvExport(persons, links);
      const fileName = `arbre_aila_${new Date().toISOString().slice(0, 10)}.csv`;
      await shareTextFile(fileName, csv, 'text/csv', 'Exporter Excel / CSV');
      if (Platform.OS === 'web') {
        notify('Succès', 'Fichier Excel/CSV téléchargé.');
      }
    } catch (error: any) {
      console.error('[Export Excel] Error:', error);
      notify(
        'Erreur',
        error?.response?.data?.detail || error?.message || 'Vérifiez votre connexion.'
      );
    } finally {
      setExportingExcel(false);
    }
  };

  const handleGoToWelcome = () => {
    router.replace('/');
  };

  const getInitials = () => {
    if (!user) return 'A';
    return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
  };

  if (isPreviewMode) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.previewOnly}>
          <Ionicons name="eye-outline" size={60} color="#D4AF37" />
          <Text style={styles.previewOnlyTitle}>{t('profileScreen.previewOnly.title')}</Text>
          <Text style={styles.previewOnlySubtitle}>
            {t('profileScreen.previewOnly.subtitle')}
          </Text>
          <TouchableOpacity
            style={styles.previewOnlyButton}
            onPress={() => router.push('/(auth)/register')}
          >
            <Text style={styles.previewOnlyButtonText}>{t('profileScreen.previewOnly.button')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={true}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>{getInitials()}</Text>
          </View>
          {user ? (
            <>
              <View style={styles.userNameContainer}>
                <Text style={styles.userName}>{user.first_name} {user.last_name}</Text>
                {isAdmin() && (
                  <View style={styles.adminBadge}>
                    <Ionicons name="shield-checkmark" size={14} color="#FFF" />
                    <Text style={styles.adminBadgeText}>Admin</Text>
                  </View>
                )}
              </View>
              <Text style={styles.userEmail}>{user.email}</Text>
            </>
          ) : (
            <>
              <Text style={styles.userName}>{t('profileScreen.preview.title')}</Text>
              <Text style={styles.userEmail}>{t('profileScreen.preview.notConnected')}</Text>
            </>
          )}
        </View>


        {/* Admin Section */}
        {user && isAdmin() && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#D4AF37" />
              <Text style={styles.sectionTitle}>{t('profileScreen.admin.title')}</Text>
            </View>
            <TouchableOpacity 
              style={styles.menuItem} 
              onPress={() => router.push('/users-management')}
            >
              <Ionicons name="people-outline" size={22} color="#4A90D9" />
              <Text style={styles.menuItemText}>{t('profileScreen.admin.manageUsers')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          </View>
        )}


        {/* Account Section */}
        {!user && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('profileScreen.account.title')}</Text>
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(auth)/login')}>
              <Ionicons name="log-in-outline" size={22} color="#D4AF37" />
              <Text style={styles.menuItemText}>{t('profileScreen.account.login')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(auth)/register')}>
              <Ionicons name="person-add-outline" size={22} color="#D4AF37" />
              <Text style={styles.menuItemText}>{t('profileScreen.account.register')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          </View>
        )}

        {/* Premium Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="star" size={20} color="#D4AF37" />
            <Text style={styles.sectionTitle}>{t('profileScreen.premiumSection.title')}</Text>
          </View>
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => router.push('/pricing' as any)}
          >
            <Ionicons name="diamond-outline" size={22} color="#D4AF37" />
            <Text style={styles.menuItemText}>{t('profileScreen.premiumSection.viewOffers')}</Text>
            <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
          </TouchableOpacity>
        </View>

        {/* Tree Management Section - Visible for logged in users */}
        {user && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="git-branch" size={20} color="#D4AF37" />
              <Text style={styles.sectionTitle}>{t('profileScreen.treeManagement.title')}</Text>
            </View>
            <TouchableOpacity 
              style={styles.menuItem} 
              onPress={() => router.push('/merge-trees' as any)}
            >
              <Ionicons name="git-merge-outline" size={22} color="#00BCD4" />
              <Text style={styles.menuItemText}>{t('profileScreen.treeManagement.mergeTrees')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          </View>
        )}

        {/* GDPR Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="shield-checkmark-outline" size={20} color="#D4AF37" />
            <Text style={styles.sectionTitle}>{t('profileScreen.gdpr.title')}</Text>
          </View>
          <Text style={styles.sectionDescription}>
            {t('profileScreen.gdpr.description')}
          </Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleExportData}
            disabled={exporting}
          >
            {exporting ? (
              <ActivityIndicator size="small" color="#D4AF37" />
            ) : (
              <Ionicons name="cloud-download-outline" size={22} color="#4A90D9" />
            )}
            <Text style={styles.menuItemText}>{t('profileScreen.gdpr.viewData')}</Text>
            <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
          </TouchableOpacity>

          {user && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleDownloadJSON}
              disabled={downloadingJSON}
            >
              {downloadingJSON ? (
                <ActivityIndicator size="small" color="#D4AF37" />
              ) : (
                <Ionicons name="download-outline" size={22} color="#4CAF50" />
              )}
              <Text style={styles.menuItemText}>{t('profileScreen.gdpr.downloadJSON')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          )}

          {/* Export PDF - Print */}
          {user && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handlePrintPDF}
              disabled={exportingPDF}
            >
              {exportingPDF ? (
                <ActivityIndicator size="small" color="#D4AF37" />
              ) : (
                <Ionicons name="print-outline" size={22} color="#E91E63" />
              )}
              <Text style={styles.menuItemText}>{t('profileScreen.gdpr.printPDF')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          )}

          {/* Export Excel */}
          {user && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleExportExcel}
              disabled={exportingExcel}
            >
              {exportingExcel ? (
                <ActivityIndicator size="small" color="#D4AF37" />
              ) : (
                <Ionicons name="grid-outline" size={22} color="#217346" />
              )}
              <Text style={styles.menuItemText}>{t('profileScreen.gdpr.exportExcel')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          )}

          {/* Import GEDCOM */}
          {user && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleImportGedcom}
            >
              <Ionicons name="cloud-upload-outline" size={22} color="#9B59B6" />
              <Text style={styles.menuItemText}>{t('profileScreen.gdpr.importGedcom')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          )}

          {/* Send by Email */}
          {user && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleSendByEmail}
            >
              <Ionicons name="mail-outline" size={22} color="#E67E22" />
              <Text style={styles.menuItemText}>{t('profileScreen.gdpr.sendByEmail')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          )}

          {/* Merge Trees */}
          {user && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => router.push('/merge-trees')}
            >
              <Ionicons name="git-merge-outline" size={22} color="#00BCD4" />
              <Text style={styles.menuItemText}>{t('profileScreen.treeManagement.mergeTrees')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          )}

          {!user && (
            <TouchableOpacity style={styles.menuItem} onPress={handleClearPreview}>
              <Ionicons name="trash-outline" size={22} color="#FF6B6B" />
              <Text style={[styles.menuItemText, { color: '#FF6B6B' }]}>{t('profileScreen.preview.clearData')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          )}

          {user && (
            <TouchableOpacity
              style={[styles.menuItem, styles.dangerItem]}
              onPress={handleClearTree}
              disabled={clearingTree}
            >
              {clearingTree ? (
                <ActivityIndicator size="small" color="#FF9800" />
              ) : (
                <Ionicons name="git-branch-outline" size={22} color="#FF9800" />
              )}
              <Text style={[styles.menuItemText, { color: '#FF9800' }]}>{t('profileScreen.treeManagement.deleteTree')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          )}

          {user && (
            <TouchableOpacity
              style={[styles.menuItem, styles.dangerItem]}
              onPress={handleDeleteAccount}
              disabled={deleting}
              activeOpacity={0.7}
              accessibilityLabel={t('profileScreen.deleteAccount')}
              accessibilityRole="button"
            >
              {deleting ? (
                <ActivityIndicator size="small" color="#FF6B6B" />
              ) : (
                <Ionicons name="trash-outline" size={22} color="#FF6B6B" />
              )}
              <Text style={[styles.menuItemText, { color: '#FF6B6B' }]}>{t('profileScreen.deleteAccount')}</Text>
              <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
            </TouchableOpacity>
          )}
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profileScreen.support.title')}</Text>
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => {
              Alert.alert(
                t('profileScreen.support.contactUs'),
                t('profileScreen.support.contactMessage'),
                [{ text: 'OK' }]
              );
            }}
          >
            <Ionicons name="mail-outline" size={22} color="#4A90D9" />
            <Text style={styles.menuItemText}>{t('profileScreen.support.contactUs')}</Text>
            <Ionicons name="chevron-forward" size={20} color="#6B7C93" />
          </TouchableOpacity>
        </View>

        {/* Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profileScreen.info.title')}</Text>
          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={20} color="#D4AF37" />
            <Text style={styles.infoText}>
              {t('profileScreen.info.description')}
            </Text>
          </View>
          <View style={[styles.infoCard, { marginTop: 12 }]}>
            <Ionicons name="at-outline" size={20} color="#D4AF37" />
            <Text style={styles.infoText}>
              {t('profileScreen.info.contact')}
            </Text>
          </View>
        </View>

        {/* Logout */}
        {user && (
          <TouchableOpacity 
            style={[styles.logoutButton, loggingOut && styles.buttonDisabled]} 
            onPress={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="log-out-outline" size={22} color="#FFFFFF" />
            )}
            <Text style={styles.logoutButtonText}>
              {loggingOut ? t('profileScreen.loggingOut') : t('profileScreen.logout')}
            </Text>
          </TouchableOpacity>
        )}

        {/* Back to Welcome */}
        <TouchableOpacity style={styles.welcomeButton} onPress={handleGoToWelcome}>
          <Ionicons name="home-outline" size={22} color="#D4AF37" />
          <Text style={styles.welcomeButtonText}>{t('profileScreen.backHome')}</Text>
        </TouchableOpacity>

        {/* Version */}
        <Text style={styles.version}>{t('profileScreen.version')} 1.0.0</Text>
      </ScrollView>
      
      {/* Ad Banner */}
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1628',
  },
  previewOnly: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  previewOnlyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#D4AF37',
    marginTop: 20,
    textAlign: 'center',
  },
  previewOnlySubtitle: {
    fontSize: 15,
    color: '#B8C5D6',
    marginTop: 12,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  previewOnlyButton: {
    backgroundColor: '#D4AF37',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 28,
  },
  previewOnlyButtonText: {
    color: '#0A1628',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    paddingBottom: 180, // Plus de marge pour le scroll complet sur mobile (bannière pub + tab bar)
  },
  scrollHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    borderBottomWidth: 1,
    borderBottomColor: '#D4AF37',
  },
  scrollHintText: {
    color: '#D4AF37',
    fontSize: 13,
    fontWeight: '500',
    marginHorizontal: 8,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#1A2F4A',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#D4AF37',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0A1628',
  },
  userNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D4AF37',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  adminBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  userEmail: {
    fontSize: 15,
    color: '#6B7C93',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7C93',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#B8C5D6',
    lineHeight: 20,
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A2F4A',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  menuItemText: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 14,
  },
  dangerItem: {
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.3)',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#B8C5D6',
    lineHeight: 20,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2A3F5A',
    marginHorizontal: 20,
    marginTop: 24,
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  welcomeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#D4AF37',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  welcomeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#D4AF37',
  },
  version: {
    textAlign: 'center',
    color: '#4A5568',
    fontSize: 13,
    marginTop: 24,
  },
});
