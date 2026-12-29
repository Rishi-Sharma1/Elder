import React, { useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Modal,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import useResponsive from "../hooks/useResponsive";
import { useAccessibility } from "../context/AccessibilityContext";
import {
  appFontFamily,
  displayFontFamily,
  kineticRadii,
  kineticShadows,
} from "../theme/kineticTokens";
import KineticButton from "../components/KineticButton";
import KineticCard from "../components/KineticCard";
import Marquee from "../components/Marquee";
import { InView } from "../components/core/InView";
import { SpotlightCard } from "../components/core/SpotlightCard";
import RoleSelectModal from "../components/RoleSelectModal";
import { AccessibilityButton } from "../components/AccessibilityControls";

const LEGAL_CONTENT = {
  Privacy: {
    title: "Privacy Policy",
    body: "ElderConnect protects your personal and medical information using encrypted authentication and secure storage. Your contact details are only shared with verified volunteers or approved NGOs when you actively submit a request or delivery order.",
  },
  Terms: {
    title: "Terms of Service",
    body: "ElderConnect connects older adults, volunteers, and NGOs to coordinate daily assistance, deliveries, and community events. For life-threatening medical emergencies, please always contact your local emergency number immediately.",
  },
};

export default function HomeScreen({ navigation }) {
  const { isMobile, isTablet } = useResponsive();
  const isCompactNav = isMobile || isTablet;
  const { colors, scaleFont, openAccessibilityModal, highContrast } = useAccessibility();

  const [isRoleModalVisible, setRoleModalVisible] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [legalModal, setLegalModal] = useState(null);

  const scrollViewRef = useRef(null);
  const sectionPositions = useRef({});

  const registerSection = (key) => (event) => {
    sectionPositions.current[key] = event.nativeEvent.layout.y;
  };

  const scrollToSection = (key) => {
    setMobileMenuOpen(false);
    const y = key === "top" ? 0 : sectionPositions.current[key];
    if (typeof y === "number" && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: Math.max(0, y - 16), animated: true });
    }
  };

  const openRoleSignup = (role) => {
    setMobileMenuOpen(false);
    navigation.navigate("Signup", { role });
  };

  const navItems = [
    { label: "Services", key: "services" },
    { label: "Features", key: "features" },
    { label: "How it works", key: "how" },
    { label: "Mission", key: "mission" },
  ];

  const audiences = [
    {
      role: "elder",
      icon: "heart",
      title: "For Seniors",
      subtitle: "Care & Companionship",
      desc: "Request medicine, groceries, and daily help—or enjoy friendly conversations and local events designed for comfort.",
      accent: colors.accent,
      tint: colors.accentContainer,
      subtitleColor: colors.accentForegroundContainer,
      cta: "Join as Senior",
    },
    {
      role: "volunteer",
      icon: "people",
      title: "For Volunteers",
      subtitle: "Make a Meaningful Impact",
      desc: "Offer a helping hand with errands, deliveries, or visits nearby and brighten an older neighbor's day.",
      accent: colors.secondary,
      tint: colors.secondaryContainer,
      subtitleColor: colors.secondaryForegroundContainer,
      cta: "Join as Volunteer",
    },
    {
      role: "ngo",
      icon: "business",
      title: "For NGOs",
      subtitle: "Efficient Coordination",
      desc: "Manage incoming senior requests, assign verified volunteers, publish community events, and track impact.",
      accent: colors.info,
      tint: colors.infoContainer,
      subtitleColor: colors.infoForegroundContainer,
      cta: "Register Organization",
    },
  ];

  const features = [
    {
      icon: "medkit",
      title: "Medicine & Grocery Delivery",
      desc: "Timely delivery of prescriptions and essentials right to your doorstep with live tracking.",
      tint: colors.accentContainer,
      color: colors.accent,
    },
    {
      icon: "chatbubbles",
      title: "24/7 AI Companion",
      desc: "Friendly, easy-to-use chat assistance whenever you have questions or want company.",
      tint: colors.infoContainer,
      color: colors.info,
    },
    {
      icon: "document-text",
      title: "Organized Requests",
      desc: "Submit and track help requests clearly with real-time status updates every step of the way.",
      tint: colors.secondaryContainer,
      color: colors.secondary,
    },
    {
      icon: "calendar",
      title: "Community Events",
      desc: "Discover local gatherings hosted by partner NGOs to stay connected and active.",
      tint: colors.successContainer,
      color: colors.success,
    },
  ];

  const steps = [
    {
      number: "1",
      title: "Choose your role",
      desc: "Sign up in minutes as a Senior, Volunteer, or Partner NGO with clear guidance.",
    },
    {
      number: "2",
      title: "Complete your profile",
      desc: "Add your phone number, city, and emergency contact so we can match you locally.",
    },
    {
      number: "3",
      title: "Connect & get help",
      desc: "Request support, accept nearby tasks, or coordinate community programs effortlessly.",
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Sticky Top Navbar */}
      <View
        style={[
          styles.navbar,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.borderVariant,
            borderBottomWidth: highContrast ? 2 : 1,
          },
        ]}
      >
        <View style={styles.navInner}>
          {/* Brand Logo */}
          <Pressable
            onPress={() => scrollToSection("top")}
            accessibilityRole="button"
            accessibilityLabel="ElderConnect home"
            style={[styles.navLeft, Platform.OS === "web" ? { cursor: "pointer" } : null]}
          >
            <View style={[styles.logoBadge, { backgroundColor: colors.accentContainer }]}>
              <Ionicons name="heart-half" size={20} color={colors.accent} />
            </View>
            <Text style={[styles.logoText, { color: colors.foreground, fontSize: scaleFont(20) }]}>
              Elder<Text style={{ color: colors.accent }}>Connect</Text>
            </Text>
          </Pressable>

          {/* Desktop Center Links */}
          {!isCompactNav && (
            <View style={styles.navLinks}>
              {navItems.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => scrollToSection(item.key)}
                  accessibilityRole="button"
                  style={({ hovered }) => [
                    styles.navLinkBtn,
                    hovered && { backgroundColor: colors.backgroundContainerLow },
                    Platform.OS === "web" ? { cursor: "pointer" } : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.navLink,
                      { color: colors.mutedForeground, fontSize: scaleFont(15) },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* Right Controls */}
          <View style={styles.navRight}>
            <AccessibilityButton compact={isMobile} />

            {!isCompactNav ? (
              <>
                <KineticButton
                  title="Log In"
                  variant="outlined"
                  size="small"
                  onPress={() => navigation.navigate("Login")}
                />
                <KineticButton
                  title="Register"
                  variant="filled"
                  size="small"
                  onPress={() => setRoleModalVisible(true)}
                />
              </>
            ) : (
              <Pressable
                onPress={() => setMobileMenuOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Open navigation menu"
                style={[
                  styles.menuBtn,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                  },
                ]}
              >
                <Ionicons name="menu" size={24} color={colors.foreground} />
              </Pressable>
            )}
          </View>
        </View>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Hero Section ─── */}
        <View
          style={[
            styles.heroSection,
            { backgroundColor: colors.background },
            isMobile && styles.heroSectionMobile,
          ]}
        >
          {/* Gentle ambient background accents */}
          <View style={[styles.ambientTeal, { backgroundColor: colors.accentContainer }]} />
          <View style={[styles.ambientAmber, { backgroundColor: colors.secondaryContainer }]} />

          <View style={styles.heroInner}>
            <View
              style={[
                styles.heroPill,
                {
                  backgroundColor: colors.accentContainer,
                  borderColor: colors.accent,
                },
              ]}
            >
              <Ionicons name="shield-checkmark" size={16} color={colors.accent} />
              <Text
                style={[
                  styles.heroPillText,
                  { color: colors.accentForegroundContainer, fontSize: scaleFont(14) },
                ]}
              >
                Trusted community care for seniors, volunteers & NGOs
              </Text>
            </View>

            <Text
              accessibilityRole="header"
              style={[
                styles.heroTitle,
                {
                  color: colors.foreground,
                  fontSize: scaleFont(isMobile ? 32 : 48),
                  lineHeight: scaleFont(isMobile ? 40 : 58),
                },
              ]}
            >
              Connecting generations,{"\n"}
              <Text style={{ color: colors.accent }}>enriching lives</Text>
            </Text>

            <Text
              style={[
                styles.heroSubtitle,
                {
                  color: colors.mutedForeground,
                  fontSize: scaleFont(isMobile ? 17 : 19),
                  lineHeight: scaleFont(isMobile ? 27 : 30),
                },
              ]}
            >
              ElderConnect brings together older adults, caring volunteers, and local NGOs
              to make everyday support simple, safe, and dignified.
            </Text>

            <View style={[styles.heroButtons, isMobile && styles.heroButtonsMobile]}>
              <KineticButton
                title="Get Started"
                variant="filled"
                size="large"
                iconRight={<Ionicons name="arrow-forward" size={20} color="#FFFFFF" />}
                onPress={() => setRoleModalVisible(true)}
                style={isMobile ? styles.fullWidthBtn : styles.heroBtn}
              />
              <KineticButton
                title="Sign In"
                variant="outlined"
                size="large"
                onPress={() => navigation.navigate("Login")}
                style={isMobile ? styles.fullWidthBtn : styles.heroBtn}
              />
            </View>

            {/* Quick Trust Row */}
            <View style={styles.trustRow}>
              {[
                { icon: "checkmark-circle", text: "Verified volunteers" },
                { icon: "time", text: "24/7 AI support" },
                { icon: "accessibility", text: "Easy large-text mode" },
              ].map((item) => (
                <View key={item.text} style={styles.trustItem}>
                  <Ionicons name={item.icon} size={18} color={colors.accent} />
                  <Text
                    style={[
                      styles.trustText,
                      { color: colors.mutedForeground, fontSize: scaleFont(14) },
                    ]}
                  >
                    {item.text}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* ─── Community Impact Strip ─── */}
        <Marquee />

        {/* ─── Audiences / Services Section ─── */}
        <View
          onLayout={registerSection("services")}
          style={[styles.section, { backgroundColor: colors.background }]}
        >
          <InView
            variants={{
              hidden: { opacity: 0, y: 24 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.35 }}
          >
            <View style={styles.sectionHeaderCenter}>
              <Text style={[styles.sectionLabel, { color: colors.accent, fontSize: scaleFont(14) }]}>
                Our Services
              </Text>
              <Text
                accessibilityRole="header"
                style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(isMobile ? 26 : 34) }]}
              >
                Tailored for our community
              </Text>
              <Text
                style={[
                  styles.sectionSubtitle,
                  { color: colors.mutedForeground, fontSize: scaleFont(17) },
                ]}
              >
                Whether you are looking for help, want to give back, or coordinate an organization,
                choose your path below to get started.
              </Text>
            </View>

            <View style={[styles.audienceGrid, isCompactNav && styles.columnGrid]}>
              {audiences.map((card) => (
                <SpotlightCard
                  key={card.role}
                  spotlightColor={card.accent}
                  onPress={() => openRoleSignup(card.role)}
                  accessibilityLabel={`${card.title} - ${card.cta}`}
                  style={[styles.audienceCard, !isCompactNav && { flex: 1 }]}
                >
                  <View style={styles.audienceInner}>
                    <View style={[styles.cardIconCircle, { backgroundColor: card.tint }]}>
                      <Ionicons name={card.icon} size={26} color={card.accent} />
                    </View>
                    <Text
                      style={[
                        styles.audienceTitle,
                        { color: colors.foreground, fontSize: scaleFont(21) },
                      ]}
                    >
                      {card.title}
                    </Text>
                    <Text
                      style={[
                        styles.audienceSubtitle,
                        { color: card.subtitleColor, fontSize: scaleFont(14) },
                      ]}
                    >
                      {card.subtitle}
                    </Text>
                    <Text
                      style={[
                        styles.audienceDesc,
                        { color: colors.mutedForeground, fontSize: scaleFont(16) },
                      ]}
                    >
                      {card.desc}
                    </Text>
                    <View style={styles.cardActionRow}>
                      <Text
                        style={[
                          styles.cardActionText,
                          { color: card.accent, fontSize: scaleFont(15) },
                        ]}
                      >
                        {card.cta}
                      </Text>
                      <Ionicons name="arrow-forward" size={18} color={card.accent} />
                    </View>
                  </View>
                </SpotlightCard>
              ))}
            </View>
          </InView>
        </View>

        {/* ─── Core Features (2x2 Equal Grid) ─── */}
        <View
          onLayout={registerSection("features")}
          style={[styles.section, { backgroundColor: colors.backgroundContainerLow }]}
        >
          <InView
            variants={{
              hidden: { opacity: 0, y: 24 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.35 }}
          >
            <View style={styles.sectionHeaderCenter}>
              <Text style={[styles.sectionLabel, { color: colors.accent, fontSize: scaleFont(14) }]}>
                Features
              </Text>
              <Text
                accessibilityRole="header"
                style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(isMobile ? 26 : 34) }]}
              >
                Everything you need, kept simple
              </Text>
            </View>

            <View style={styles.featuresGrid}>
              {features.map((item) => (
                <View
                  key={item.title}
                  style={[
                    styles.featureCell,
                    isMobile ? { width: "100%" } : { width: "48%" },
                  ]}
                >
                  <KineticCard
                    onPress={() => setRoleModalVisible(true)}
                    style={styles.featureCard}
                  >
                    <View style={[styles.featureIconWrap, { backgroundColor: item.tint }]}>
                      <Ionicons name={item.icon} size={26} color={item.color} />
                    </View>
                    <Text
                      style={[
                        styles.featureTitle,
                        { color: colors.foreground, fontSize: scaleFont(19) },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.featureDesc,
                        { color: colors.mutedForeground, fontSize: scaleFont(16) },
                      ]}
                    >
                      {item.desc}
                    </Text>
                  </KineticCard>
                </View>
              ))}
            </View>
          </InView>
        </View>

        {/* ─── How It Works (3 Steps) ─── */}
        <View
          onLayout={registerSection("how")}
          style={[styles.section, { backgroundColor: colors.background }]}
        >
          <View style={styles.sectionHeaderCenter}>
            <Text style={[styles.sectionLabel, { color: colors.accent, fontSize: scaleFont(14) }]}>
              How It Works
            </Text>
            <Text
              accessibilityRole="header"
              style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(isMobile ? 26 : 34) }]}
            >
              Get started in 3 easy steps
            </Text>
          </View>

          <View style={[styles.stepsRow, isMobile && styles.columnGrid]}>
            {steps.map((step) => (
              <KineticCard key={step.number} variant="filled" style={[styles.stepCard, !isMobile && { flex: 1 }]}>
                <View style={[styles.stepNumberBadge, { backgroundColor: colors.accent }]}>
                  <Text style={styles.stepNumberText}>{step.number}</Text>
                </View>
                <Text
                  style={[
                    styles.stepTitle,
                    { color: colors.foreground, fontSize: scaleFont(18) },
                  ]}
                >
                  {step.title}
                </Text>
                <Text
                  style={[
                    styles.stepDesc,
                    { color: colors.mutedForeground, fontSize: scaleFont(15) },
                  ]}
                >
                  {step.desc}
                </Text>
              </KineticCard>
            ))}
          </View>
        </View>

        {/* ─── Why Choose Us ─── */}
        <View style={[styles.section, { backgroundColor: colors.backgroundContainerLow }]}>
          <View style={[styles.whyRow, isCompactNav && styles.columnGrid]}>
            <View style={[styles.whyLeft, !isCompactNav && { flex: 1 }]}>
              <Text
                style={[
                  styles.sectionLabel,
                  { color: colors.accent, textAlign: "left", fontSize: scaleFont(14) },
                ]}
              >
                Why Choose Us
              </Text>
              <Text
                accessibilityRole="header"
                style={[
                  styles.whyTitle,
                  { color: colors.foreground, fontSize: scaleFont(isMobile ? 25 : 32) },
                ]}
              >
                Supportive care designed for everyday life
              </Text>
              <Text
                style={[
                  styles.whyDesc,
                  { color: colors.mutedForeground, fontSize: scaleFont(17) },
                ]}
              >
                We combine the warmth of human connection with clear, accessible technology
                so seniors, families, volunteers, and NGOs can focus on what matters most.
              </Text>
            </View>

            <View style={[styles.whyRight, !isCompactNav && { flex: 1 }]}>
              {[
                "ID-verified volunteers and approved partner NGOs",
                "Clear, large-text friendly screens and high contrast",
                "Real-time tracking for medicine and grocery deliveries",
                "24/7 AI companion ready to answer questions",
              ].map((item) => (
                <KineticCard key={item} style={styles.checkCard}>
                  <View style={[styles.checkCircle, { backgroundColor: colors.successContainer }]}>
                    <Ionicons name="checkmark" size={18} color={colors.success} />
                  </View>
                  <Text
                    style={[
                      styles.checkText,
                      { color: colors.foreground, fontSize: scaleFont(16) },
                    ]}
                  >
                    {item}
                  </Text>
                </KineticCard>
              ))}
            </View>
          </View>
        </View>

        {/* ─── Mission Section ─── */}
        <View
          onLayout={registerSection("mission")}
          style={[styles.section, { backgroundColor: colors.background }]}
        >
          <View style={styles.missionWrap}>
            <Text style={[styles.sectionLabel, { color: colors.accent, fontSize: scaleFont(14) }]}>
              Our Mission
            </Text>
            <Text
              accessibilityRole="header"
              style={[styles.sectionTitle, { color: colors.foreground, fontSize: scaleFont(isMobile ? 26 : 34) }]}
            >
              Building a safer, more connected world
            </Text>
            <Text
              style={[
                styles.missionText,
                { color: colors.mutedForeground, fontSize: scaleFont(18) },
              ]}
            >
              We believe every older adult deserves to age with dignity, surrounded by a community
              that cares. Through compassionate volunteerism and thoughtful technology, we bridge
              the gap between generations.
            </Text>
          </View>
        </View>

        {/* ─── Final CTA Banner ─── */}
        <View style={styles.ctaOuter}>
          <View style={[styles.ctaBanner, { backgroundColor: colors.accent }, kineticShadows.md]}>
            <Text
              accessibilityRole="header"
              style={[styles.ctaTitle, { fontSize: scaleFont(isMobile ? 26 : 34) }]}
            >
              Ready to make a difference?
            </Text>
            <Text style={[styles.ctaSubtitle, { fontSize: scaleFont(17) }]}>
              Join thousands of seniors, volunteers, and NGOs building stronger local communities.
            </Text>
            <View style={[styles.heroButtons, isMobile && styles.heroButtonsMobile, { marginBottom: 0 }]}>
              <KineticButton
                title="Join Now"
                variant="inverse"
                size="large"
                iconRight={<Ionicons name="arrow-forward" size={20} color={colors.accent} />}
                onPress={() => setRoleModalVisible(true)}
                style={isMobile ? styles.fullWidthBtn : styles.heroBtn}
              />
              <KineticButton
                title="Sign In"
                variant="inverseOutlined"
                size="large"
                onPress={() => navigation.navigate("Login")}
                style={isMobile ? styles.fullWidthBtn : styles.heroBtn}
              />
            </View>
          </View>
        </View>

        {/* ─── Footer ─── */}
        <View
          style={[
            styles.footer,
            {
              backgroundColor: colors.surface,
              borderTopColor: colors.borderVariant,
            },
          ]}
        >
          <View style={[styles.footerTop, isMobile && { flexDirection: "column", gap: 28 }]}>
            <View style={styles.footerBrand}>
              <View style={styles.navLeft}>
                <View style={[styles.logoBadge, { backgroundColor: colors.accentContainer }]}>
                  <Ionicons name="heart-half" size={20} color={colors.accent} />
                </View>
                <Text style={[styles.logoText, { color: colors.foreground, fontSize: scaleFont(20) }]}>
                  Elder<Text style={{ color: colors.accent }}>Connect</Text>
                </Text>
              </View>
              <Text
                style={[
                  styles.footerBrandDesc,
                  { color: colors.mutedForeground, fontSize: scaleFont(15) },
                ]}
              >
                Dedicated to enhancing the quality of life for seniors through compassionate
                volunteerism and accessible technology.
              </Text>
            </View>

            <View style={styles.footerCol}>
              <Text style={[styles.footerColTitle, { color: colors.foreground, fontSize: scaleFont(15) }]}>
                Platform
              </Text>
              {navItems.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => scrollToSection(item.key)}
                  accessibilityRole="button"
                  style={Platform.OS === "web" ? { cursor: "pointer" } : undefined}
                >
                  <Text
                    style={[
                      styles.footerLink,
                      { color: colors.mutedForeground, fontSize: scaleFont(15) },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.footerCol}>
              <Text style={[styles.footerColTitle, { color: colors.foreground, fontSize: scaleFont(15) }]}>
                Support & Legal
              </Text>
              <Pressable
                onPress={openAccessibilityModal}
                accessibilityRole="button"
                style={Platform.OS === "web" ? { cursor: "pointer" } : undefined}
              >
                <Text style={[styles.footerLink, { color: colors.accent, fontWeight: "700", fontSize: scaleFont(15) }]}>
                  Accessibility Settings
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setLegalModal("Privacy")}
                accessibilityRole="button"
                style={Platform.OS === "web" ? { cursor: "pointer" } : undefined}
              >
                <Text style={[styles.footerLink, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                  Privacy Policy
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setLegalModal("Terms")}
                accessibilityRole="button"
                style={Platform.OS === "web" ? { cursor: "pointer" } : undefined}
              >
                <Text style={[styles.footerLink, { color: colors.mutedForeground, fontSize: scaleFont(15) }]}>
                  Terms of Service
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={[styles.footerBottom, { borderTopColor: colors.borderVariant }]}>
            <Text style={[styles.footerCopyright, { color: colors.mutedForeground, fontSize: scaleFont(14) }]}>
              © 2026 ElderConnect. All rights reserved.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Mobile Navigation Drawer Modal */}
      <Modal
        visible={isMobileMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMobileMenuOpen(false)}
      >
        <Pressable
          style={[styles.menuBackdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setMobileMenuOpen(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.menuSheet,
              { backgroundColor: colors.surface, borderColor: colors.borderVariant },
              kineticShadows.lg,
            ]}
          >
            <View style={styles.menuHeader}>
              <Text style={[styles.logoText, { color: colors.foreground, fontSize: scaleFont(20) }]}>
                Elder<Text style={{ color: colors.accent }}>Connect</Text>
              </Text>
              <Pressable
                onPress={() => setMobileMenuOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close menu"
                style={styles.closeMenuBtn}
              >
                <Ionicons name="close" size={26} color={colors.foreground} />
              </Pressable>
            </View>

            <View style={styles.menuLinksList}>
              {navItems.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => scrollToSection(item.key)}
                  style={[styles.menuItemRow, { borderBottomColor: colors.borderVariant }]}
                  accessibilityRole="button"
                >
                  <Text style={[styles.menuItemText, { color: colors.foreground, fontSize: scaleFont(17) }]}>
                    {item.label}
                  </Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
                </Pressable>
              ))}
              <Pressable
                onPress={() => {
                  setMobileMenuOpen(false);
                  openAccessibilityModal();
                }}
                style={[styles.menuItemRow, { borderBottomColor: colors.borderVariant }]}
                accessibilityRole="button"
              >
                <Text style={[styles.menuItemText, { color: colors.accent, fontSize: scaleFont(17) }]}>
                  Accessibility & Text Size
                </Text>
                <Ionicons name="accessibility-outline" size={20} color={colors.accent} />
              </Pressable>
            </View>

            <View style={styles.menuActions}>
              <KineticButton
                title="Register"
                variant="filled"
                onPress={() => {
                  setMobileMenuOpen(false);
                  setRoleModalVisible(true);
                }}
                style={{ width: "100%" }}
              />
              <KineticButton
                title="Log In"
                variant="outlined"
                onPress={() => {
                  setMobileMenuOpen(false);
                  navigation.navigate("Login");
                }}
                style={{ width: "100%" }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Legal Info Modal */}
      <Modal
        visible={Boolean(legalModal)}
        transparent
        animationType="fade"
        onRequestClose={() => setLegalModal(null)}
      >
        <Pressable
          style={[styles.legalBackdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setLegalModal(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.legalCard,
              { backgroundColor: colors.surface, borderColor: colors.borderVariant },
              kineticShadows.lg,
            ]}
          >
            <Text style={[styles.legalTitle, { color: colors.foreground, fontSize: scaleFont(22) }]}>
              {legalModal ? LEGAL_CONTENT[legalModal].title : ""}
            </Text>
            <Text style={[styles.legalBody, { color: colors.mutedForeground, fontSize: scaleFont(16) }]}>
              {legalModal ? LEGAL_CONTENT[legalModal].body : ""}
            </Text>
            <KineticButton
              title="Close"
              variant="filled"
              onPress={() => setLegalModal(null)}
              style={{ marginTop: 20, width: "100%" }}
            />
          </Pressable>
        </Pressable>
      </Modal>

      <RoleSelectModal
        visible={isRoleModalVisible}
        onClose={() => setRoleModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  /* Navbar */
  navbar: {
    width: "100%",
    zIndex: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  navInner: {
    maxWidth: 1180,
    width: "100%",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  navLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: kineticRadii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontFamily: displayFontFamily,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  navLinks: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  navLinkBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: kineticRadii.md,
  },
  navLink: {
    fontFamily: appFontFamily,
    fontWeight: "600",
  },
  navRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  menuBtn: {
    width: 44,
    height: 44,
    borderRadius: kineticRadii.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Hero */
  heroSection: {
    paddingHorizontal: 24,
    paddingTop: 72,
    paddingBottom: 72,
    overflow: "hidden",
    position: "relative",
  },
  heroSectionMobile: {
    paddingTop: 48,
    paddingBottom: 48,
  },
  ambientTeal: {
    position: "absolute",
    top: -120,
    right: -100,
    width: 360,
    height: 360,
    borderRadius: 180,
    opacity: 0.45,
  },
  ambientAmber: {
    position: "absolute",
    bottom: -140,
    left: -120,
    width: 340,
    height: 340,
    borderRadius: 170,
    opacity: 0.35,
  },
  heroInner: {
    maxWidth: 820,
    width: "100%",
    alignSelf: "center",
    alignItems: "center",
    zIndex: 2,
  },
  heroPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: kineticRadii.full,
    borderWidth: 1,
    marginBottom: 24,
  },
  heroPillText: {
    fontFamily: appFontFamily,
    fontWeight: "600",
    textAlign: "center",
  },
  heroTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.8,
    marginBottom: 18,
  },
  heroSubtitle: {
    fontFamily: appFontFamily,
    textAlign: "center",
    maxWidth: 660,
    marginBottom: 32,
  },
  heroButtons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    marginBottom: 28,
    width: "100%",
  },
  heroButtonsMobile: {
    flexDirection: "column",
    alignItems: "stretch",
  },
  heroBtn: {
    minWidth: 180,
  },
  fullWidthBtn: {
    width: "100%",
  },
  trustRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 20,
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  trustText: {
    fontFamily: appFontFamily,
    fontWeight: "600",
  },

  /* Sections */
  section: {
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  sectionHeaderCenter: {
    maxWidth: 720,
    alignSelf: "center",
    alignItems: "center",
    marginBottom: 40,
  },
  sectionLabel: {
    fontFamily: appFontFamily,
    fontWeight: "700",
    letterSpacing: 0.6,
    textAlign: "center",
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -0.4,
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontFamily: appFontFamily,
    textAlign: "center",
    lineHeight: 26,
  },

  /* Audience Cards */
  audienceGrid: {
    flexDirection: "row",
    gap: 20,
    maxWidth: 1120,
    width: "100%",
    alignSelf: "center",
  },
  columnGrid: {
    flexDirection: "column",
  },
  audienceCard: {
    width: "100%",
  },
  audienceInner: {
    padding: 28,
    flex: 1,
    justifyContent: "space-between",
  },
  cardIconCircle: {
    width: 56,
    height: 56,
    borderRadius: kineticRadii.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  audienceTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 4,
  },
  audienceSubtitle: {
    fontFamily: appFontFamily,
    fontWeight: "700",
    marginBottom: 12,
  },
  audienceDesc: {
    fontFamily: appFontFamily,
    lineHeight: 25,
    marginBottom: 20,
    flex: 1,
  },
  cardActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: "auto",
  },
  cardActionText: {
    fontFamily: appFontFamily,
    fontWeight: "700",
  },

  /* 2x2 Features Grid */
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 20,
    maxWidth: 1000,
    width: "100%",
    alignSelf: "center",
  },
  featureCell: {
    flexGrow: 0,
    flexShrink: 0,
  },
  featureCard: {
    height: "100%",
    padding: 26,
  },
  featureIconWrap: {
    width: 52,
    height: 52,
    borderRadius: kineticRadii.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  featureTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 8,
  },
  featureDesc: {
    fontFamily: appFontFamily,
    lineHeight: 24,
  },

  /* How It Works */
  stepsRow: {
    flexDirection: "row",
    gap: 20,
    maxWidth: 1060,
    width: "100%",
    alignSelf: "center",
  },
  stepCard: {
    padding: 24,
  },
  stepNumberBadge: {
    width: 40,
    height: 40,
    borderRadius: kineticRadii.full,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  stepNumberText: {
    fontFamily: displayFontFamily,
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  stepTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 6,
  },
  stepDesc: {
    fontFamily: appFontFamily,
    lineHeight: 23,
  },

  /* Why Choose Us */
  whyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 40,
    maxWidth: 1060,
    width: "100%",
    alignSelf: "center",
  },
  whyLeft: {
    width: "100%",
  },
  whyTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 14,
    letterSpacing: -0.4,
  },
  whyDesc: {
    fontFamily: appFontFamily,
    lineHeight: 27,
  },
  whyRight: {
    width: "100%",
    gap: 12,
  },
  checkCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  checkCircle: {
    width: 34,
    height: 34,
    borderRadius: kineticRadii.full,
    alignItems: "center",
    justifyContent: "center",
  },
  checkText: {
    fontFamily: appFontFamily,
    fontWeight: "600",
    flex: 1,
    lineHeight: 23,
  },

  /* Mission */
  missionWrap: {
    maxWidth: 740,
    alignSelf: "center",
    alignItems: "center",
  },
  missionText: {
    fontFamily: appFontFamily,
    textAlign: "center",
    lineHeight: 29,
  },

  /* Final CTA Banner */
  ctaOuter: {
    paddingHorizontal: 24,
    paddingBottom: 64,
  },
  ctaBanner: {
    maxWidth: 1060,
    width: "100%",
    alignSelf: "center",
    borderRadius: kineticRadii.xl,
    paddingVertical: 52,
    paddingHorizontal: 28,
    alignItems: "center",
  },
  ctaTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 12,
  },
  ctaSubtitle: {
    fontFamily: appFontFamily,
    color: "rgba(255,255,255,0.92)",
    textAlign: "center",
    maxWidth: 600,
    lineHeight: 26,
    marginBottom: 28,
  },

  /* Footer */
  footer: {
    borderTopWidth: 1,
    paddingTop: 48,
    paddingHorizontal: 24,
  },
  footerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    maxWidth: 1080,
    width: "100%",
    alignSelf: "center",
    paddingBottom: 36,
    gap: 24,
  },
  footerBrand: {
    maxWidth: 340,
  },
  footerBrandDesc: {
    fontFamily: appFontFamily,
    marginTop: 12,
    lineHeight: 23,
  },
  footerCol: {
    gap: 12,
    minWidth: 160,
  },
  footerColTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 2,
  },
  footerLink: {
    fontFamily: appFontFamily,
    fontWeight: "500",
  },
  footerBottom: {
    borderTopWidth: 1,
    paddingVertical: 20,
    alignItems: "center",
  },
  footerCopyright: {
    fontFamily: appFontFamily,
  },

  /* Mobile Drawer */
  menuBackdrop: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "flex-end",
  },
  menuSheet: {
    width: "84%",
    maxWidth: 340,
    height: "100%",
    borderLeftWidth: 1,
    padding: 20,
    justifyContent: "space-between",
  },
  menuHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  closeMenuBtn: {
    padding: 6,
  },
  menuLinksList: {
    flex: 1,
  },
  menuItemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  menuItemText: {
    fontFamily: appFontFamily,
    fontWeight: "600",
  },
  menuActions: {
    gap: 12,
    paddingTop: 20,
  },

  /* Legal Modal */
  legalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  legalCard: {
    width: "100%",
    maxWidth: 460,
    borderRadius: kineticRadii.xl,
    borderWidth: 1,
    padding: 24,
  },
  legalTitle: {
    fontFamily: displayFontFamily,
    fontWeight: "700",
    marginBottom: 12,
  },
  legalBody: {
    fontFamily: appFontFamily,
    lineHeight: 25,
  },
});
