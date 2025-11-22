# 🛠️ GOAI Mobile - Implementation Guide

## 📚 Components Documentation

### 1. AirportPicker Component

#### Usage
```typescript
import AirportPicker from '@/components/AirportPicker';
import { Airport } from '@/constants/airports';

const [airport, setAirport] = useState<Airport | null>(null);

<AirportPicker
  value={airport}
  onSelect={(selected) => setAirport(selected)}
  label="Departure"
  placeholder="Select airport"
  accessibilityLabel="Select departure airport"
/>
```

#### Features
- ✅ Smart search (city, code, country, name)
- ✅ 50+ international airports
- ✅ Animated modal with spring physics
- ✅ Haptic feedback on interactions
- ✅ Empty states
- ✅ Clear button in search
- ✅ Keyboard handling

#### Props
```typescript
interface AirportPickerProps {
  value: Airport | null;          // Selected airport
  onSelect: (airport: Airport) => void;  // Callback
  placeholder: string;            // Placeholder text
  label: string;                  // Label text
  accessibilityLabel?: string;    // For screen readers
}
```

#### Airport Data Structure
```typescript
interface Airport {
  code: string;    // IATA code (e.g., "DXB")
  name: string;    // Full name
  city: string;    // City name
  country: string; // Country name
}
```

---

### 2. DatePicker Component

#### Usage
```typescript
import DatePicker from '@/components/DatePicker';

const [date, setDate] = useState<Date | null>(null);

<DatePicker
  value={date}
  onSelect={(selected) => setDate(selected)}
  label="Departure Date"
  placeholder="Select date"
  minimumDate={new Date()}
  accessibilityLabel="Select departure date"
/>
```

#### Features
- ✅ Full calendar grid (7x6)
- ✅ Month navigation (prev/next)
- ✅ Today indicator
- ✅ Minimum date validation
- ✅ Disabled dates styling
- ✅ Selected state
- ✅ Localized date formatting

#### Props
```typescript
interface DatePickerProps {
  value: Date | null;
  onSelect: (date: Date) => void;
  label: string;
  placeholder: string;
  minimumDate?: Date;             // Default: new Date()
  accessibilityLabel?: string;
}
```

#### Date Formatting
```typescript
// Display format
const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  // Output: "Wed, 30 Oct 2025"
};
```

---

### 3. PassengerPicker Component

#### Usage
```typescript
import PassengerPicker from '@/components/PassengerPicker';

interface PassengerCount {
  adults: number;
  children: number;
  infants: number;
}

const [passengers, setPassengers] = useState<PassengerCount>({
  adults: 1,
  children: 0,
  infants: 0,
});

<PassengerPicker
  value={passengers}
  onSelect={(selected) => setPassengers(selected)}
  label="Passengers"
  accessibilityLabel="Select passengers"
/>
```

#### Features
- ✅ Three categories: Adults, Children, Infants
- ✅ Business logic validation
- ✅ Counter buttons (+/-)
- ✅ Smart disable logic
- ✅ Total count display

#### Props
```typescript
interface PassengerPickerProps {
  value: PassengerCount;
  onSelect: (passengers: PassengerCount) => void;
  label: string;
  accessibilityLabel?: string;
}
```

#### Business Rules
```typescript
1. At least 1 adult required
2. Infants count ≤ Adults count
3. Max per category: 9
4. Min per category: 0 (except adults: 1)
```

---

## 🎨 Design System

### Colors
```typescript
import { useTheme } from '@/providers/ThemeProvider';

const { colors, activeTheme } = useTheme();

// Available colors:
colors.primary          // #007AFF / #0A84FF
colors.secondary        // #5856D6 / #5E5CE6
colors.success          // #34C759 / #32D74B
colors.warning          // #FF9500 / #FF9F0A
colors.danger           // #FF3B30 / #FF453A
colors.background       // #FFFFFF / #000000
colors.card             // #FFFFFF / #1C1C1E
colors.text             // #000000 / #FFFFFF
colors.secondaryText    // #3C3C43 / #EBEBF5
colors.separator        // rgba(60, 60, 67, 0.16)
colors.placeholder      // rgba(60, 60, 67, 0.30)
```

