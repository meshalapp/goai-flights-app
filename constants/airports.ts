export interface Airport {
  code: string;
  name: string;
  nameAr?: string;
  city: string;
  cityAr?: string;
  country: string;
  countryAr?: string;
  latitude?: number;
  longitude?: number;
}

export const airports: Airport[] = [
  { code: 'JFK', name: 'John F. Kennedy International', nameAr: 'جون كينيدي الدولي', city: 'New York', cityAr: 'نيويورك', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 40.6413, longitude: -73.7781 },
  { code: 'LAX', name: 'Los Angeles International', nameAr: 'لوس أنجلوس الدولي', city: 'Los Angeles', cityAr: 'لوس أنجلوس', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 33.9416, longitude: -118.4085 },
  { code: 'ORD', name: "O'Hare International", nameAr: 'أوهير الدولي', city: 'Chicago', cityAr: 'شيكاغو', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 41.9742, longitude: -87.9073 },
  { code: 'MIA', name: 'Miami International', nameAr: 'ميامي الدولي', city: 'Miami', cityAr: 'ميامي', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 25.7959, longitude: -80.2870 },
  { code: 'SFO', name: 'San Francisco International', nameAr: 'سان فرانسيسكو الدولي', city: 'San Francisco', cityAr: 'سان فرانسيسكو', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 37.6213, longitude: -122.3790 },
  { code: 'LHR', name: 'Heathrow', nameAr: 'هيثرو', city: 'London', cityAr: 'لندن', country: 'UK', countryAr: 'المملكة المتحدة', latitude: 51.4700, longitude: -0.4543 },
  { code: 'CDG', name: 'Charles de Gaulle', nameAr: 'شارل ديغول', city: 'Paris', cityAr: 'باريس', country: 'France', countryAr: 'فرنسا', latitude: 49.0097, longitude: 2.5479 },
  { code: 'DXB', name: 'Dubai International', nameAr: 'دبي الدولي', city: 'Dubai', cityAr: 'دبي', country: 'UAE', countryAr: 'الإمارات', latitude: 25.2532, longitude: 55.3657 },
  { code: 'NRT', name: 'Narita International', nameAr: 'ناريتا الدولي', city: 'Tokyo', cityAr: 'طوكيو', country: 'Japan', countryAr: 'اليابان', latitude: 35.7653, longitude: 140.3854 },
  { code: 'SYD', name: 'Kingsford Smith', nameAr: 'كينغسفورد سميث', city: 'Sydney', cityAr: 'سيدني', country: 'Australia', countryAr: 'أستراليا', latitude: -33.9399, longitude: 151.1753 },
  { code: 'SIN', name: 'Changi', nameAr: 'شانغي', city: 'Singapore', cityAr: 'سنغافورة', country: 'Singapore', countryAr: 'سنغافورة', latitude: 1.3644, longitude: 103.9915 },
  { code: 'HKG', name: 'Hong Kong International', nameAr: 'هونج كونج الدولي', city: 'Hong Kong', cityAr: 'هونج كونج', country: 'Hong Kong', countryAr: 'هونج كونج', latitude: 22.3080, longitude: 113.9185 },
  { code: 'ICN', name: 'Incheon International', nameAr: 'إنتشيون الدولي', city: 'Seoul', cityAr: 'سيول', country: 'South Korea', countryAr: 'كوريا الجنوبية', latitude: 37.4602, longitude: 126.4407 },
  { code: 'AMS', name: 'Schiphol', nameAr: 'شيبول', city: 'Amsterdam', cityAr: 'أمستردام', country: 'Netherlands', countryAr: 'هولندا', latitude: 52.3105, longitude: 4.7683 },
  { code: 'FRA', name: 'Frankfurt', nameAr: 'فرانكفورت', city: 'Frankfurt', cityAr: 'فرانكفورت', country: 'Germany', countryAr: 'ألمانيا', latitude: 50.0379, longitude: 8.5622 },
  { code: 'IST', name: 'Istanbul', nameAr: 'إسطنبول', city: 'Istanbul', cityAr: 'إسطنبول', country: 'Turkey', countryAr: 'تركيا', latitude: 41.2753, longitude: 28.7519 },
  { code: 'MAD', name: 'Adolfo Suárez Madrid-Barajas', nameAr: 'أدولفو سواريز مدريد-باراخاس', city: 'Madrid', cityAr: 'مدريد', country: 'Spain', countryAr: 'إسبانيا', latitude: 40.4983, longitude: -3.5676 },
  { code: 'BCN', name: 'Barcelona-El Prat', nameAr: 'برشلونة-إل برات', city: 'Barcelona', cityAr: 'برشلونة', country: 'Spain', countryAr: 'إسبانيا', latitude: 41.2974, longitude: 2.0833 },
  { code: 'FCO', name: 'Leonardo da Vinci-Fiumicino', nameAr: 'ليوناردو دا فينشي-فيوميتشينو', city: 'Rome', cityAr: 'روما', country: 'Italy', countryAr: 'إيطاليا', latitude: 41.8003, longitude: 12.2389 },
  { code: 'YYZ', name: 'Toronto Pearson', nameAr: 'تورنتو بيرسون', city: 'Toronto', cityAr: 'تورونتو', country: 'Canada', countryAr: 'كندا', latitude: 43.6777, longitude: -79.6248 },
  { code: 'CAI', name: 'Cairo International', nameAr: 'القاهرة الدولي', city: 'Cairo', cityAr: 'القاهرة', country: 'Egypt', countryAr: 'مصر', latitude: 30.1219, longitude: 31.4056 },
  { code: 'RUH', name: 'King Khalid International', nameAr: 'الملك خالد الدولي', city: 'Riyadh', cityAr: 'الرياض', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 24.9574, longitude: 46.6983 },
  { code: 'JED', name: 'King Abdulaziz International', nameAr: 'الملك عبدالعزيز الدولي', city: 'Jeddah', cityAr: 'جدة', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 21.6796, longitude: 39.1565 },
  { code: 'DMM', name: 'King Fahd International', nameAr: 'الملك فهد الدولي', city: 'Dammam', cityAr: 'الدمام', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 26.4712, longitude: 49.7979 },
  { code: 'DOH', name: 'Hamad International', nameAr: 'حمد الدولي', city: 'Doha', cityAr: 'الدوحة', country: 'Qatar', countryAr: 'قطر', latitude: 25.2731, longitude: 51.6080 },
  { code: 'AUH', name: 'Abu Dhabi International', nameAr: 'أبوظبي الدولي', city: 'Abu Dhabi', cityAr: 'أبوظبي', country: 'UAE', countryAr: 'الإمارات', latitude: 24.4330, longitude: 54.6511 },
  { code: 'KWI', name: 'Kuwait International', nameAr: 'الكويت الدولي', city: 'Kuwait City', cityAr: 'مدينة الكويت', country: 'Kuwait', countryAr: 'الكويت', latitude: 29.2266, longitude: 47.9689 },
  { code: 'BAH', name: 'Bahrain International', nameAr: 'البحرين الدولي', city: 'Manama', cityAr: 'المنامة', country: 'Bahrain', countryAr: 'البحرين', latitude: 26.2708, longitude: 50.6336 },
  { code: 'MCT', name: 'Muscat International', nameAr: 'مسقط الدولي', city: 'Muscat', cityAr: 'مسقط', country: 'Oman', countryAr: 'عمان', latitude: 23.5933, longitude: 58.2844 },
  { code: 'BEY', name: 'Rafic Hariri International', nameAr: 'رفيق الحريري الدولي', city: 'Beirut', cityAr: 'بيروت', country: 'Lebanon', countryAr: 'لبنان', latitude: 33.8209, longitude: 35.4884 },
  { code: 'AMM', name: 'Queen Alia International', nameAr: 'الملكة علياء الدولي', city: 'Amman', cityAr: 'عمان', country: 'Jordan', countryAr: 'الأردن', latitude: 31.7226, longitude: 35.9932 },
  { code: 'TUN', name: 'Tunis-Carthage International', nameAr: 'تونس قرطاج الدولي', city: 'Tunis', cityAr: 'تونس', country: 'Tunisia', countryAr: 'تونس', latitude: 36.8510, longitude: 10.2272 },
  { code: 'ALG', name: 'Houari Boumediene', nameAr: 'هواري بومدين', city: 'Algiers', cityAr: 'الجزائر', country: 'Algeria', countryAr: 'الجزائر', latitude: 36.6910, longitude: 3.2154 },
  { code: 'CMN', name: 'Mohammed V International', nameAr: 'محمد الخامس الدولي', city: 'Casablanca', cityAr: 'الدار البيضاء', country: 'Morocco', countryAr: 'المغرب', latitude: 33.3675, longitude: -7.5898 },
  { code: 'DEL', name: 'Indira Gandhi International', nameAr: 'إنديرا غاندي الدولي', city: 'New Delhi', cityAr: 'نيودلهي', country: 'India', countryAr: 'الهند', latitude: 28.5562, longitude: 77.1000 },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj', nameAr: 'شاتراباتي شيفاجي', city: 'Mumbai', cityAr: 'مومباي', country: 'India', countryAr: 'الهند', latitude: 19.0896, longitude: 72.8656 },
  { code: 'BLR', name: 'Kempegowda International', nameAr: 'كيمبيجودا الدولي', city: 'Bangalore', cityAr: 'بنغالور', country: 'India', countryAr: 'الهند', latitude: 13.1979, longitude: 77.7063 },
  { code: 'PEK', name: 'Beijing Capital International', nameAr: 'بكين العاصمة الدولي', city: 'Beijing', cityAr: 'بكين', country: 'China', countryAr: 'الصين', latitude: 40.0799, longitude: 116.6031 },
  { code: 'PVG', name: 'Shanghai Pudong International', nameAr: 'شنغهاي بودونغ الدولي', city: 'Shanghai', cityAr: 'شنغهاي', country: 'China', countryAr: 'الصين', latitude: 31.1443, longitude: 121.8083 },
  { code: 'CAN', name: 'Guangzhou Baiyun International', nameAr: 'قوانغتشو بايون الدولي', city: 'Guangzhou', cityAr: 'قوانغتشو', country: 'China', countryAr: 'الصين', latitude: 23.3924, longitude: 113.2988 },
  { code: 'HGH', name: 'Hangzhou Xiaoshan International', nameAr: 'هانغتشو شياوشان الدولي', city: 'Hangzhou', cityAr: 'هانغتشو', country: 'China', countryAr: 'الصين', latitude: 30.2295, longitude: 120.4345 },
  { code: 'BKK', name: 'Suvarnabhumi', nameAr: 'سوفارنابومي', city: 'Bangkok', cityAr: 'بانكوك', country: 'Thailand', countryAr: 'تايلاند', latitude: 13.6900, longitude: 100.7501 },
  { code: 'KUL', name: 'Kuala Lumpur International', nameAr: 'كوالالمبور الدولي', city: 'Kuala Lumpur', cityAr: 'كوالالمبور', country: 'Malaysia', countryAr: 'ماليزيا', latitude: 2.7456, longitude: 101.7099 },
  { code: 'JNB', name: 'O.R. Tambo International', nameAr: 'أو.آر. تامبو الدولي', city: 'Johannesburg', cityAr: 'جوهانسبرج', country: 'South Africa', countryAr: 'جنوب أفريقيا', latitude: -26.1392, longitude: 28.2460 },
  { code: 'ATL', name: 'Hartsfield-Jackson Atlanta', nameAr: 'هارتسفيلد-جاكسون أتلانتا', city: 'Atlanta', cityAr: 'أتلانتا', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 33.6407, longitude: -84.4277 },
  { code: 'DFW', name: 'Dallas/Fort Worth International', nameAr: 'دالاس/فورت وورث الدولي', city: 'Dallas', cityAr: 'دالاس', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 32.8998, longitude: -97.0403 },
  { code: 'DEN', name: 'Denver International', nameAr: 'دنفر الدولي', city: 'Denver', cityAr: 'دنفر', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 39.8561, longitude: -104.6737 },
  { code: 'SEA', name: 'Seattle-Tacoma International', nameAr: 'سياتل-تاكوما الدولي', city: 'Seattle', cityAr: 'سياتل', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 47.4502, longitude: -122.3088 },
  { code: 'LAS', name: 'Harry Reid International', nameAr: 'هاري ريد الدولي', city: 'Las Vegas', cityAr: 'لاس فيغاس', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 36.0840, longitude: -115.1537 },
  { code: 'BOS', name: 'Logan International', nameAr: 'لوغان الدولي', city: 'Boston', cityAr: 'بوسطن', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 42.3656, longitude: -71.0096 },
  { code: 'MCO', name: 'Orlando International', nameAr: 'أورلاندو الدولي', city: 'Orlando', cityAr: 'أورلاندو', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 28.4294, longitude: -81.3089 },
  { code: 'PHX', name: 'Sky Harbor International', nameAr: 'سكاي هاربر الدولي', city: 'Phoenix', cityAr: 'فينيكس', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 33.4352, longitude: -112.0101 },
  { code: 'IAH', name: 'George Bush Intercontinental', nameAr: 'جورج بوش الدولي', city: 'Houston', cityAr: 'هيوستن', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 29.9902, longitude: -95.3368 },
  { code: 'CLT', name: 'Charlotte Douglas International', nameAr: 'شارلوت دوغلاس الدولي', city: 'Charlotte', cityAr: 'شارلوت', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 35.2144, longitude: -80.9473 },
  { code: 'MSP', name: 'Minneapolis-St Paul International', nameAr: 'مينيابوليس-سانت بول الدولي', city: 'Minneapolis', cityAr: 'مينيابوليس', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 44.8848, longitude: -93.2223 },
  { code: 'DTW', name: 'Detroit Metropolitan Wayne County', nameAr: 'ديترويت متروبوليتان', city: 'Detroit', cityAr: 'ديترويت', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 42.2162, longitude: -83.3554 },
  { code: 'PHL', name: 'Philadelphia International', nameAr: 'فيلادلفيا الدولي', city: 'Philadelphia', cityAr: 'فيلادلفيا', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 39.8744, longitude: -75.2424 },
  { code: 'EWR', name: 'Newark Liberty International', nameAr: 'نيوارك ليبرتي الدولي', city: 'New York', cityAr: 'نيويورك', country: 'USA', countryAr: 'الولايات المتحدة', latitude: 40.6895, longitude: -74.1745 },
  { code: 'MUC', name: 'Munich', nameAr: 'ميونخ', city: 'Munich', cityAr: 'ميونخ', country: 'Germany', countryAr: 'ألمانيا', latitude: 48.3538, longitude: 11.7861 },
  { code: 'ZRH', name: 'Zurich', nameAr: 'زيورخ', city: 'Zurich', cityAr: 'زيورخ', country: 'Switzerland', countryAr: 'سويسرا', latitude: 47.4647, longitude: 8.5492 },
  { code: 'VIE', name: 'Vienna International', nameAr: 'فيينا الدولي', city: 'Vienna', cityAr: 'فيينا', country: 'Austria', countryAr: 'النمسا', latitude: 48.1103, longitude: 16.5697 },
  { code: 'CPH', name: 'Copenhagen', nameAr: 'كوبنهاغن', city: 'Copenhagen', cityAr: 'كوبنهاغن', country: 'Denmark', countryAr: 'الدنمارك', latitude: 55.6180, longitude: 12.6508 },
  { code: 'ARN', name: 'Stockholm Arlanda', nameAr: 'ستوكهولم أرلاندا', city: 'Stockholm', cityAr: 'ستوكهولم', country: 'Sweden', countryAr: 'السويد', latitude: 59.6519, longitude: 17.9186 },
  { code: 'OSL', name: 'Oslo Gardermoen', nameAr: 'أوسلو غاردرموين', city: 'Oslo', cityAr: 'أوسلو', country: 'Norway', countryAr: 'النرويج', latitude: 60.1939, longitude: 11.1004 },
  { code: 'HEL', name: 'Helsinki-Vantaa', nameAr: 'هلسنكي-فانتا', city: 'Helsinki', cityAr: 'هلسنكي', country: 'Finland', countryAr: 'فنلندا', latitude: 60.3172, longitude: 24.9633 },
  { code: 'DUB', name: 'Dublin', nameAr: 'دبلن', city: 'Dublin', cityAr: 'دبلن', country: 'Ireland', countryAr: 'أيرلندا', latitude: 53.4213, longitude: -6.2701 },
  { code: 'BRU', name: 'Brussels', nameAr: 'بروكسل', city: 'Brussels', cityAr: 'بروكسل', country: 'Belgium', countryAr: 'بلجيكا', latitude: 50.9010, longitude: 4.4856 },
  { code: 'WAW', name: 'Warsaw Chopin', nameAr: 'وارسو شوبان', city: 'Warsaw', cityAr: 'وارسو', country: 'Poland', countryAr: 'بولندا', latitude: 52.1657, longitude: 20.9671 },
  { code: 'PRG', name: 'Václav Havel Prague', nameAr: 'فاتسلاف هافيل براغ', city: 'Prague', cityAr: 'براغ', country: 'Czech Republic', countryAr: 'التشيك', latitude: 50.1008, longitude: 14.2632 },
  { code: 'BUD', name: 'Budapest Ferenc Liszt', nameAr: 'بودابست فرينك ليزت', city: 'Budapest', cityAr: 'بودابست', country: 'Hungary', countryAr: 'المجر', latitude: 47.4297, longitude: 19.2611 },
  { code: 'ATH', name: 'Athens International', nameAr: 'أثينا الدولي', city: 'Athens', cityAr: 'أثينا', country: 'Greece', countryAr: 'اليونان', latitude: 37.9364, longitude: 23.9445 },
  { code: 'LIS', name: 'Lisbon Portela', nameAr: 'لشبونة بورتيلا', city: 'Lisbon', cityAr: 'لشبونة', country: 'Portugal', countryAr: 'البرتغال', latitude: 38.7813, longitude: -9.1357 },
  { code: 'MXP', name: 'Milan Malpensa', nameAr: 'ميلانو مالبينسا', city: 'Milan', cityAr: 'ميلانو', country: 'Italy', countryAr: 'إيطاليا', latitude: 45.6301, longitude: 8.7231 },
  { code: 'VCE', name: 'Venice Marco Polo', nameAr: 'البندقية ماركو بولو', city: 'Venice', cityAr: 'البندقية', country: 'Italy', countryAr: 'إيطاليا', latitude: 45.5053, longitude: 12.3519 },
  { code: 'NAP', name: 'Naples International', nameAr: 'نابولي الدولي', city: 'Naples', cityAr: 'نابولي', country: 'Italy', countryAr: 'إيطاليا', latitude: 40.8860, longitude: 14.2908 },
  { code: 'GVA', name: 'Geneva', nameAr: 'جنيف', city: 'Geneva', cityAr: 'جنيف', country: 'Switzerland', countryAr: 'سويسرا', latitude: 46.2381, longitude: 6.1090 },
  { code: 'BSL', name: 'EuroAirport Basel-Mulhouse-Freiburg', nameAr: 'يوروإيربورت بازل', city: 'Basel', cityAr: 'بازل', country: 'Switzerland', countryAr: 'سويسرا', latitude: 47.5895, longitude: 7.5298 },
  { code: 'MAN', name: 'Manchester', nameAr: 'مانشستر', city: 'Manchester', cityAr: 'مانشستر', country: 'UK', countryAr: 'المملكة المتحدة', latitude: 53.3537, longitude: -2.2750 },
  { code: 'EDI', name: 'Edinburgh', nameAr: 'إدنبرة', city: 'Edinburgh', cityAr: 'إدنبرة', country: 'UK', countryAr: 'المملكة المتحدة', latitude: 55.9500, longitude: -3.3725 },
  { code: 'BHX', name: 'Birmingham', nameAr: 'برمنغهام', city: 'Birmingham', cityAr: 'برمنغهام', country: 'UK', countryAr: 'المملكة المتحدة', latitude: 52.4539, longitude: -1.7480 },
  { code: 'GLA', name: 'Glasgow', nameAr: 'غلاسكو', city: 'Glasgow', cityAr: 'غلاسكو', country: 'UK', countryAr: 'المملكة المتحدة', latitude: 55.8719, longitude: -4.4331 },
  { code: 'NCE', name: 'Nice Côte d\'Azur', nameAr: 'نيس كوت دازور', city: 'Nice', cityAr: 'نيس', country: 'France', countryAr: 'فرنسا', latitude: 43.6584, longitude: 7.2159 },
  { code: 'LYS', name: 'Lyon-Saint Exupéry', nameAr: 'ليون-سانت إكزوبيري', city: 'Lyon', cityAr: 'ليون', country: 'France', countryAr: 'فرنسا', latitude: 45.7256, longitude: 5.0811 },
  { code: 'MRS', name: 'Marseille Provence', nameAr: 'مرسيليا بروفانس', city: 'Marseille', cityAr: 'مرسيليا', country: 'France', countryAr: 'فرنسا', latitude: 43.4393, longitude: 5.2214 },
  { code: 'TLV', name: 'Ben Gurion', nameAr: 'بن غوريون', city: 'Tel Aviv', cityAr: 'تل أبيب', country: 'Israel', countryAr: 'إسرائيل', latitude: 32.0114, longitude: 34.8867 },
  { code: 'MEX', name: 'Mexico City International', nameAr: 'مدينة المكسيك الدولي', city: 'Mexico City', cityAr: 'مدينة المكسيك', country: 'Mexico', countryAr: 'المكسيك', latitude: 19.4363, longitude: -99.0721 },
  { code: 'GRU', name: 'São Paulo-Guarulhos International', nameAr: 'ساو باولو-غوارولوس الدولي', city: 'São Paulo', cityAr: 'ساو باولو', country: 'Brazil', countryAr: 'البرازيل', latitude: -23.4356, longitude: -46.4731 },
  { code: 'GIG', name: 'Rio de Janeiro-Galeão International', nameAr: 'ريو دي جانيرو-غاليو الدولي', city: 'Rio de Janeiro', cityAr: 'ريو دي جانيرو', country: 'Brazil', countryAr: 'البرازيل', latitude: -22.8090, longitude: -43.2505 },
  { code: 'EZE', name: 'Ministro Pistarini International', nameAr: 'مينيسترو بيستاريني الدولي', city: 'Buenos Aires', cityAr: 'بوينس آيرس', country: 'Argentina', countryAr: 'الأرجنتين', latitude: -34.8222, longitude: -58.5358 },
  { code: 'BOG', name: 'El Dorado International', nameAr: 'إل دورادو الدولي', city: 'Bogotá', cityAr: 'بوغوتا', country: 'Colombia', countryAr: 'كولومبيا', latitude: 4.7016, longitude: -74.1469 },
  { code: 'LIM', name: 'Jorge Chávez International', nameAr: 'خورخي تشافيز الدولي', city: 'Lima', cityAr: 'ليما', country: 'Peru', countryAr: 'بيرو', latitude: -12.0219, longitude: -77.1143 },
  { code: 'SCL', name: 'Arturo Merino Benítez International', nameAr: 'أرتورو مرينو بنيتيز الدولي', city: 'Santiago', cityAr: 'سانتياغو', country: 'Chile', countryAr: 'تشيلي', latitude: -33.3930, longitude: -70.7858 },
  { code: 'KHI', name: 'Jinnah International', nameAr: 'جناح الدولي', city: 'Karachi', cityAr: 'كراتشي', country: 'Pakistan', countryAr: 'باكستان', latitude: 24.9056, longitude: 67.1608 },
  { code: 'LHE', name: 'Allama Iqbal International', nameAr: 'علامة إقبال الدولي', city: 'Lahore', cityAr: 'لاهور', country: 'Pakistan', countryAr: 'باكستان', latitude: 31.5216, longitude: 74.4036 },
  { code: 'ISB', name: 'Islamabad International', nameAr: 'إسلام آباد الدولي', city: 'Islamabad', cityAr: 'إسلام آباد', country: 'Pakistan', countryAr: 'باكستان', latitude: 33.5490, longitude: 72.8256 },
  { code: 'CCU', name: 'Netaji Subhas Chandra Bose International', nameAr: 'نتاجي سوبهاس شاندرا بوس الدولي', city: 'Kolkata', cityAr: 'كولكاتا', country: 'India', countryAr: 'الهند', latitude: 22.6547, longitude: 88.4467 },
  { code: 'HYD', name: 'Rajiv Gandhi International', nameAr: 'راجيف غاندي الدولي', city: 'Hyderabad', cityAr: 'حيدراباد', country: 'India', countryAr: 'الهند', latitude: 17.2403, longitude: 78.4294 },
  { code: 'MAA', name: 'Chennai International', nameAr: 'تشيناي الدولي', city: 'Chennai', cityAr: 'تشيناي', country: 'India', countryAr: 'الهند', latitude: 12.9941, longitude: 80.1709 },
  { code: 'CGK', name: 'Soekarno-Hatta International', nameAr: 'سوكارنو-هاتا الدولي', city: 'Jakarta', cityAr: 'جاكرتا', country: 'Indonesia', countryAr: 'إندونيسيا', latitude: -6.1275, longitude: 106.6537 },
  { code: 'SUB', name: 'Juanda International', nameAr: 'جواندا الدولي', city: 'Surabaya', cityAr: 'سورابايا', country: 'Indonesia', countryAr: 'إندونيسيا', latitude: -7.3798, longitude: 112.7869 },
  { code: 'DPS', name: 'Ngurah Rai International', nameAr: 'نغوراه راي الدولي', city: 'Denpasar', cityAr: 'دينباسار', country: 'Indonesia', countryAr: 'إندونيسيا', latitude: -8.7482, longitude: 115.1670 },
  { code: 'MNL', name: 'Ninoy Aquino International', nameAr: 'نينوي أكينو الدولي', city: 'Manila', cityAr: 'مانيلا', country: 'Philippines', countryAr: 'الفلبين', latitude: 14.5086, longitude: 121.0194 },
  { code: 'HAN', name: 'Noi Bai International', nameAr: 'نوي باي الدولي', city: 'Hanoi', cityAr: 'هانوي', country: 'Vietnam', countryAr: 'فيتنام', latitude: 21.2212, longitude: 105.8070 },
  { code: 'SGN', name: 'Tan Son Nhat International', nameAr: 'تان سون نهات الدولي', city: 'Ho Chi Minh City', cityAr: 'مدينة هوشي منه', country: 'Vietnam', countryAr: 'فيتنام', latitude: 10.8188, longitude: 106.6519 },
  { code: 'PNH', name: 'Phnom Penh International', nameAr: 'بنوم بنه الدولي', city: 'Phnom Penh', cityAr: 'بنوم بنه', country: 'Cambodia', countryAr: 'كمبوديا', latitude: 11.5466, longitude: 104.8442 },
  { code: 'RGN', name: 'Yangon International', nameAr: 'يانغون الدولي', city: 'Yangon', cityAr: 'يانغون', country: 'Myanmar', countryAr: 'ميانمار', latitude: 16.9073, longitude: 96.1332 },
  { code: 'DMK', name: 'Don Mueang International', nameAr: 'دون موانغ الدولي', city: 'Bangkok', cityAr: 'بانكوك', country: 'Thailand', countryAr: 'تايلاند', latitude: 13.9126, longitude: 100.6067 },
  { code: 'CNX', name: 'Chiang Mai International', nameAr: 'شيانغ ماي الدولي', city: 'Chiang Mai', cityAr: 'شيانغ ماي', country: 'Thailand', countryAr: 'تايلاند', latitude: 18.7668, longitude: 98.9628 },
  { code: 'HKT', name: 'Phuket International', nameAr: 'بوكيت الدولي', city: 'Phuket', cityAr: 'بوكيت', country: 'Thailand', countryAr: 'تايلاند', latitude: 8.1132, longitude: 98.3169 },
  { code: 'PEN', name: 'Penang International', nameAr: 'بينانج الدولي', city: 'Penang', cityAr: 'بينانج', country: 'Malaysia', countryAr: 'ماليزيا', latitude: 5.2971, longitude: 100.2769 },
  { code: 'MEL', name: 'Melbourne', nameAr: 'ملبورن', city: 'Melbourne', cityAr: 'ملبورن', country: 'Australia', countryAr: 'أستراليا', latitude: -37.6690, longitude: 144.8410 },
  { code: 'BNE', name: 'Brisbane', nameAr: 'بريسبان', city: 'Brisbane', cityAr: 'بريسبان', country: 'Australia', countryAr: 'أستراليا', latitude: -27.3842, longitude: 153.1175 },
  { code: 'PER', name: 'Perth', nameAr: 'بيرث', city: 'Perth', cityAr: 'بيرث', country: 'Australia', countryAr: 'أستراليا', latitude: -31.9403, longitude: 115.9672 },
  { code: 'AKL', name: 'Auckland', nameAr: 'أوكلاند', city: 'Auckland', cityAr: 'أوكلاند', country: 'New Zealand', countryAr: 'نيوزيلندا', latitude: -37.0082, longitude: 174.7850 },
  { code: 'WLG', name: 'Wellington International', nameAr: 'ويلينغتون الدولي', city: 'Wellington', cityAr: 'ويلينغتون', country: 'New Zealand', countryAr: 'نيوزيلندا', latitude: -41.3272, longitude: 174.8050 },
  { code: 'CHC', name: 'Christchurch International', nameAr: 'كرايستشيرش الدولي', city: 'Christchurch', cityAr: 'كرايستشيرش', country: 'New Zealand', countryAr: 'نيوزيلندا', latitude: -43.4894, longitude: 172.5320 },
  { code: 'ADD', name: 'Addis Ababa Bole International', nameAr: 'أديس أبابا بولي الدولي', city: 'Addis Ababa', cityAr: 'أديس أبابا', country: 'Ethiopia', countryAr: 'إثيوبيا', latitude: 8.9779, longitude: 38.7993 },
  { code: 'NBO', name: 'Jomo Kenyatta International', nameAr: 'جومو كينياتا الدولي', city: 'Nairobi', cityAr: 'نيروبي', country: 'Kenya', countryAr: 'كينيا', latitude: -1.3192, longitude: 36.9278 },
  { code: 'CPT', name: 'Cape Town International', nameAr: 'كيب تاون الدولي', city: 'Cape Town', cityAr: 'كيب تاون', country: 'South Africa', countryAr: 'جنوب أفريقيا', latitude: -33.9715, longitude: 18.6021 },
  { code: 'DUR', name: 'King Shaka International', nameAr: 'كينج شاكا الدولي', city: 'Durban', cityAr: 'ديربان', country: 'South Africa', countryAr: 'جنوب أفريقيا', latitude: -29.6144, longitude: 31.1197 },
  { code: 'LOS', name: 'Murtala Muhammed International', nameAr: 'مرتالا محمد الدولي', city: 'Lagos', cityAr: 'لاغوس', country: 'Nigeria', countryAr: 'نيجيريا', latitude: 6.5774, longitude: 3.3212 },
  { code: 'ACC', name: 'Kotoka International', nameAr: 'كوتوكا الدولي', city: 'Accra', cityAr: 'أكرا', country: 'Ghana', countryAr: 'غانا', latitude: 5.6052, longitude: -0.1668 },
  { code: 'CAS', name: 'Mohammed V International', nameAr: 'محمد الخامس الدولي', city: 'Casablanca', cityAr: 'الدار البيضاء', country: 'Morocco', countryAr: 'المغرب', latitude: 33.3675, longitude: -7.5898 },
  { code: 'MED', name: 'Prince Mohammad Bin Abdulaziz', nameAr: 'الأمير محمد بن عبد العزيز', city: 'Medina', cityAr: 'المدينة المنورة', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 24.5534, longitude: 39.7050 },
  { code: 'TIF', name: 'Taif International', nameAr: 'الطائف الدولي', city: 'Taif', cityAr: 'الطائف', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 21.4834, longitude: 40.5434 },
  { code: 'AHB', name: 'Abha Regional', nameAr: 'أبها الإقليمي', city: 'Abha', cityAr: 'أبها', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 18.2404, longitude: 42.6566 },
  { code: 'GIZ', name: 'Jazan Regional', nameAr: 'جازان الإقليمي', city: 'Jazan', cityAr: 'جازان', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 16.9011, longitude: 42.5858 },
  { code: 'TUU', name: 'Tabuk Regional', nameAr: 'تبوك الإقليمي', city: 'Tabuk', cityAr: 'تبوك', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 28.3654, longitude: 36.6189 },
  { code: 'RAE', name: 'Arar Domestic', nameAr: 'عرعر المحلي', city: 'Arar', cityAr: 'عرعر', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 30.9066, longitude: 41.1382 },
  { code: 'HAS', name: 'Hail Regional', nameAr: 'حائل الإقليمي', city: 'Hail', cityAr: 'حائل', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 27.4379, longitude: 41.6863 },
  { code: 'EAM', name: 'Najran Domestic', nameAr: 'نجران المحلي', city: 'Najran', cityAr: 'نجران', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 17.6114, longitude: 44.4192 },
  { code: 'URY', name: 'Gurayat Domestic', nameAr: 'القريات المحلي', city: 'Gurayat', cityAr: 'القريات', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 31.4117, longitude: 37.2795 },
  { code: 'YNB', name: 'Yanbu', nameAr: 'ينبع', city: 'Yanbu', cityAr: 'ينبع', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 24.1442, longitude: 38.0634 },
  { code: 'ELQ', name: 'Gassim Regional', nameAr: 'القصيم الإقليمي', city: 'Buraidah', cityAr: 'بريدة', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 26.3028, longitude: 43.7744 },
  { code: 'HOF', name: 'Al Ahsa', nameAr: 'الأحساء', city: 'Al Ahsa', cityAr: 'الأحساء', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 25.2853, longitude: 49.4852 },
  { code: 'SHW', name: 'Sharurah Domestic', nameAr: 'شرورة المحلي', city: 'Sharurah', cityAr: 'شرورة', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 17.4669, longitude: 47.1214 },
  { code: 'ABT', name: 'Al-Baha Domestic', nameAr: 'الباحة المحلي', city: 'Al-Baha', cityAr: 'الباحة', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 20.2961, longitude: 41.6343 },
  { code: 'DWD', name: 'Dawadmi Domestic', nameAr: 'الدوادمي المحلي', city: 'Dawadmi', cityAr: 'الدوادمي', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 24.4499, longitude: 44.1213 },
  { code: 'AJF', name: 'Al-Jouf Domestic', nameAr: 'الجوف المحلي', city: 'Sakakah', cityAr: 'سكاكا', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 29.7851, longitude: 40.0999 },
  { code: 'BHH', name: 'Bisha Domestic', nameAr: 'بيشة المحلي', city: 'Bisha', cityAr: 'بيشة', country: 'Saudi Arabia', countryAr: 'السعودية', latitude: 19.9844, longitude: 42.6209 },
  { code: 'ADE', name: 'Aden International', nameAr: 'عدن الدولي', city: 'Aden', cityAr: 'عدن', country: 'Yemen', countryAr: 'اليمن', latitude: 12.8295, longitude: 45.0288 },
  { code: 'SAH', name: 'Sana\'a International', nameAr: 'صنعاء الدولي', city: 'Sana\'a', cityAr: 'صنعاء', country: 'Yemen', countryAr: 'اليمن', latitude: 15.4763, longitude: 44.2197 },
  { code: 'SLL', name: 'Salalah', nameAr: 'صلالة', city: 'Salalah', cityAr: 'صلالة', country: 'Oman', countryAr: 'عمان', latitude: 17.0387, longitude: 54.0913 },
  { code: 'SHJ', name: 'Sharjah International', nameAr: 'الشارقة الدولي', city: 'Sharjah', cityAr: 'الشارقة', country: 'UAE', countryAr: 'الإمارات', latitude: 25.3286, longitude: 55.5172 },
  { code: 'RKT', name: 'Ras Al Khaimah International', nameAr: 'رأس الخيمة الدولي', city: 'Ras Al Khaimah', cityAr: 'رأس الخيمة', country: 'UAE', countryAr: 'الإمارات', latitude: 25.6135, longitude: 55.9388 },
  { code: 'AAN', name: 'Al Ain International', nameAr: 'العين الدولي', city: 'Al Ain', cityAr: 'العين', country: 'UAE', countryAr: 'الإمارات', latitude: 24.2617, longitude: 55.6092 },
  { code: 'SKT', name: 'Sialkot International', nameAr: 'سيالكوت الدولي', city: 'Sialkot', cityAr: 'سيالكوت', country: 'Pakistan', countryAr: 'باكستان', latitude: 32.5356, longitude: 74.3639 },
  { code: 'MUX', name: 'Multan International', nameAr: 'ملتان الدولي', city: 'Multan', cityAr: 'ملتان', country: 'Pakistan', countryAr: 'باكستان', latitude: 30.2032, longitude: 71.4191 },
  { code: 'PEW', name: 'Peshawar International', nameAr: 'بيشاور الدولي', city: 'Peshawar', cityAr: 'بيشاور', country: 'Pakistan', countryAr: 'باكستان', latitude: 33.9939, longitude: 71.5146 },
  { code: 'UET', name: 'Quetta International', nameAr: 'كويتا الدولي', city: 'Quetta', cityAr: 'كويتا', country: 'Pakistan', countryAr: 'باكستان', latitude: 30.2514, longitude: 66.9378 },
  { code: 'AMD', name: 'Sardar Vallabhbhai Patel International', nameAr: 'ساردار فالابهاي باتل الدولي', city: 'Ahmedabad', cityAr: 'أحمد آباد', country: 'India', countryAr: 'الهند', latitude: 23.0772, longitude: 72.6347 },
  { code: 'GOI', name: 'Dabolim', nameAr: 'دابوليم', city: 'Goa', cityAr: 'غوا', country: 'India', countryAr: 'الهند', latitude: 15.3808, longitude: 73.8314 },
  { code: 'COK', name: 'Cochin International', nameAr: 'كوتشي الدولي', city: 'Kochi', cityAr: 'كوتشي', country: 'India', countryAr: 'الهند', latitude: 10.1520, longitude: 76.4019 },
  { code: 'TRV', name: 'Trivandrum International', nameAr: 'تريفاندروم الدولي', city: 'Thiruvananthapuram', cityAr: 'تيروفانانثابورام', country: 'India', countryAr: 'الهند', latitude: 8.4821, longitude: 76.9200 },
  { code: 'IXC', name: 'Chandigarh International', nameAr: 'شانديغار الدولي', city: 'Chandigarh', cityAr: 'شانديغار', country: 'India', countryAr: 'الهند', latitude: 30.6735, longitude: 76.7884 },
  { code: 'JAI', name: 'Jaipur International', nameAr: 'جايبور الدولي', city: 'Jaipur', cityAr: 'جايبور', country: 'India', countryAr: 'الهند', latitude: 26.8242, longitude: 75.8122 },
  { code: 'IXZ', name: 'Veer Savarkar International', nameAr: 'فير سافاركار الدولي', city: 'Port Blair', cityAr: 'بورت بلير', country: 'India', countryAr: 'الهند', latitude: 11.6412, longitude: 92.7296 },
  { code: 'CMB', name: 'Bandaranaike International', nameAr: 'بنداراناياكا الدولي', city: 'Colombo', cityAr: 'كولومبو', country: 'Sri Lanka', countryAr: 'سريلانكا', latitude: 7.1808, longitude: 79.8841 },
  { code: 'DAC', name: 'Hazrat Shahjalal International', nameAr: 'حضرة شاه جلال الدولي', city: 'Dhaka', cityAr: 'دكا', country: 'Bangladesh', countryAr: 'بنغلاديش', latitude: 23.8433, longitude: 90.3978 },
  { code: 'KTM', name: 'Tribhuvan International', nameAr: 'تريبهوفان الدولي', city: 'Kathmandu', cityAr: 'كاتماندو', country: 'Nepal', countryAr: 'نيبال', latitude: 27.6966, longitude: 85.3591 },
  { code: 'MLE', name: 'Velana International', nameAr: 'فيلانا الدولي', city: 'Malé', cityAr: 'ماليه', country: 'Maldives', countryAr: 'المالديف', latitude: 4.1918, longitude: 73.5290 },
  { code: 'CXR', name: 'Cam Ranh International', nameAr: 'كام رانه الدولي', city: 'Nha Trang', cityAr: 'نها ترانج', country: 'Vietnam', countryAr: 'فيتنام', latitude: 12.0079, longitude: 109.2194 },
];

