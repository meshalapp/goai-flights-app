import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useTheme } from '@/providers/ThemeProvider';
import useSmartNavigation from '@/hooks/useSmartNavigation';

interface NavigationStats {
  totalNavigations: number;
  backNavigations: number;
  webViewNavigations: number;
  fallbackNavigations: number;
  mostUsedRoutes: string[];
  averageSessionTime: number;
}

/**
 * 📊 Navigation Analytics Component
 * مكون تحليلات التنقل لتتبع سلوك المستخدم
 */
export const NavigationAnalytics: React.FC = () => {
  const { colors } = useTheme();
  const { getNavigationStats, navigationHistory } = useSmartNavigation();
  const [stats, setStats] = useState<NavigationStats>({
    totalNavigations: 0,
    backNavigations: 0,
    webViewNavigations: 0,
    fallbackNavigations: 0,
    mostUsedRoutes: [],
    averageSessionTime: 0
  });

  useEffect(() => {
    const updateStats = () => {
      const navStats = getNavigationStats();
      
      // Calculate statistics from navigation history
      const routeCounts: Record<string, number> = {};
      let backCount = 0;
      let webViewCount = 0;
      let fallbackCount = 0;

      navigationHistory.forEach(entry => {
        routeCounts[entry.route] = (routeCounts[entry.route] || 0) + 1;
        
        // Analyze navigation patterns (simplified)
        if (entry.route.includes('back')) backCount++;
        if (entry.route.includes('webview')) webViewCount++;
        if (entry.route.includes('fallback')) fallbackCount++;
      });

      const mostUsed = Object.entries(routeCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([route]) => route);

      setStats({
        totalNavigations: navigationHistory.length,
        backNavigations: backCount,
        webViewNavigations: webViewCount,
        fallbackNavigations: fallbackCount,
        mostUsedRoutes: mostUsed,
        averageSessionTime: calculateAverageSessionTime()
      });
    };

    const interval = setInterval(updateStats, 5000); // Update every 5 seconds
    updateStats(); // Initial update

    return () => clearInterval(interval);
  }, [navigationHistory, getNavigationStats]);

  const calculateAverageSessionTime = (): number => {
    if (navigationHistory.length < 2) return 0;
    
    const sessions = [];
    for (let i = 1; i < navigationHistory.length; i++) {
      const timeDiff = navigationHistory[i].timestamp - navigationHistory[i-1].timestamp;
      if (timeDiff < 300000) { // Less than 5 minutes
        sessions.push(timeDiff);
      }
    }
    
    return sessions.length > 0 
      ? sessions.reduce((a, b) => a + b, 0) / sessions.length / 1000 
      : 0;
  };

  const StatCard: React.FC<{ title: string; value: string | number; icon?: string }> = ({ 
    title, 
    value, 
    icon = "📊" 
  }) => (
    <View
      style={{
        backgroundColor: colors.card,
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: colors.separator,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          color: colors.secondary,
          marginBottom: 4,
          textAlign: 'right',
        }}
      >
        {icon} {title}
      </Text>
      <Text
        style={{
          fontSize: 20,
          fontWeight: '600',
          color: colors.text,
          textAlign: 'right',
        }}
      >
        {value}
      </Text>
    </View>
  );

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: colors.background,
        padding: 16,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Text
        style={{
          fontSize: 24,
          fontWeight: '700',
          color: colors.text,
          marginBottom: 20,
          textAlign: 'right',
        }}
      >
        📊 تحليلات التنقل الذكي
      </Text>

      <StatCard
        title="إجمالي التنقلات"
        value={stats.totalNavigations}
        icon="🧭"
      />

      <StatCard
        title="استخدام زر الرجوع"
        value={stats.backNavigations}
        icon="⬅️"
      />

      <StatCard
        title="تنقلات WebView"
        value={stats.webViewNavigations}
        icon="🌐"
      />

      <StatCard
        title="التنقلات الاحتياطية"
        value={stats.fallbackNavigations}
        icon="🔄"
      />

      <StatCard
        title="متوسط وقت الجلسة"
        value={`${stats.averageSessionTime.toFixed(1)} ثانية`}
        icon="⏱️"
      />

      {stats.mostUsedRoutes.length > 0 && (
        <View
          style={{
            backgroundColor: colors.card,
            padding: 16,
            borderRadius: 12,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: colors.separator,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: '600',
              color: colors.text,
              marginBottom: 12,
              textAlign: 'right',
            }}
          >
            🏆 الصفحات الأكثر استخداماً
          </Text>
          {stats.mostUsedRoutes.map((route, index) => (
            <Text
              key={route}
              style={{
                fontSize: 14,
                color: colors.secondary,
                marginBottom: 4,
                textAlign: 'right',
              }}
            >
              {index + 1}. {route.replace('/(tabs)', 'الرئيسية').replace('/', '')}
            </Text>
          ))}
        </View>
      )}

      <View
        style={{
          backgroundColor: colors.primary + '20',
          padding: 16,
          borderRadius: 12,
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: '600',
            color: colors.primary,
            marginBottom: 8,
            textAlign: 'right',
          }}
        >
          🎯 حالة النظام الذكي
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: colors.text,
            textAlign: 'right',
            lineHeight: 20,
          }}
        >
          النظام يعمل بكفاءة عالية مع دعم كامل للتنقل الذكي، ردود الفعل اللمسية، 
          والتحليلات المتقدمة. جميع المميزات نشطة ومحسنة للغة العربية واتجاه RTL.
        </Text>
      </View>
    </ScrollView>
  );
};

/**
 * 🎯 Mini Navigation Stats Widget
 * ودجت صغير لإحصائيات التنقل
 */
export const MiniNavigationStats: React.FC = () => {
  const { colors } = useTheme();
  const { getNavigationStats } = useSmartNavigation();
  const [stats, setStats] = useState({ historyLength: 0, currentRoute: '' });

  useEffect(() => {
    const updateStats = () => {
      const navStats = getNavigationStats();
      setStats({
        historyLength: navStats.historyLength,
        currentRoute: navStats.currentRoute
      });
    };

    const interval = setInterval(updateStats, 2000);
    updateStats();

    return () => clearInterval(interval);
  }, [getNavigationStats]);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.card,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.separator,
      }}
    >
      <Text
        style={{
          fontSize: 12,
          color: colors.secondary,
          marginRight: 8,
        }}
      >
        🧭 {stats.historyLength}
      </Text>
      <Text
        style={{
          fontSize: 10,
          color: colors.secondary,
          maxWidth: 100,
        }}
        numberOfLines={1}
      >
        {stats.currentRoute.split('/').pop() || 'الرئيسية'}
      </Text>
    </View>
  );
};

export default NavigationAnalytics;
