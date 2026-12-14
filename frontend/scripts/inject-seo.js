#!/usr/bin/env node

/**
 * CRITICAL SEO INJECTION SCRIPT
 * 
 * This script injects SEO content into Expo-generated HTML files.
 * Without this, crawlers (Google, ChatGPT, etc.) see an empty page.
 * 
 * Run after: npx expo export -p web
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 SEO Injection Script Starting...');
console.log('   Working directory:', process.cwd());

const distPath = path.join(process.cwd(), 'dist');
console.log('   Looking for dist at:', distPath);

if (!fs.existsSync(distPath)) {
  console.error('❌ ERROR: dist folder not found!');
  console.log('   Make sure to run: npx expo export -p web');
  process.exit(1);
}

// SEO Meta Tags to inject in <head>
const seoMetaTags = `
<!-- ==================== AILA FAMILLE SEO ==================== -->
<title>AILA Famille - Arbre Généalogique Gratuit en Ligne | AÏLA Family App</title>
<meta name="description" content="AILA Famille : créez votre arbre généalogique gratuitement en ligne. Application collaborative pour visualiser, partager et préserver votre histoire familiale. Rejoignez la communauté AILA !" />
<meta name="keywords" content="AILA famille, AILA family, aila.family, AÏLA famille, arbre généalogique AILA, application AILA, généalogie AILA, arbre familial AILA, AILA généalogie gratuit, créer arbre AILA, arbre généalogique gratuit, généalogie en ligne" />
<meta name="author" content="AILA Famille" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
<meta name="googlebot" content="index, follow" />
<link rel="canonical" href="https://www.aila.family/" />

<!-- Google AdSense & Verification -->
<meta name="google-adsense-account" content="ca-pub-8309745338282834" />
<meta name="google-site-verification" content="google672554d9d4721846" />

<!-- Open Graph / Facebook -->
<meta property="og:type" content="website" />
<meta property="og:url" content="https://www.aila.family/" />
<meta property="og:title" content="AILA Famille - Arbre Généalogique Gratuit" />
<meta property="og:description" content="AILA Famille : créez et partagez votre arbre généalogique gratuitement. Application famille collaborative." />
<meta property="og:site_name" content="AILA Famille" />
<meta property="og:locale" content="fr_FR" />
<meta property="og:image" content="https://www.aila.family/og-image.svg" />

<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:site" content="@aila_family" />
<meta name="twitter:title" content="AILA Famille - Arbre Généalogique Gratuit" />
<meta name="twitter:description" content="AILA Famille : créez votre arbre généalogique gratuitement et partagez-le avec votre famille." />
<meta name="twitter:image" content="https://www.aila.family/og-image.svg" />

<!-- Structured Data - Website -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "AILA Famille",
  "alternateName": ["AILA FAMILLE", "AÏLA Famille", "Aila Family", "AILA", "aila.family", "AÏLA"],
  "url": "https://www.aila.family",
  "description": "AILA Famille - Application gratuite pour créer et partager votre arbre généalogique familial",
  "inLanguage": "fr-FR"
}
</script>

<!-- Structured Data - Software Application -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "AILA Famille",
  "alternateName": "AÏLA",
  "applicationCategory": "LifestyleApplication",
  "operatingSystem": "Web, iOS, Android",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "EUR"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "ratingCount": "150"
  }
}
</script>

<!-- Google Analytics (deferred) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-C2MS83P8ZW"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-C2MS83P8ZW');</script>

<!-- PWA -->
<link rel="icon" href="/icons/icon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/icons/icon.svg" />
<link rel="manifest" href="/manifest.json" />
<meta name="theme-color" content="#D4AF37" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-title" content="AILA Famille" />
<!-- ==================== END AILA SEO ==================== -->
`;

// Noscript fallback content for crawlers
const noscriptContent = `
<noscript>
<style>
  .seo-fallback {
    background: linear-gradient(135deg, #0A1628 0%, #1A2F4A 50%, #0A1628 100%);
    color: #fff;
    padding: 40px 20px;
    min-height: 100vh;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }
  .seo-container {
    max-width: 800px;
    margin: 0 auto;
  }
  .seo-fallback h1 { 
    color: #D4AF37; 
    font-size: 2.5em; 
    margin-bottom: 10px; 
    text-align: center;
  }
  .seo-fallback h2 { 
    font-size: 1.3em; 
    font-weight: normal; 
    color: #8BA1B7; 
    margin-bottom: 30px; 
    text-align: center;
  }
  .seo-fallback h3 {
    color: #D4AF37;
    margin-top: 30px;
    margin-bottom: 15px;
  }
  .seo-fallback p { 
    color: #B8C5D6; 
    line-height: 1.8; 
    margin-bottom: 20px; 
  }
  .seo-fallback ul { 
    color: #B8C5D6; 
    line-height: 2; 
    padding-left: 20px;
    margin-bottom: 20px;
  }
  .seo-fallback a { 
    color: #D4AF37; 
    text-decoration: none;
  }
  .seo-fallback a:hover {
    text-decoration: underline;
  }
  .cta-container {
    text-align: center;
    margin: 30px 0;
  }
  .seo-fallback .cta { 
    background: linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%);
    color: #0A1628; 
    padding: 15px 30px; 
    border-radius: 25px; 
    text-decoration: none; 
    font-weight: bold; 
    display: inline-block; 
    margin: 10px 5px;
    box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
  }
  .seo-fallback .cta-outline { 
    border: 2px solid #D4AF37; 
    background: transparent; 
    color: #D4AF37;
    box-shadow: none;
  }
  .features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
    margin: 30px 0;
  }
  .feature-card {
    background: rgba(212, 175, 55, 0.1);
    border: 1px solid rgba(212, 175, 55, 0.2);
    border-radius: 12px;
    padding: 20px;
  }
  .feature-card h4 {
    color: #D4AF37;
    margin-bottom: 10px;
  }
  .seo-fallback footer { 
    margin-top: 50px; 
    padding-top: 20px; 
    border-top: 1px solid #2A3F5A; 
    font-size: 0.9em; 
    color: #6B7C93;
    text-align: center;
  }
  .footer-links {
    margin-bottom: 15px;
  }
  .footer-links a {
    margin: 0 10px;
  }
</style>
<div class="seo-fallback">
  <div class="seo-container">
    <h1>🌳 AILA Famille</h1>
    <h2>L'arbre généalogique qui connecte votre famille</h2>
    
    <p>
      <strong>AILA Famille</strong> (aussi appelé <strong>AÏLA</strong>) est l'application gratuite de référence pour créer, 
      visualiser et partager votre arbre généalogique familial. Rejoignez des milliers de familles qui utilisent 
      AILA pour préserver et transmettre leur histoire.
    </p>
    
    <div class="cta-container">
      <a href="/(auth)/register" class="cta">✨ Créer mon arbre gratuit</a>
      <a href="/(auth)/login" class="cta cta-outline">Se connecter</a>
    </div>

    <h3>✨ Pourquoi choisir AILA Famille ?</h3>
    
    <div class="features-grid">
      <div class="feature-card">
        <h4>📊 Arbre généalogique visuel</h4>
        <p>Créez et visualisez votre arbre familial de manière intuitive avec notre interface moderne.</p>
      </div>
      <div class="feature-card">
        <h4>👨‍👩‍👧‍👦 Collaboration familiale</h4>
        <p>Invitez vos proches à enrichir l'arbre ensemble et partagez vos découvertes.</p>
      </div>
      <div class="feature-card">
        <h4>📅 Rappels d'anniversaires</h4>
        <p>Ne manquez plus jamais une date importante avec les notifications automatiques.</p>
      </div>
      <div class="feature-card">
        <h4>💬 Discussion en famille</h4>
        <p>Partagez des souvenirs, des histoires et des photos avec tous vos proches.</p>
      </div>
      <div class="feature-card">
        <h4>📤 Export GEDCOM</h4>
        <p>Exportez vos données au format standard pour compatibilité avec d'autres logiciels.</p>
      </div>
      <div class="feature-card">
        <h4>🔒 Données sécurisées</h4>
        <p>Vos informations familiales sont protégées et restent privées.</p>
      </div>
    </div>

    <h3>❓ Questions fréquentes sur AILA Famille</h3>
    
    <p><strong>Qu'est-ce que AILA Famille ?</strong><br>
    AILA Famille (également connu sous le nom AÏLA) est une application web et mobile gratuite permettant de créer 
    et gérer votre arbre généalogique familial de manière collaborative.</p>
    
    <p><strong>AILA Famille est-il vraiment gratuit ?</strong><br>
    Oui ! AILA Famille offre une version gratuite complète avec toutes les fonctionnalités essentielles. 
    Une version Premium existe pour des fonctionnalités avancées.</p>
    
    <p><strong>Comment commencer avec AILA Famille ?</strong><br>
    C'est simple : créez un compte gratuit sur <a href="https://www.aila.family">www.aila.family</a>, 
    puis commencez à ajouter les membres de votre famille pour construire votre arbre.</p>
    
    <p><strong>Puis-je utiliser AILA Famille sur mobile ?</strong><br>
    Oui, AILA Famille est disponible sur web, iOS et Android. Votre arbre est synchronisé sur tous vos appareils.</p>
    
    <p><strong>Mes données sont-elles sécurisées ?</strong><br>
    Absolument. AILA Famille utilise des protocoles de sécurité modernes pour protéger vos informations familiales.</p>

    <footer>
      <div class="footer-links">
        <a href="/about">À propos</a>
        <a href="/blog">Blog</a>
        <a href="/faq">FAQ</a>
        <a href="/privacy">Confidentialité</a>
        <a href="/terms">CGU</a>
      </div>
      <p>© 2024 AILA Famille - Application de généalogie collaborative</p>
      <p>Visitez <a href="https://www.aila.family">www.aila.family</a> pour créer votre arbre généalogique gratuit.</p>
    </footer>
  </div>
</div>
</noscript>
`;

function injectIntoHTML(filePath) {
  try {
    let html = fs.readFileSync(filePath, 'utf8');
    
    // Skip if already injected
    if (html.includes('AILA FAMILLE SEO')) {
      console.log(`   ⏭️  Skipping ${path.basename(filePath)} (already injected)`);
      return false;
    }
    
    // Change lang to French
    html = html.replace(/lang="en"/g, 'lang="fr"');
    
    // Remove empty title if present
    html = html.replace(/<title[^>]*><\/title>/g, '');
    
    // Inject SEO meta tags before </head>
    html = html.replace('</head>', seoMetaTags + '</head>');
    
    // Inject noscript content after <body> (or after first <body...>)
    html = html.replace(/<body([^>]*)>/, '<body$1>' + noscriptContent);
    
    fs.writeFileSync(filePath, html, 'utf8');
    return true;
  } catch (error) {
    console.error(`   ❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

function processAllHTMLFiles(dir) {
  let processed = 0;
  let skipped = 0;
  
  function walkDir(currentDir) {
    const files = fs.readdirSync(currentDir);
    
    for (const file of files) {
      const filePath = path.join(currentDir, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        walkDir(filePath);
      } else if (file.endsWith('.html')) {
        if (injectIntoHTML(filePath)) {
          console.log(`   ✅ Injected SEO into ${path.relative(distPath, filePath)}`);
          processed++;
        } else {
          skipped++;
        }
      }
    }
  }
  
  walkDir(dir);
  return { processed, skipped };
}

// Static HTML pages for legal pages (crawlers can read these)
const staticPages = {
  'privacy': {
    title: 'Politique de Confidentialité - AILA Famille | Protection des Données RGPD',
    description: 'Politique de confidentialité AILA Famille. Découvrez comment nous protégeons vos données personnelles et généalogiques conformément au RGPD.',
    h1: 'Politique de Confidentialité AILA Famille',
    content: `
      <article>
        <p><em>Dernière mise à jour : Janvier 2025</em></p>
        
        <h2>1. Introduction</h2>
        <p>Bienvenue sur AÏLA Famille ("nous", "notre", "nos"). Nous nous engageons à protéger votre vie privée et vos données personnelles. Cette politique de confidentialité explique comment nous collectons, utilisons, stockons et protégeons vos informations lorsque vous utilisez notre application de gestion d'arbre généalogique.</p>
        
        <h2>2. Responsable du Traitement</h2>
        <p><strong>AILA Famille</strong><br>
        Site web : <a href="https://www.aila.family">www.aila.family</a><br>
        Email : contact@aila.family</p>
        
        <h2>3. Données Collectées</h2>
        <h3>Données de compte :</h3>
        <ul>
          <li>Nom et prénom</li>
          <li>Adresse email</li>
          <li>Mot de passe (crypté avec bcrypt)</li>
        </ul>
        <h3>Données généalogiques :</h3>
        <ul>
          <li>Informations sur les membres de la famille (noms, dates de naissance, lieux)</li>
          <li>Relations familiales</li>
          <li>Photos de famille (optionnel)</li>
        </ul>
        <h3>Données d'utilisation :</h3>
        <ul>
          <li>Statistiques d'utilisation de l'application</li>
          <li>Préférences et paramètres</li>
        </ul>
        
        <h2>4. Finalités du Traitement</h2>
        <p>Vos données sont utilisées pour :</p>
        <ul>
          <li>Créer et gérer votre compte utilisateur</li>
          <li>Construire et afficher votre arbre généalogique</li>
          <li>Vous envoyer des notifications importantes (anniversaires, événements)</li>
          <li>Améliorer nos services et votre expérience utilisateur</li>
          <li>Assurer la sécurité de votre compte</li>
        </ul>
        
        <h2>5. Base Juridique (RGPD)</h2>
        <p>Le traitement de vos données repose sur :</p>
        <ul>
          <li><strong>Exécution du contrat :</strong> Pour fournir nos services</li>
          <li><strong>Consentement :</strong> Pour les communications marketing</li>
          <li><strong>Intérêt légitime :</strong> Pour améliorer nos services</li>
        </ul>
        
        <h2>6. Stockage et Sécurité</h2>
        <p>Vos données sont stockées de manière sécurisée :</p>
        <ul>
          <li>Serveurs sécurisés avec cryptage SSL/TLS</li>
          <li>Mots de passe hashés avec bcrypt</li>
          <li>Accès restreint aux données personnelles</li>
          <li>Sauvegardes régulières et sécurisées</li>
          <li>Hébergement : MongoDB Atlas (certifié SOC 2, GDPR compliant)</li>
        </ul>
        
        <h2>7. Partage des Données</h2>
        <p><strong>Nous ne vendons jamais vos données personnelles.</strong></p>
        <p>Vos données peuvent être partagées uniquement :</p>
        <ul>
          <li>Avec les membres de votre famille que vous avez explicitement invités</li>
          <li>Avec nos prestataires techniques sous contrat de confidentialité</li>
          <li>Si requis par la loi ou une autorité judiciaire</li>
        </ul>
        
        <h2>8. Vos Droits (RGPD)</h2>
        <p>Conformément au RGPD, vous disposez des droits suivants :</p>
        <ul>
          <li><strong>Droit d'accès :</strong> Obtenir une copie de vos données</li>
          <li><strong>Droit de rectification :</strong> Corriger vos données inexactes</li>
          <li><strong>Droit à l'effacement :</strong> Supprimer votre compte et vos données</li>
          <li><strong>Droit à la portabilité :</strong> Exporter vos données (format JSON/GEDCOM)</li>
          <li><strong>Droit d'opposition :</strong> Vous opposer au traitement de vos données</li>
          <li><strong>Droit de retirer votre consentement</strong> à tout moment</li>
        </ul>
        <p>Pour exercer ces droits : <a href="mailto:privacy@aila.family">privacy@aila.family</a></p>
        
        <h2>9. Cookies</h2>
        <p>Notre application utilise :</p>
        <ul>
          <li><strong>Cookies techniques :</strong> Nécessaires au fonctionnement (session, authentification)</li>
          <li><strong>Google Analytics :</strong> Pour comprendre l'utilisation de notre service</li>
          <li><strong>Google AdSense :</strong> Pour afficher des publicités (désactivable avec Premium)</li>
        </ul>
        
        <h2>10. Conservation des Données</h2>
        <p>Vos données sont conservées tant que votre compte est actif. En cas de suppression de compte, vos données sont définitivement effacées dans un délai de 30 jours, sauf obligation légale de conservation.</p>
        
        <h2>11. Transferts Internationaux</h2>
        <p>Vos données peuvent être traitées par des sous-traitants situés hors de l'UE (ex: MongoDB Atlas - USA). Ces transferts sont encadrés par des clauses contractuelles types approuvées par la Commission européenne.</p>
        
        <h2>12. Contact et Réclamations</h2>
        <p>Pour toute question : <a href="mailto:privacy@aila.family">privacy@aila.family</a></p>
        <p>En cas de litige, vous pouvez déposer une réclamation auprès de la CNIL : <a href="https://www.cnil.fr" target="_blank">www.cnil.fr</a></p>
      </article>
    `
  },
  'terms': {
    title: 'Conditions Générales d\'Utilisation - AILA Famille | CGU',
    description: 'Conditions générales d\'utilisation de AILA Famille. Règles d\'utilisation de l\'application d\'arbre généalogique.',
    h1: 'Conditions Générales d\'Utilisation AILA Famille',
    content: `
      <article>
        <p><em>Dernière mise à jour : Janvier 2025</em></p>
        
        <h2>1. Objet</h2>
        <p>Les présentes Conditions Générales d'Utilisation (CGU) régissent l'utilisation de l'application AILA Famille, accessible sur <a href="https://www.aila.family">www.aila.family</a> et via les applications mobiles iOS et Android.</p>
        
        <h2>2. Acceptation des CGU</h2>
        <p>En créant un compte sur AILA Famille, vous acceptez sans réserve les présentes CGU. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser notre service.</p>
        
        <h2>3. Description du Service</h2>
        <p>AILA Famille propose :</p>
        <ul>
          <li>Création et gestion d'arbres généalogiques</li>
          <li>Partage et collaboration familiale</li>
          <li>Rappels d'anniversaires et événements</li>
          <li>Export de données (JSON, GEDCOM)</li>
          <li>Discussion en famille</li>
        </ul>
        
        <h2>4. Inscription</h2>
        <p>Pour utiliser AILA Famille, vous devez :</p>
        <ul>
          <li>Avoir au moins 16 ans</li>
          <li>Fournir des informations exactes</li>
          <li>Maintenir la confidentialité de votre mot de passe</li>
        </ul>
        
        <h2>5. Utilisation du Service</h2>
        <p>Vous vous engagez à :</p>
        <ul>
          <li>Ne pas publier de contenu illégal ou offensant</li>
          <li>Respecter la vie privée des autres utilisateurs</li>
          <li>Ne pas utiliser le service à des fins commerciales non autorisées</li>
          <li>Ne pas tenter de pirater ou perturber le service</li>
        </ul>
        
        <h2>6. Propriété Intellectuelle</h2>
        <p>L'application AILA Famille, son design, son code et son contenu sont protégés par le droit d'auteur. Vos données généalogiques restent votre propriété.</p>
        
        <h2>7. Abonnement Premium</h2>
        <p>L'offre Premium offre des fonctionnalités supplémentaires moyennant un abonnement payant. Les conditions de paiement et de résiliation sont précisées lors de la souscription.</p>
        
        <h2>8. Responsabilité</h2>
        <p>AILA Famille s'efforce de maintenir le service disponible et sécurisé, mais ne peut garantir une disponibilité continue. Nous ne sommes pas responsables des dommages indirects liés à l'utilisation du service.</p>
        
        <h2>9. Modification des CGU</h2>
        <p>Nous nous réservons le droit de modifier ces CGU. Les utilisateurs seront informés des changements significatifs par email ou notification dans l'application.</p>
        
        <h2>10. Résiliation</h2>
        <p>Vous pouvez supprimer votre compte à tout moment depuis les paramètres de l'application. Nous nous réservons le droit de suspendre ou supprimer un compte en cas de violation des CGU.</p>
        
        <h2>11. Droit Applicable</h2>
        <p>Les présentes CGU sont régies par le droit français. Tout litige sera soumis aux tribunaux compétents de Paris, France.</p>
        
        <h2>12. Contact</h2>
        <p>Pour toute question : <a href="mailto:contact@aila.family">contact@aila.family</a></p>
      </article>
    `
  },
  'about': {
    title: 'À Propos de AILA Famille - Notre Histoire et Mission | Généalogie',
    description: 'Découvrez AILA Famille, l\'application gratuite de généalogie. Notre mission : aider les familles à créer, partager et préserver leur histoire familiale.',
    h1: 'À Propos de AILA Famille',
    content: `
      <article>
        <h2>Notre Mission</h2>
        <p><strong>AILA Famille</strong> (AÏLA) est née d'une conviction simple : chaque famille mérite de préserver et transmettre son histoire. Notre mission est de rendre la généalogie accessible à tous, gratuitement et simplement.</p>
        
        <p>Dans un monde de plus en plus connecté mais paradoxalement déconnecté de ses racines, nous croyons que connaître son histoire familiale est essentiel pour construire son identité et renforcer les liens intergénérationnels.</p>
        
        <h2>Pourquoi AILA ?</h2>
        <p>Le nom <strong>AÏLA</strong> évoque à la fois "aïeul" (ancêtre) et "aile" (protection familiale). C'est un hommage à nos ancêtres qui nous ont transmis leur histoire et leurs valeurs.</p>
        
        <h2>Ce Qui Nous Différencie</h2>
        
        <h3>🌳 Simplicité</h3>
        <p>Créer votre arbre généalogique ne devrait pas être compliqué. Notre interface intuitive permet à tous, même sans connaissances techniques, de construire leur arbre en quelques minutes.</p>
        
        <h3>👨‍👩‍👧‍👦 Collaboration Familiale</h3>
        <p>La généalogie est une affaire de famille ! Invitez vos proches à enrichir l'arbre ensemble. Chaque membre peut ajouter des informations, des photos et des souvenirs.</p>
        
        <h3>🔒 Confidentialité</h3>
        <p>Vos données familiales sont précieuses et sensibles. Nous les protégeons avec les plus hauts standards de sécurité et ne les partageons jamais avec des tiers.</p>
        
        <h3>💰 Gratuité</h3>
        <p>Les fonctionnalités essentielles sont et resteront gratuites. Nous croyons que préserver son histoire familiale ne devrait pas être un luxe.</p>
        
        <h2>Nos Fonctionnalités</h2>
        <ul>
          <li><strong>Arbre généalogique visuel</strong> - Visualisez votre famille sur une interface moderne et interactive</li>
          <li><strong>Fiches détaillées</strong> - Ajoutez photos, dates, lieux et anecdotes pour chaque membre</li>
          <li><strong>Rappels d'anniversaires</strong> - Ne manquez plus jamais une date importante</li>
          <li><strong>Discussion familiale</strong> - Partagez des souvenirs et histoires avec vos proches</li>
          <li><strong>Export GEDCOM</strong> - Exportez vos données au format standard de généalogie</li>
          <li><strong>Multi-plateforme</strong> - Accédez à votre arbre sur web, iOS et Android</li>
        </ul>
        
        <h2>Notre Équipe</h2>
        <p>AILA Famille est développée par une équipe passionnée de généalogie et de technologie, basée en France. Nous travaillons chaque jour pour améliorer l'application et ajouter de nouvelles fonctionnalités.</p>
        
        <h2>Nous Contacter</h2>
        <p>Une question, une suggestion, un partenariat ?<br>
        Email : <a href="mailto:contact@aila.family">contact@aila.family</a><br>
        Site web : <a href="https://www.aila.family">www.aila.family</a></p>
        
        <h2>Rejoignez la Communauté AILA</h2>
        <p>Des milliers de familles utilisent déjà AILA pour préserver leur histoire. Rejoignez-les et commencez à créer votre arbre généalogique gratuitement dès aujourd'hui !</p>
        
        <p style="text-align: center; margin-top: 30px;">
          <a href="/(auth)/register" style="background: #D4AF37; color: #0A1628; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold;">✨ Créer mon arbre gratuit</a>
        </p>
      </article>
    `
  },
  'faq': {
    title: 'FAQ - Questions Fréquentes sur AILA Famille | Aide Généalogie',
    description: 'Toutes les réponses à vos questions sur AILA Famille : création d\'arbre généalogique, fonctionnalités, tarifs, sécurité des données et plus.',
    h1: 'Questions Fréquentes (FAQ)',
    content: `
      <article>
        <h2>🌳 Général</h2>
        
        <h3>Qu'est-ce que AILA Famille ?</h3>
        <p>AILA Famille (aussi appelé AÏLA) est une application gratuite permettant de créer, visualiser et partager votre arbre généalogique familial. Disponible sur web, iOS et Android.</p>
        
        <h3>AILA Famille est-il vraiment gratuit ?</h3>
        <p><strong>Oui !</strong> La version gratuite inclut toutes les fonctionnalités essentielles : création d'arbre, ajout de membres illimités, photos, partage familial. Une version Premium existe pour des fonctionnalités avancées comme l'export GEDCOM et la suppression des publicités.</p>
        
        <h3>Comment créer mon arbre généalogique ?</h3>
        <p>C'est simple :<br>
        1. Créez un compte gratuit sur <a href="https://www.aila.family">www.aila.family</a><br>
        2. Ajoutez-vous comme premier membre<br>
        3. Ajoutez vos parents, grands-parents, enfants...<br>
        4. Votre arbre se construit automatiquement !</p>
        
        <h3>Puis-je essayer sans créer de compte ?</h3>
        <p>Oui ! Vous pouvez tester l'application en mode "aperçu" sans inscription. Cependant, vos données ne seront pas sauvegardées. Pour conserver votre arbre, créez un compte gratuit.</p>
        
        <h2>👨‍👩‍👧‍👦 Partage et Collaboration</h2>
        
        <h3>Comment inviter ma famille à collaborer ?</h3>
        <p>Depuis votre arbre, vous pouvez inviter des membres par email. Ils recevront un lien pour rejoindre votre arbre et pourront ajouter des informations ou consulter l'arbre selon les permissions que vous définissez.</p>
        
        <h3>Qui peut voir mon arbre généalogique ?</h3>
        <p>Par défaut, votre arbre est <strong>privé</strong>. Seules les personnes que vous invitez peuvent le voir. Vous gardez le contrôle total sur les permissions d'accès.</p>
        
        <h3>Peut-on avoir plusieurs arbres ?</h3>
        <p>En version gratuite, vous pouvez gérer un arbre principal. La version Premium permet de créer plusieurs arbres distincts (famille maternelle, paternelle, etc.).</p>
        
        <h2>📱 Utilisation</h2>
        
        <h3>L'application fonctionne-t-elle sur mobile ?</h3>
        <p>Oui ! AILA Famille est disponible sur :<br>
        • <strong>Web</strong> : www.aila.family (tous navigateurs)<br>
        • <strong>iOS</strong> : iPhone et iPad<br>
        • <strong>Android</strong> : Smartphones et tablettes<br>
        Votre arbre est synchronisé automatiquement entre tous vos appareils.</p>
        
        <h3>Puis-je ajouter des photos ?</h3>
        <p>Absolument ! Vous pouvez ajouter une photo pour chaque membre de votre arbre. Les photos sont stockées de manière sécurisée sur nos serveurs.</p>
        
        <h3>Comment exporter mon arbre ?</h3>
        <p>La version Premium permet d'exporter votre arbre au format GEDCOM (standard de généalogie) et JSON. Vous pouvez ainsi sauvegarder vos données ou les importer dans d'autres logiciels.</p>
        
        <h2>🔒 Sécurité et Confidentialité</h2>
        
        <h3>Mes données sont-elles sécurisées ?</h3>
        <p>Oui, la sécurité est notre priorité :<br>
        • Chiffrement SSL/TLS pour toutes les communications<br>
        • Mots de passe hashés avec bcrypt<br>
        • Serveurs sécurisés et sauvegardes régulières<br>
        • Conformité RGPD</p>
        
        <h3>Vendez-vous mes données ?</h3>
        <p><strong>Non, jamais.</strong> Vos données généalogiques sont personnelles et sensibles. Nous ne les vendons ni ne les partageons avec des tiers. Consultez notre <a href="/privacy">Politique de Confidentialité</a>.</p>
        
        <h3>Comment supprimer mon compte ?</h3>
        <p>Vous pouvez supprimer votre compte à tout moment depuis les paramètres de l'application. Toutes vos données seront définitivement effacées sous 30 jours.</p>
        
        <h2>💳 Tarifs et Premium</h2>
        
        <h3>Quels sont les avantages Premium ?</h3>
        <p>L'abonnement Premium offre :<br>
        • Aucune publicité<br>
        • Export GEDCOM et JSON<br>
        • Arbres illimités<br>
        • Collaborateurs illimités<br>
        • Événements familiaux<br>
        • Support prioritaire</p>
        
        <h3>Combien coûte l'abonnement Premium ?</h3>
        <p>• <strong>Mensuel</strong> : 2,99€/mois<br>
        • <strong>Annuel</strong> : 24,99€/an (économie de 11,89€)</p>
        
        <h3>Puis-je annuler mon abonnement ?</h3>
        <p>Oui, vous pouvez annuler à tout moment. Votre accès Premium reste actif jusqu'à la fin de la période payée.</p>
        
        <h2>📞 Support</h2>
        
        <h3>Comment contacter le support ?</h3>
        <p>Email : <a href="mailto:support@aila.family">support@aila.family</a><br>
        Nous répondons généralement sous 24-48h.</p>
        
        <h3>J'ai trouvé un bug, que faire ?</h3>
        <p>Merci de nous aider à améliorer AILA ! Envoyez-nous un email à <a href="mailto:support@aila.family">support@aila.family</a> en décrivant le problème et les étapes pour le reproduire.</p>
      </article>
    `
  },
  'blog': {
    title: 'Blog Généalogie - Conseils et Astuces | AILA Famille',
    description: 'Découvrez nos articles sur la généalogie : guides pratiques, astuces pour retrouver vos ancêtres, ressources gratuites et conseils d\'experts.',
    h1: 'Blog Généalogie - AILA Famille',
    content: `
      <article>
        <p>Bienvenue sur le blog d'AILA Famille ! Retrouvez ici tous nos conseils et guides pour vous aider dans vos recherches généalogiques.</p>
        
        <h2>📰 Derniers Articles</h2>
        
        <div style="margin: 20px 0; padding: 20px; background: rgba(212, 175, 55, 0.1); border-radius: 12px; border-left: 4px solid #D4AF37;">
          <h3><a href="/retrouver-ancetres-gratuitement" style="color: #D4AF37;">Comment retrouver ses ancêtres gratuitement en 2025</a></h3>
          <p><em>10 min de lecture • Janvier 2025</em></p>
          <p>Découvrez toutes les méthodes et ressources gratuites pour retrouver vos ancêtres : archives en ligne, sites gratuits, astuces d'experts.</p>
        </div>
        
        <div style="margin: 20px 0; padding: 20px; background: rgba(212, 175, 55, 0.1); border-radius: 12px; border-left: 4px solid #D4AF37;">
          <h3><a href="/genealogie-debutant-guide" style="color: #D4AF37;">Comment commencer votre arbre généalogique : Guide complet</a></h3>
          <p><em>8 min de lecture • Janvier 2025</em></p>
          <p>Les étapes essentielles pour débuter vos recherches généalogiques et créer un arbre familial complet.</p>
        </div>
        
        <div style="margin: 20px 0; padding: 20px; background: rgba(212, 175, 55, 0.1); border-radius: 12px; border-left: 4px solid #D4AF37;">
          <h3><a href="/erreurs-genealogie" style="color: #D4AF37;">Les erreurs à éviter en généalogie</a></h3>
          <p><em>6 min de lecture • Janvier 2025</em></p>
          <p>Évitez les pièges courants qui peuvent fausser vos recherches et compromettre la fiabilité de votre arbre.</p>
        </div>
        
        <div style="margin: 20px 0; padding: 20px; background: rgba(212, 175, 55, 0.1); border-radius: 12px; border-left: 4px solid #D4AF37;">
          <h3><a href="/liens-parente-cousinage" style="color: #D4AF37;">Comprendre les liens de parenté et degrés de cousinage</a></h3>
          <p><em>7 min de lecture • Janvier 2025</em></p>
          <p>Maîtrisez le vocabulaire de la généalogie : cousins germains, issus de germains, et plus encore.</p>
        </div>
        
        <div style="margin: 20px 0; padding: 20px; background: rgba(212, 175, 55, 0.1); border-radius: 12px; border-left: 4px solid #D4AF37;">
          <h3><a href="/archives-en-ligne" style="color: #D4AF37;">Les archives en ligne : où chercher vos ancêtres</a></h3>
          <p><em>9 min de lecture • Décembre 2024</em></p>
          <p>Découvrez les meilleures ressources en ligne pour retrouver la trace de vos ancêtres dans les archives.</p>
        </div>
        
        <h2>🏷️ Catégories</h2>
        <ul>
          <li><strong>Guides pratiques</strong> - Tutoriels étape par étape</li>
          <li><strong>Ressources gratuites</strong> - Sites et outils gratuits</li>
          <li><strong>Astuces d'experts</strong> - Conseils avancés</li>
          <li><strong>Histoire familiale</strong> - Préserver et transmettre</li>
        </ul>
        
        <h2>✨ Commencez Votre Arbre</h2>
        <p>Prêt à découvrir vos ancêtres ? Créez votre arbre généalogique gratuitement sur AILA Famille !</p>
        <p style="text-align: center; margin-top: 20px;">
          <a href="/(auth)/register" style="background: #D4AF37; color: #0A1628; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold;">🌳 Créer mon arbre gratuit</a>
        </p>
      </article>
    `
  },
  'retrouver-ancetres-gratuitement': {
    title: 'Comment Retrouver ses Ancêtres Gratuitement en 2025 | Guide Complet',
    description: 'Découvrez toutes les méthodes et ressources 100% gratuites pour retrouver vos ancêtres : archives départementales en ligne, FamilySearch, astuces d\'experts.',
    h1: 'Comment Retrouver ses Ancêtres Gratuitement en 2025',
    content: `
      <article>
        <p><em>Mis à jour en janvier 2025 • 10 min de lecture</em></p>
        
        <p>Vous souhaitez découvrir vos origines familiales sans vous ruiner ? <strong>Bonne nouvelle</strong> : il existe de nombreuses ressources gratuites pour retrouver vos ancêtres. Voici le guide complet pour 2025.</p>
        
        <h2>🎯 Par où commencer ?</h2>
        <p>Avant de vous lancer dans les archives, commencez par exploiter les informations que vous possédez déjà :</p>
        <ol>
          <li><strong>Interrogez votre famille</strong> : Parents, grands-parents, oncles et tantes détiennent souvent des informations précieuses. Posez des questions sur les noms de jeune fille, les lieux de naissance, les professions.</li>
          <li><strong>Rassemblez les documents familiaux</strong> : Livrets de famille, actes de naissance, photos anciennes, lettres. Chaque document est une piste.</li>
          <li><strong>Créez votre arbre en ligne</strong> : Utilisez une application gratuite comme <a href="https://www.aila.family">AÏLA Famille</a> pour organiser vos découvertes et visualiser les liens familiaux.</li>
        </ol>
        
        <h2>📚 Les Archives Départementales en ligne (100% GRATUIT)</h2>
        <p>La France dispose d'un <strong>trésor numérique</strong> : les archives départementales numérisées. Chaque département a son site d'archives avec accès gratuit à :</p>
        <ul>
          <li><strong>Registres paroissiaux</strong> (avant 1792) : baptêmes, mariages, sépultures</li>
          <li><strong>État civil</strong> (depuis 1792) : naissances, mariages, décès</li>
          <li><strong>Recensements de population</strong> : retrouvez vos ancêtres dans leur contexte familial</li>
          <li><strong>Registres matricules militaires</strong> : photos et descriptions physiques de vos aïeux</li>
        </ul>
        <p>💡 <em>Astuce : Tapez "archives départementales + nom du département" sur Google pour trouver le site de votre région.</em></p>
        
        <h2>🌐 Les 5 Sites Gratuits Incontournables</h2>
        
        <h3>1. FamilySearch.org</h3>
        <p>Le site gratuit des Mormons propose des <strong>milliards de documents</strong> du monde entier. Inscription gratuite, base de données massive.</p>
        
        <h3>2. Geneanet.org</h3>
        <p>Version gratuite avec accès aux arbres partagés par d'autres généalogistes. <strong>Idéal pour trouver des cousins éloignés</strong> qui ont déjà fait le travail !</p>
        
        <h3>3. Archives Nationales</h3>
        <p>Documents de l'État central, notaires parisiens. Site : siv.archives-nationales.culture.gouv.fr</p>
        
        <h3>4. Mémoire des Hommes</h3>
        <p>Archives militaires, <strong>morts pour la France</strong> des deux guerres mondiales. Fiches individuelles avec photos.</p>
        
        <h3>5. Base Léonore</h3>
        <p>Dossiers complets des décorés de la <strong>Légion d'Honneur</strong> depuis 1802.</p>
        
        <h2>💡 Astuces pour Optimiser vos Recherches Gratuites</h2>
        <ul>
          <li><strong>Utilisez les tables décennales</strong> : Ces index par période de 10 ans accélèrent considérablement les recherches dans l'état civil.</li>
          <li><strong>Variez l'orthographe</strong> : Avant le XXe siècle, l'orthographe des noms n'était pas fixe. MARTIN, MARTEN, MARTAIN peuvent désigner la même personne.</li>
          <li><strong>Cherchez les frères et sœurs</strong> : Les actes de mariage des collatéraux mentionnent souvent les parents.</li>
          <li><strong>Exploitez les témoins</strong> : Les témoins aux mariages sont souvent des proches (oncles, cousins). Notez leurs noms !</li>
        </ul>
        
        <h2>🔧 Outils Gratuits pour Organiser vos Recherches</h2>
        <ul>
          <li><strong><a href="https://www.aila.family">AÏLA Famille</a></strong> : Application gratuite pour créer et partager votre arbre. Interface moderne, collaboration familiale, rappels d'anniversaires.</li>
          <li><strong>Gramps</strong> : Logiciel open source à télécharger (pour utilisateurs avancés).</li>
          <li><strong>WeRelate</strong> : Wiki généalogique collaboratif gratuit.</li>
        </ul>
        
        <h2>⚠️ Pièges à Éviter</h2>
        <ul>
          <li><strong>Ne copiez pas aveuglément</strong> : Les arbres en ligne contiennent des erreurs. Vérifiez toujours avec les documents originaux.</li>
          <li><strong>Méfiez-vous des sites "tout gratuit"</strong> : Certains promettent des résultats miraculeux mais cachent des frais.</li>
          <li><strong>Allez-y progressivement</strong> : Validez chaque génération avant de passer à la suivante.</li>
        </ul>
        
        <h2>🚀 Commencez Maintenant !</h2>
        <p>La généalogie gratuite est à portée de clic. <strong>Créez votre arbre sur AÏLA Famille</strong> et commencez à découvrir vos ancêtres dès aujourd'hui !</p>
        
        <p style="text-align: center; margin-top: 30px;">
          <a href="/(auth)/register" style="background: #D4AF37; color: #0A1628; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold;">✨ Créer mon arbre gratuit</a>
        </p>
        
        <hr style="margin: 40px 0; border-color: #2A3F5A;">
        
        <h2>📚 Articles Connexes</h2>
        <ul>
          <li><a href="/genealogie-debutant-guide">Guide complet pour débuter en généalogie</a></li>
          <li><a href="/archives-en-ligne">Les meilleures archives en ligne</a></li>
          <li><a href="/erreurs-genealogie">Erreurs à éviter en généalogie</a></li>
        </ul>
      </article>
    `
  }
};

function createStaticPage(pageName, pageData) {
  const pageDir = path.join(distPath, pageName);
  const pageFile = path.join(pageDir, 'index.html');
  
  // Create directory if needed
  if (!fs.existsSync(pageDir)) {
    fs.mkdirSync(pageDir, { recursive: true });
  }
  
  const staticHTML = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <!-- ==================== AILA FAMILLE SEO - ${pageName.toUpperCase()} ==================== -->
  <title>${pageData.title}</title>
  <meta name="description" content="${pageData.description}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="https://www.aila.family/${pageName}" />
  
  <!-- Open Graph -->
  <meta property="og:type" content="article" />
  <meta property="og:url" content="https://www.aila.family/${pageName}" />
  <meta property="og:title" content="${pageData.title}" />
  <meta property="og:description" content="${pageData.description}" />
  <meta property="og:site_name" content="AILA Famille" />
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${pageData.title}" />
  <meta name="twitter:description" content="${pageData.description}" />
  
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: linear-gradient(135deg, #0A1628 0%, #1A2F4A 50%, #0A1628 100%);
      color: #E2E8F0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.7;
      min-height: 100vh;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    header {
      text-align: center;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 1px solid #2A3F5A;
    }
    .logo { color: #D4AF37; font-size: 2em; margin-bottom: 10px; }
    h1 {
      color: #D4AF37;
      font-size: 1.8em;
      margin-bottom: 10px;
    }
    h2 {
      color: #D4AF37;
      font-size: 1.3em;
      margin-top: 30px;
      margin-bottom: 15px;
      padding-bottom: 8px;
      border-bottom: 1px solid #2A3F5A;
    }
    h3 {
      color: #B8C5D6;
      font-size: 1.1em;
      margin-top: 20px;
      margin-bottom: 10px;
    }
    p {
      margin-bottom: 15px;
      color: #B8C5D6;
    }
    ul {
      margin-bottom: 15px;
      padding-left: 25px;
    }
    li {
      margin-bottom: 8px;
      color: #B8C5D6;
    }
    a {
      color: #D4AF37;
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
    strong {
      color: #FFFFFF;
    }
    em {
      color: #6B7C93;
    }
    .back-link {
      display: inline-block;
      margin-bottom: 20px;
      padding: 10px 20px;
      background: rgba(212, 175, 55, 0.1);
      border: 1px solid #D4AF37;
      border-radius: 8px;
    }
    footer {
      margin-top: 50px;
      padding-top: 20px;
      border-top: 1px solid #2A3F5A;
      text-align: center;
      color: #6B7C93;
      font-size: 0.9em;
    }
    .footer-links a {
      margin: 0 10px;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="logo">🌳 AILA Famille</div>
      <a href="/" class="back-link">← Retour à l'accueil</a>
    </header>
    
    <main>
      <h1>${pageData.h1}</h1>
      ${pageData.content}
    </main>
    
    <footer>
      <div class="footer-links">
        <a href="/">Accueil</a>
        <a href="/privacy">Confidentialité</a>
        <a href="/terms">CGU</a>
        <a href="/about">À propos</a>
        <a href="/faq">FAQ</a>
      </div>
      <p style="margin-top: 15px;">© 2025 AILA Famille - Application de généalogie</p>
    </footer>
  </div>
</body>
</html>`;
  
  fs.writeFileSync(pageFile, staticHTML, 'utf8');
  return true;
}

const languageHomes = {
  en: {
    htmlLang: 'en',
    locale: 'en_US',
    title: 'Free Family Tree App | AÏLA — Create and Share Your Tree',
    description: 'Create a private family tree and share it with your relatives. Free to start, with a demo and no account. Each person sees AÏLA in their own language.',
    h1: 'Create your family tree and share it',
    lead: 'AÏLA is a private family tree your relatives can fill in together. It is free to start, and each person sees it in their own language.',
    features: [
      ['A tree you build together', 'Add parents, children and spouses. The picture of the family updates as you go.'],
      ['A demo before any account', 'Open the Martin family, click a person, add someone. No sign-up required to try.'],
      ['A free copy of your tree', 'Once you have an account, download a JSON or GEDCOM file and keep it.'],
    ],
    demo: 'Try the demo',
    account: 'Create my tree',
    faqTitle: 'Questions',
    faq: [
      ['Is AÏLA free?', 'Yes to start. You can build and share the tree without paying. A premium option removes ads.'],
      ['Can my family use another language?', 'Yes. The app follows the language of the phone or browser: English, French, Spanish, Portuguese, German or Italian.'],
    ],
  },
  es: {
    htmlLang: 'es',
    locale: 'es_ES',
    title: 'Árbol genealógico gratis | AÏLA — Crea y comparte el de tu familia',
    description: 'Crea el árbol privado de tu familia y compártelo. Empieza gratis, con una demo y sin cuenta. Cada persona ve AÏLA en su idioma.',
    h1: 'Crea el árbol genealógico de tu familia',
    lead: 'AÏLA es un árbol privado que la familia completa junta. Se empieza gratis, y cada persona lo ve en su idioma.',
    features: [
      ['Un árbol que se construye juntos', 'Añade padres, hijos y parejas. El dibujo de la familia se actualiza al momento.'],
      ['Una demo sin cuenta', 'Abre la familia Martín, pulsa una persona, añade a alguien. No hace falta registrarse para probar.'],
      ['Una copia gratuita', 'Con una cuenta, descarga el árbol en JSON o GEDCOM y consérvalo.'],
    ],
    demo: 'Probar la demo',
    account: 'Crear mi árbol',
    faqTitle: 'Preguntas',
    faq: [
      ['¿AÏLA es gratis?', 'Sí para empezar. Puedes crear y compartir el árbol sin pagar. Una opción premium quita la publicidad.'],
      ['¿Mi familia puede usar otro idioma?', 'Sí. La aplicación sigue el idioma del teléfono o del navegador: español, francés, inglés, portugués, alemán o italiano.'],
    ],
  },
  pt: {
    htmlLang: 'pt',
    locale: 'pt_BR',
    title: 'Árvore genealógica grátis | AÏLA — Crie e compartilhe a da sua família',
    description: 'Crie a árvore privada da sua família e compartilhe. Comece grátis, com uma demonstração e sem conta. Cada pessoa vê o AÏLA no próprio idioma.',
    h1: 'Crie a árvore genealógica da sua família',
    lead: 'O AÏLA é uma árvore privada que a família preenche junta. Começa grátis, e cada pessoa vê no próprio idioma.',
    features: [
      ['Uma árvore feita em conjunto', 'Adicione pais, filhos e cônjuges. O desenho da família se atualiza na hora.'],
      ['Uma demo sem conta', 'Abra a família Martin, toque numa pessoa, acrescente alguém. Não precisa cadastrar para experimentar.'],
      ['Uma cópia gratuita', 'Com uma conta, baixe a árvore em JSON ou GEDCOM e guarde.'],
    ],
    demo: 'Experimentar a demo',
    account: 'Criar minha árvore',
    faqTitle: 'Perguntas',
    faq: [
      ['O AÏLA é grátis?', 'Sim para começar. Dá para criar e compartilhar a árvore sem pagar. Uma opção premium tira os anúncios.'],
      ['Minha família pode usar outro idioma?', 'Sim. O aplicativo segue o idioma do celular ou do navegador: português, francês, inglês, espanhol, alemão ou italiano.'],
    ],
  },
  de: {
    htmlLang: 'de',
    locale: 'de_DE',
    title: 'Stammbaum kostenlos erstellen | AÏLA — Familienstammbaum teilen',
    description: 'Erstellen Sie den privaten Stammbaum Ihrer Familie und teilen Sie ihn. Kostenlos starten, mit einer Demo und ohne Konto. Jede Person sieht AÏLA in ihrer Sprache.',
    h1: 'Erstellen Sie den Stammbaum Ihrer Familie',
    lead: 'AÏLA ist ein privater Stammbaum, den die Familie gemeinsam ausfüllt. Der Start ist kostenlos, und jede Person sieht ihn in ihrer Sprache.',
    features: [
      ['Ein Baum, den Sie gemeinsam bauen', 'Eltern, Kinder und Partner eintragen. Die Familienzeichnung aktualisiert sich sofort.'],
      ['Eine Demo ohne Konto', 'Öffnen Sie die Familie Martin, tippen Sie auf eine Person, fügen Sie jemanden hinzu. Zum Ausprobieren ist kein Konto nötig.'],
      ['Eine kostenlose Kopie', 'Mit einem Konto laden Sie den Baum als JSON oder GEDCOM herunter und behalten ihn.'],
    ],
    demo: 'Demo ausprobieren',
    account: 'Meinen Stammbaum erstellen',
    faqTitle: 'Fragen',
    faq: [
      ['Ist AÏLA kostenlos?', 'Ja zum Start. Sie können den Baum erstellen und teilen, ohne zu zahlen. Eine Premium-Option entfernt die Werbung.'],
      ['Kann meine Familie eine andere Sprache nutzen?', 'Ja. Die App folgt der Sprache des Telefons oder Browsers: Deutsch, Französisch, Englisch, Spanisch, Portugiesisch oder Italienisch.'],
    ],
  },
  it: {
    htmlLang: 'it',
    locale: 'it_IT',
    title: 'Albero genealogico gratis | AÏLA — Crea e condividi quello di famiglia',
    description: 'Crea l\'albero privato della tua famiglia e condividilo. Inizia gratis, con una demo e senza account. Ogni persona vede AÏLA nella propria lingua.',
    h1: 'Crea l\'albero genealogico della tua famiglia',
    lead: 'AÏLA è un albero privato che la famiglia compila insieme. Si inizia gratis, e ogni persona lo vede nella propria lingua.',
    features: [
      ['Un albero costruito insieme', 'Aggiungi genitori, figli e coniugi. Il disegno della famiglia si aggiorna subito.'],
      ['Una demo senza account', 'Apri la famiglia Martin, tocca una persona, aggiungine un\'altra. Per provare non serve registrarsi.'],
      ['Una copia gratuita', 'Con un account scarichi l\'albero in JSON o GEDCOM e lo conservi.'],
    ],
    demo: 'Prova la demo',
    account: 'Crea il mio albero',
    faqTitle: 'Domande',
    faq: [
      ['AÏLA è gratis?', 'Sì per iniziare. Puoi creare e condividere l\'albero senza pagare. Un\'opzione premium toglie la pubblicità.'],
      ['La mia famiglia può usare un\'altra lingua?', 'Sì. L\'app segue la lingua del telefono o del browser: italiano, francese, inglese, spagnolo, portoghese o tedesco.'],
    ],
  },
};

function hreflangBlock() {
  const links = [
    ['fr', 'https://www.aila.family/'],
    ['en', 'https://www.aila.family/en'],
    ['es', 'https://www.aila.family/es'],
    ['pt', 'https://www.aila.family/pt'],
    ['de', 'https://www.aila.family/de'],
    ['it', 'https://www.aila.family/it'],
    ['x-default', 'https://www.aila.family/'],
  ];
  return links.map(([lang, href]) => `  <link rel="alternate" hreflang="${lang}" href="${href}" />`).join('\n');
}

function languageSwitcher(current) {
  const items = [
    ['fr', '/', 'FR'],
    ['en', '/en', 'EN'],
    ['es', '/es', 'ES'],
    ['pt', '/pt', 'PT'],
    ['de', '/de', 'DE'],
    ['it', '/it', 'IT'],
  ];
  return items.map(([code, href, label]) => {
    if (code === current) return `<strong>${label}</strong>`;
    return `<a href="${href}">${label}</a>`;
  }).join(' · ');
}

function createLanguageHome(code, page) {
  const pageDir = path.join(distPath, code);
  const pageFile = path.join(pageDir, 'index.html');
  if (!fs.existsSync(pageDir)) fs.mkdirSync(pageDir, { recursive: true });

  const features = page.features.map(([title, text]) => `<h2>${title}</h2><p>${text}</p>`).join('\n');
  const faq = page.faq.map(([q, a]) => `<p><strong>${q}</strong><br>${a}</p>`).join('\n');
  const html = `<!DOCTYPE html>
<html lang="${page.htmlLang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.title}</title>
  <meta name="description" content="${page.description}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="https://www.aila.family/${code}" />
${hreflangBlock()}
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://www.aila.family/${code}" />
  <meta property="og:title" content="${page.title}" />
  <meta property="og:description" content="${page.description}" />
  <meta property="og:site_name" content="AÏLA" />
  <meta property="og:locale" content="${page.locale}" />
  <meta property="og:image" content="https://www.aila.family/og-image.svg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${page.title}" />
  <meta name="twitter:description" content="${page.description}" />
  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"WebSite","name":"AÏLA","url":"https://www.aila.family/${code}","inLanguage":"${page.htmlLang}","description":"${page.description.replace(/"/g, '\\"')}"}
  </script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0A1628; color: #E2E8F0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.7; }
    .container { max-width: 760px; margin: 0 auto; padding: 32px 20px 64px; }
    .langs { color: #8BA1B7; margin-bottom: 28px; }
    .langs a, .langs strong { color: #D4AF37; margin: 0 4px; text-decoration: none; }
    h1 { color: #D4AF37; font-size: 2em; margin-bottom: 12px; }
    h2 { color: #D4AF37; font-size: 1.2em; margin-top: 28px; }
    p { color: #B8C5D6; margin: 10px 0; }
    .cta { display: inline-block; margin: 8px 8px 0 0; padding: 12px 22px; border-radius: 24px; text-decoration: none; font-weight: 700; }
    .cta-primary { background: #D4AF37; color: #0A1628; }
    .cta-secondary { border: 2px solid #D4AF37; color: #D4AF37; }
  </style>
</head>
<body>
  <div class="container">
    <nav class="langs">${languageSwitcher(code)}</nav>
    <h1>${page.h1}</h1>
    <p>${page.lead}</p>
    <p>
      <a class="cta cta-primary" href="/tree?preview=true&amp;lang=${code}">${page.demo}</a>
      <a class="cta cta-secondary" href="/register?lang=${code}">${page.account}</a>
    </p>
    ${features}
    <h2>${page.faqTitle}</h2>
    ${faq}
  </div>
</body>
</html>`;
  fs.writeFileSync(pageFile, html, 'utf8');
}

function addHreflangToFrenchHome() {
  const file = path.join(distPath, 'index.html');
  if (!fs.existsSync(file)) return;
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('hreflang="x-default"')) return;
  html = html.replace('</head>', hreflangBlock() + '\n</head>');
  fs.writeFileSync(file, html, 'utf8');
  console.log('   ✅ Hreflang ajouté sur l accueil français');
}

// Main execution
console.log('📁 Processing HTML files in dist/...');
const result = processAllHTMLFiles(distPath);

// Create static legal pages
console.log('');
console.log('📄 Creating static legal pages...');
for (const [pageName, pageData] of Object.entries(staticPages)) {
  if (createStaticPage(pageName, pageData)) {
    console.log(`   ✅ Created static page: /${pageName}`);
  }
}

console.log('');
console.log('🌍 Creating language homepages...');
for (const [code, page] of Object.entries(languageHomes)) {
  createLanguageHome(code, page);
  console.log(`   ✅ Created language home: /${code}`);
}
addHreflangToFrenchHome();

console.log('');
console.log('🎉 SEO Injection Complete!');
console.log(`   ✅ Files processed: ${result.processed}`);
console.log(`   ⏭️  Files skipped: ${result.skipped}`);
console.log(`   📄 Static pages created: ${Object.keys(staticPages).length}`);
console.log('');
console.log('📋 Injected content:');
console.log('   - Meta tags: title, description, keywords, robots');
console.log('   - Open Graph tags for social sharing');
console.log('   - Twitter Card tags');
console.log('   - Structured Data (JSON-LD)');
console.log('   - Noscript fallback content for crawlers');
console.log('   - Google Analytics');
console.log('   - PWA meta tags');
console.log('   - Static legal pages (Privacy, Terms)');