### Typography
```typescript
import { typography } from '@/constants/theme';

typography.largeTitle   // 34pt, Bold
typography.title1       // 28pt, Bold
typography.title2       // 22pt, Bold
typography.title3       // 20pt, Semibold
typography.headline     // 17pt, Semibold
typography.body         // 17pt, Regular
typography.callout      // 16pt, Regular
typography.subheadline  // 15pt, Regular
typography.footnote     // 13pt, Regular
typography.caption1     // 12pt, Regular
typography.caption2     // 11pt, Regular
```

### Spacing
```typescript
import { spacing } from '@/constants/theme';

spacing.xs    // 4px
spacing.sm    // 8px
spacing.md    // 12px
spacing.lg    // 16px
spacing.xl    // 20px
spacing.xxl   // 24px
spacing.xxxl  // 32px
```

### Radius
```typescript
import { radius } from '@/constants/theme';

radius.sm     // 8px
radius.md     // 12px
radius.lg     // 16px
radius.xl     // 20px
radius.xxl    // 24px
radius.full   // 9999px (circle)
```

### Shadows
```typescript
import { shadows } from '@/constants/theme';

shadows.sm    // Light shadow
shadows.md    // Medium shadow
shadows.lg    // Large shadow
shadows.xl    // Extra large shadow
```

---

## 🎭 Animations

### Spring Animation
```typescript
Animated.spring(animValue, {
  toValue: 1,
  useNativeDriver: true,
  tension: 65,      // Stiffness
  friction: 11,     // Damping
}).start();
```

### Modal Transition
```typescript
const slideAnim = useMemo(() => new Animated.Value(0), []);

const modalTranslateY = slideAnim.interpolate({
  inputRange: [0, 1],
  outputRange: [600, 0],  // From bottom
});

const backdropOpacity = slideAnim.interpolate({
  inputRange: [0, 1],
  outputRange: [0, 1],    // Fade in
});
```

---

## 🔊 Haptics

### Usage
```typescript
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Light impact (for secondary actions)
if (Platform.OS !== 'web') {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

// Medium impact (for primary actions)
if (Platform.OS !== 'web') {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

// Success notification (for completions)
if (Platform.OS !== 'web') {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}
```

### When to Use
- **Light**: Button presses, selections, navigation
- **Medium**: Search, form submissions, important actions
- **Success**: Item selected, form completed, action confirmed
- **Warning**: Invalid input, error states
- **Error**: Critical errors, failed actions

---

## ♿ Accessibility

### Required Props
```typescript
<TouchableOpacity
  accessibilityRole="button"
  accessibilityLabel="Clear description of action"
  accessibilityState={{ disabled: false, selected: false }}
  accessibilityHint="Additional context (optional)"
>
```

### Screen Reader Support
```typescript
// Good example
<Text accessibilityLabel="Price: 500 dollars">$500</Text>

// Bad example
<Text>$500</Text>  // Screen reader will say "dollar sign five hundred"
```

### Touch Targets
```typescript
// Minimum size: 44pt × 44pt
const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    minWidth: 44,
    // OR
    padding: spacing.md,  // Increases touch area
  }
});
```

---

## 📱 Platform-Specific Code

### Checking Platform
```typescript
import { Platform } from 'react-native';

if (Platform.OS === 'ios') {
  // iOS-specific code
}

if (Platform.OS === 'android') {
  // Android-specific code
}

if (Platform.OS === 'web') {
  // Web-specific code
}

// Platform select
const padding = Platform.select({
  ios: 10,
  android: 12,
  web: 8,
  default: 10,
});
```

### Web-Safe Haptics
```typescript
// Always check platform before using haptics
const triggerHaptic = () => {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
};
```

---

## 🔍 Search Implementation

### Airport Search Algorithm
```typescript
export function searchAirports(query: string): Airport[] {
  if (!query || query.trim().length === 0) {
    return [];
  }

  const normalizedQuery = query.toLowerCase().trim();
  
  return airports
    .filter((airport) => {
      const codeMatch = airport.code.toLowerCase().includes(normalizedQuery);
      const cityMatch = airport.city.toLowerCase().includes(normalizedQuery);
      const countryMatch = airport.country.toLowerCase().includes(normalizedQuery);
      const nameMatch = airport.name.toLowerCase().includes(normalizedQuery);
      
      return codeMatch || cityMatch || countryMatch || nameMatch;
    })
    .sort((a, b) => {
      // Priority: Code match > City match > alphabetical
      const aCodeMatch = a.code.toLowerCase().startsWith(normalizedQuery);
      const bCodeMatch = b.code.toLowerCase().startsWith(normalizedQuery);
      const aCityMatch = a.city.toLowerCase().startsWith(normalizedQuery);
      const bCityMatch = b.city.toLowerCase().startsWith(normalizedQuery);
      
      if (aCodeMatch && !bCodeMatch) return -1;
      if (!aCodeMatch && bCodeMatch) return 1;
      if (aCityMatch && !bCityMatch) return -1;
      if (!aCityMatch && bCityMatch) return 1;
      
      return a.city.localeCompare(b.city);
    })
    .slice(0, 8);  // Limit to 8 results
}
```

