# AÏLA Mobile Native

Dossier **distinct** pour la piste application téléphone native (Expo / Android / iOS).

Ce n’est **pas** le site web Vercel (`www.aila.family`).  
Le code source partagé reste dans `../frontend/` (même interface).  
Ici : builds APK/AAB, scripts et artefacts pour l’app installable.

## Différenciation

| | Web | Mobile Native |
|---|---|---|
| Dossier | `frontend/` + Vercel | **`aila-mobile-native/`** |
| Nom affiché | aila.Family | **AÏLA Mobile Native** |
| Profil EAS | production (web/store) | **`aila-mobile-native-preview`** |
| Sortie | site navigateur | APK dans `builds/` |

## Prérequis

1. Compte Expo : https://expo.dev  
2. Token d’accès : https://expo.dev/settings/access-tokens  
3. Variable `EXPO_TOKEN` disponible pour le build (secret Cloud Agent ou export local)

## Build APK de test (preview)

```bash
cd /workspace/aila-mobile-native
./scripts/build-preview-apk.sh
```

Le script lance EAS avec le profil `aila-mobile-native-preview`, puis propose de télécharger l’APK dans `builds/`.

## Dernier APK preview

- Build réussi : https://expo.dev/accounts/kimi93/projects/aila-family/builds/664e2438-ea2d-44a5-88cb-8f4ac02e5a9f
- Téléchargement APK : https://expo.dev/artifacts/eas/c8MiaC2C2l7UKyHO6H2xa7oGQmgT6xCz6KawMtv_YBw.apk
- Nom launcher : **AILA Beta**
- Copie locale (gitignore) : `builds/AILA-Mobile-Native-preview.apk`
- Infos : `builds/BUILD_INFO.txt`

## Installation sur téléphone Android

1. Télécharger le `.apk` depuis `builds/` ou le lien Expo  
2. Autoriser l’installation depuis une source inconnue si demandé  
3. Ouvrir l’app **AÏLA Mobile Native**  
4. Valider : zoom, déplacement, clic / double-clic membres, ajout de personne

## Ne pas faire

- Encapsuler le site web dans une WebView  
- Dupliquer toute l’UI dans un autre framework  