export function searchAirports(query: string): Airport[] {
  console.log('🔍 searchAirports called with query:', query, 'Total airports:', airports.length);
  
  if (!query || query.trim().length === 0) {
    const defaultResults = airports.slice(0, 20);
    console.log('📋 Returning default airports:', defaultResults.length);
    return defaultResults;
  }

  const normalizedQuery = query.toLowerCase().trim();
  
  const results = airports
    .filter((airport) => {
      const codeMatch = airport.code.toLowerCase().includes(normalizedQuery);
      const cityMatch = airport.city.toLowerCase().includes(normalizedQuery);
      const cityArMatch = airport.cityAr?.toLowerCase().includes(normalizedQuery) || false;
      const countryMatch = airport.country.toLowerCase().includes(normalizedQuery);
      const countryArMatch = airport.countryAr?.toLowerCase().includes(normalizedQuery) || false;
      const nameMatch = airport.name.toLowerCase().includes(normalizedQuery);
      const nameArMatch = airport.nameAr?.toLowerCase().includes(normalizedQuery) || false;
      
      return codeMatch || cityMatch || cityArMatch || countryMatch || countryArMatch || nameMatch || nameArMatch;
    })
    .sort((a, b) => {
      const aCodeMatch = a.code.toLowerCase().startsWith(normalizedQuery);
      const bCodeMatch = b.code.toLowerCase().startsWith(normalizedQuery);
      const aCityMatch = a.city.toLowerCase().startsWith(normalizedQuery);
      const bCityMatch = b.city.toLowerCase().startsWith(normalizedQuery);
      const aCityArMatch = a.cityAr?.toLowerCase().startsWith(normalizedQuery) || false;
      const bCityArMatch = b.cityAr?.toLowerCase().startsWith(normalizedQuery) || false;
      
      if (aCodeMatch && !bCodeMatch) return -1;
      if (!aCodeMatch && bCodeMatch) return 1;
      if ((aCityMatch || aCityArMatch) && !(bCityMatch || bCityArMatch)) return -1;
      if (!(aCityMatch || aCityArMatch) && (bCityMatch || bCityArMatch)) return 1;
      
      return a.city.localeCompare(b.city);
    })
    .slice(0, 8);
  
  console.log('✅ Search results for "' + query + '":', results.length);
  return results;
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function findNearestAirport(
  latitude: number,
  longitude: number
): Airport | null {
  const airportsWithCoordinates = airports.filter(
    (airport) => airport.latitude !== undefined && airport.longitude !== undefined
  );

  if (airportsWithCoordinates.length === 0) {
    return null;
  }

  let nearestAirport = airportsWithCoordinates[0];
  let minDistance = calculateDistance(
    latitude,
    longitude,
    nearestAirport.latitude!,
    nearestAirport.longitude!
  );

  for (const airport of airportsWithCoordinates) {
    const distance = calculateDistance(
      latitude,
      longitude,
      airport.latitude!,
      airport.longitude!
    );
    if (distance < minDistance) {
      minDistance = distance;
      nearestAirport = airport;
    }
  }

  return nearestAirport;
}