---

## 🧪 Testing Examples

### Component Testing
```typescript
import { render, fireEvent } from '@testing-library/react-native';
import AirportPicker from '@/components/AirportPicker';

describe('AirportPicker', () => {
  it('opens modal on press', () => {
    const onSelect = jest.fn();
    const { getByRole } = render(
      <AirportPicker
        value={null}
        onSelect={onSelect}
        label="From"
        placeholder="Select airport"
      />
    );
    
    const button = getByRole('button');
    fireEvent.press(button);
    
    // Assert modal is visible
  });
});
```

### Integration Testing
```typescript
describe('Flight Search', () => {
  it('allows full search flow', () => {
    // 1. Select departure airport
    // 2. Select destination airport
    // 3. Select date
    // 4. Select passengers
    // 5. Press search
    // 6. Verify search triggered
  });
});
```

---

## 🚀 Performance Tips

### 1. Memoization
```typescript
// Memoize callbacks passed to children
const handleSelect = useCallback((airport: Airport) => {
  setAirport(airport);
}, []);

// Memoize expensive computations
const filteredResults = useMemo(() => {
  return searchAirports(query);
}, [query]);
```

### 2. List Optimization
```typescript
<FlatList
  data={items}
  renderItem={renderItem}
  keyExtractor={(item) => item.id}
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  windowSize={5}
  initialNumToRender={10}
/>
```

### 3. Animation Performance
```typescript
// Always use native driver when possible
Animated.timing(value, {
  toValue: 1,
  duration: 300,
  useNativeDriver: true,  // ✅ 60 FPS
}).start();
```

---

## 📦 Adding New Airports

```typescript
// In constants/airports.ts
export const airports: Airport[] = [
  // ... existing airports
  {
    code: 'NEW',
    name: 'New Airport International',
    city: 'City Name',
    country: 'Country Name',
  },
];
```

---

## 🎯 Common Patterns

### Modal Pattern
```typescript
const [isVisible, setIsVisible] = useState(false);
const slideAnim = useMemo(() => new Animated.Value(0), []);

const open = useCallback(() => {
  setIsVisible(true);
  Animated.spring(slideAnim, {
    toValue: 1,
    useNativeDriver: true,
  }).start();
}, []);

const close = useCallback(() => {
  Animated.spring(slideAnim, {
    toValue: 0,
    useNativeDriver: true,
  }).start(() => setIsVisible(false));
}, []);
```

### Safe Area Pattern
```typescript
const insets = useSafeAreaInsets();

<View style={{ paddingBottom: insets.bottom || spacing.lg }}>
  {/* Content */}
</View>
```

### Theme Pattern
```typescript
const { colors } = useTheme();

<View style={{ backgroundColor: colors.background }}>
  <Text style={{ color: colors.text }}>Hello</Text>
</View>
```

---

## 🐛 Troubleshooting

### Modal Not Animating
```typescript
// ✅ Correct: Animate before showing
setIsVisible(true);
Animated.spring(anim, { toValue: 1 }).start();

// ❌ Wrong: Show after animation
Animated.spring(anim, { toValue: 1 }).start(() => setIsVisible(true));
```

### Haptics Not Working
```typescript
// Check platform
if (Platform.OS !== 'web') {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}
```

### TypeScript Errors
```typescript
// Use proper types
const [value, setValue] = useState<Airport | null>(null);

// Not
const [value, setValue] = useState(null);  // Type 'any'
```

---

## 📚 Resources

### Documentation
- [Expo Docs](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/)
- [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/)

### Tools
- [Expo Go](https://expo.dev/client) - Test on device
- [React Native Debugger](https://github.com/jhen0409/react-native-debugger)
- [Flipper](https://fbflipper.com/) - Debugging

---

**Last Updated**: 2025-10-30  
**Version**: 1.0.0  
**Maintainer**: GOAI Team

