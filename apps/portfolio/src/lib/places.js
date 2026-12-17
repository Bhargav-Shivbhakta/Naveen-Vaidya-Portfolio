// Places the map can find by name, with no outside service: every country and many cities.
// Positions are rounded to a tenth of a degree, which is far finer than the map can show.
// Used by the DiMoLab Lab page map and by the editor, which says whether a typed place was found.
// To add a city: [name, country, latitude, longitude, ...other names]. Add the longest names first
// only if two names overlap (the finder already prefers the longest match).

// [country, latitude, longitude, ...other names]. The position is the capital or a central city.
const COUNTRIES = [
  ['Afghanistan', 34.5, 69.2], ['Albania', 41.3, 19.8], ['Algeria', 36.8, 3.1], ['Andorra', 42.5, 1.5], ['Angola', -8.8, 13.2],
  ['Argentina', -34.6, -58.4], ['Armenia', 40.2, 44.5], ['Australia', -35.3, 149.1], ['Austria', 48.2, 16.4], ['Azerbaijan', 40.4, 49.9],
  ['Bahamas', 25.0, -77.3], ['Bahrain', 26.2, 50.6], ['Bangladesh', 23.8, 90.4], ['Barbados', 13.1, -59.6], ['Belarus', 53.9, 27.6],
  ['Belgium', 50.8, 4.4], ['Belize', 17.3, -88.8], ['Benin', 6.5, 2.6], ['Bhutan', 27.5, 89.6], ['Bolivia', -16.5, -68.1],
  ['Bosnia and Herzegovina', 43.9, 18.4, 'Bosnia'], ['Botswana', -24.7, 25.9], ['Brazil', -15.8, -47.9], ['Brunei', 4.9, 114.9], ['Bulgaria', 42.7, 23.3],
  ['Burkina Faso', 12.4, -1.5], ['Burundi', -3.4, 29.4], ['Cambodia', 11.6, 104.9], ['Cameroon', 3.9, 11.5], ['Canada', 45.4, -75.7],
  ['Cape Verde', 14.9, -23.5], ['Central African Republic', 4.4, 18.6], ['Chad', 12.1, 15.0], ['Chile', -33.4, -70.6], ['China', 39.9, 116.4, "People's Republic of China", 'PRC'],
  ['Colombia', 4.7, -74.1], ['Comoros', -11.7, 43.3], ['Congo', -4.3, 15.3, 'Republic of the Congo'], ['Democratic Republic of the Congo', -4.3, 15.3, 'DR Congo', 'DRC'], ['Costa Rica', 9.9, -84.1],
  ["Côte d'Ivoire", 5.3, -4.0, 'Ivory Coast', "Cote d'Ivoire"], ['Croatia', 45.8, 16.0], ['Cuba', 23.1, -82.4], ['Cyprus', 35.2, 33.4], ['Czechia', 50.1, 14.4, 'Czech Republic'],
  ['Denmark', 55.7, 12.6], ['Djibouti', 11.6, 43.1], ['Dominican Republic', 18.5, -69.9], ['Ecuador', -0.2, -78.5], ['Egypt', 30.0, 31.2],
  ['El Salvador', 13.7, -89.2], ['Equatorial Guinea', 3.8, 8.8], ['Eritrea', 15.3, 38.9], ['Estonia', 59.4, 24.8], ['Eswatini', -26.3, 31.1, 'Swaziland'],
  ['Ethiopia', 9.0, 38.7], ['Fiji', -18.1, 178.4], ['Finland', 60.2, 24.9], ['France', 48.9, 2.4], ['Gabon', 0.4, 9.5],
  ['Gambia', 13.5, -16.6], ['Georgia', 41.7, 44.8], ['Germany', 52.5, 13.4], ['Ghana', 5.6, -0.2], ['Greece', 38.0, 23.7],
  ['Guatemala', 14.6, -90.5], ['Guinea', 9.6, -13.6], ['Guinea-Bissau', 11.9, -15.6], ['Guyana', 6.8, -58.2], ['Haiti', 18.5, -72.3],
  ['Honduras', 14.1, -87.2], ['Hong Kong', 22.3, 114.2], ['Hungary', 47.5, 19.0], ['Iceland', 64.1, -21.9], ['India', 28.6, 77.2],
  ['Indonesia', -6.2, 106.8], ['Iran', 35.7, 51.4], ['Iraq', 33.3, 44.4], ['Ireland', 53.3, -6.3], ['Israel', 31.8, 35.2],
  ['Italy', 41.9, 12.5], ['Jamaica', 18.0, -76.8], ['Japan', 35.7, 139.7], ['Jordan', 31.9, 35.9], ['Kazakhstan', 51.2, 71.4],
  ['Kenya', -1.3, 36.8], ['Kiribati', 1.3, 173.0], ['Kosovo', 42.7, 21.2], ['Kuwait', 29.4, 48.0], ['Kyrgyzstan', 42.9, 74.6],
  ['Laos', 18.0, 102.6], ['Latvia', 56.9, 24.1], ['Lebanon', 33.9, 35.5], ['Lesotho', -29.3, 27.5], ['Liberia', 6.3, -10.8],
  ['Libya', 32.9, 13.2], ['Liechtenstein', 47.1, 9.5], ['Lithuania', 54.7, 25.3], ['Luxembourg', 49.6, 6.1], ['Macau', 22.2, 113.5, 'Macao'],
  ['Madagascar', -18.9, 47.5], ['Malawi', -14.0, 33.8], ['Malaysia', 3.1, 101.7], ['Maldives', 4.2, 73.5], ['Mali', 12.6, -8.0],
  ['Malta', 35.9, 14.5], ['Marshall Islands', 7.1, 171.4], ['Mauritania', 18.1, -16.0], ['Mauritius', -20.2, 57.5], ['Mexico', 19.4, -99.1],
  ['Micronesia', 6.9, 158.2], ['Moldova', 47.0, 28.9], ['Monaco', 43.7, 7.4], ['Mongolia', 47.9, 106.9], ['Montenegro', 42.4, 19.3],
  ['Morocco', 34.0, -6.8], ['Mozambique', -25.9, 32.6], ['Myanmar', 19.8, 96.1, 'Burma'], ['Namibia', -22.6, 17.1], ['Nauru', -0.5, 166.9],
  ['Nepal', 27.7, 85.3], ['Netherlands', 52.4, 4.9, 'Holland', 'The Netherlands'], ['New Zealand', -41.3, 174.8], ['Nicaragua', 12.1, -86.3], ['Niger', 13.5, 2.1],
  ['Nigeria', 9.1, 7.4], ['North Korea', 39.0, 125.8], ['North Macedonia', 42.0, 21.4, 'Macedonia'], ['Norway', 59.9, 10.8], ['Oman', 23.6, 58.4],
  ['Pakistan', 33.7, 73.1], ['Palau', 7.5, 134.6], ['Palestine', 31.9, 35.2], ['Panama', 9.0, -79.5], ['Papua New Guinea', -9.4, 147.2],
  ['Paraguay', -25.3, -57.6], ['Peru', -12.0, -77.0], ['Philippines', 14.6, 121.0], ['Poland', 52.2, 21.0], ['Portugal', 38.7, -9.1],
  ['Puerto Rico', 18.5, -66.1], ['Qatar', 25.3, 51.5], ['Romania', 44.4, 26.1], ['Russia', 55.8, 37.6, 'Russian Federation'], ['Rwanda', -1.9, 30.1],
  ['Samoa', -13.8, -171.8], ['San Marino', 43.9, 12.4], ['Saudi Arabia', 24.7, 46.7], ['Senegal', 14.7, -17.5], ['Serbia', 44.8, 20.5],
  ['Seychelles', -4.6, 55.5], ['Sierra Leone', 8.5, -13.2], ['Singapore', 1.3, 103.8], ['Slovakia', 48.1, 17.1], ['Slovenia', 46.1, 14.5],
  ['Solomon Islands', -9.4, 160.0], ['Somalia', 2.0, 45.3], ['South Africa', -25.7, 28.2], ['South Korea', 37.6, 127.0, 'Korea', 'Republic of Korea'], ['South Sudan', 4.9, 31.6],
  ['Spain', 40.4, -3.7], ['Sri Lanka', 6.9, 79.9], ['Sudan', 15.6, 32.5], ['Suriname', 5.9, -55.2], ['Sweden', 59.3, 18.1],
  ['Switzerland', 46.9, 7.4], ['Syria', 33.5, 36.3], ['Taiwan', 25.0, 121.6], ['Tajikistan', 38.6, 68.8], ['Tanzania', -6.8, 39.3],
  ['Thailand', 13.8, 100.5], ['Timor-Leste', -8.6, 125.6, 'East Timor'], ['Togo', 6.1, 1.2], ['Tonga', -21.1, -175.2], ['Trinidad and Tobago', 10.7, -61.5, 'Trinidad'],
  ['Tunisia', 36.8, 10.2], ['Turkey', 39.9, 32.9, 'Türkiye', 'Turkiye'], ['Turkmenistan', 37.9, 58.4], ['Tuvalu', -8.5, 179.2], ['Uganda', 0.3, 32.6],
  ['Ukraine', 50.5, 30.5], ['United Arab Emirates', 24.5, 54.4, 'UAE'], ['United Kingdom', 51.5, -0.1, 'UK', 'Britain', 'Great Britain', 'England', 'Scotland', 'Wales'],
  ['United States', 38.9, -77.0, 'USA', 'U.S.', 'U.S.A.', 'United States of America', 'America'], ['Uruguay', -34.9, -56.2], ['Uzbekistan', 41.3, 69.3], ['Vanuatu', -17.7, 168.3],
  ['Vatican City', 41.9, 12.5], ['Venezuela', 10.5, -66.9], ['Vietnam', 21.0, 105.9, 'Viet Nam'], ['Yemen', 15.4, 44.2], ['Zambia', -15.4, 28.3], ['Zimbabwe', -17.8, 31.0],
];

// [city, country, latitude, longitude, ...other names]
const CITIES = [
  // United States
  ['San Diego', 'United States', 32.7, -117.2, 'SDSU'], ['Los Angeles', 'United States', 34.1, -118.2, 'UCLA'], ['Riverside', 'United States', 34.0, -117.4],
  ['Irvine', 'United States', 33.7, -117.8, 'UC Irvine'], ['San Francisco', 'United States', 37.8, -122.4], ['Berkeley', 'United States', 37.9, -122.3],
  ['Stanford', 'United States', 37.4, -122.2], ['Davis', 'United States', 38.5, -121.7, 'UC Davis'], ['Santa Barbara', 'United States', 34.4, -119.7],
  ['Sacramento', 'United States', 38.6, -121.5], ['San Jose', 'United States', 37.3, -121.9], ['Seattle', 'United States', 47.6, -122.3],
  ['Pullman', 'United States', 46.7, -117.2, 'Washington State University'], ['Portland', 'United States', 45.5, -122.7], ['Phoenix', 'United States', 33.4, -112.1],
  ['Tempe', 'United States', 33.4, -111.9, 'Arizona State University'], ['Tucson', 'United States', 32.2, -110.9], ['Las Vegas', 'United States', 36.2, -115.1],
  ['Salt Lake City', 'United States', 40.8, -111.9], ['Denver', 'United States', 39.7, -105.0], ['Boulder', 'United States', 40.0, -105.3],
  ['Albuquerque', 'United States', 35.1, -106.6], ['Los Alamos', 'United States', 35.9, -106.3, 'Los Alamos National Laboratory'], ['Santa Fe', 'United States', 35.7, -105.9],
  ['Dallas', 'United States', 32.8, -96.8], ['Houston', 'United States', 29.8, -95.4], ['Austin', 'United States', 30.3, -97.7], ['San Antonio', 'United States', 29.4, -98.5],
  ['Kansas City', 'United States', 39.1, -94.6], ['St. Louis', 'United States', 38.6, -90.2, 'Saint Louis'], ['Columbia, Missouri', 'United States', 38.9, -92.3],
  ['Springfield, Missouri', 'United States', 37.2, -93.3, 'Drury University'], ['Lawrence', 'United States', 39.0, -95.2], ['Manhattan, Kansas', 'United States', 39.2, -96.6],
  ['Omaha', 'United States', 41.3, -96.0], ['Lincoln', 'United States', 40.8, -96.7], ['Minneapolis', 'United States', 45.0, -93.3], ['Chicago', 'United States', 41.9, -87.6],
  ['Urbana', 'United States', 40.1, -88.2, 'Champaign'], ['Madison', 'United States', 43.1, -89.4], ['Milwaukee', 'United States', 43.0, -87.9],
  ['Ann Arbor', 'United States', 42.3, -83.7], ['Detroit', 'United States', 42.3, -83.0], ['Columbus', 'United States', 40.0, -83.0, 'Ohio State University'],
  ['Cincinnati', 'United States', 39.1, -84.5], ['Cleveland', 'United States', 41.5, -81.7], ['Pittsburgh', 'United States', 40.4, -80.0],
  ['Indianapolis', 'United States', 39.8, -86.2], ['Bloomington', 'United States', 39.2, -86.5], ['West Lafayette', 'United States', 40.4, -86.9, 'Purdue'],
  ['Nashville', 'United States', 36.2, -86.8], ['Knoxville', 'United States', 36.0, -83.9], ['Atlanta', 'United States', 33.7, -84.4], ['Athens, Georgia', 'United States', 34.0, -83.4],
  ['Miami', 'United States', 25.8, -80.2], ['Orlando', 'United States', 28.5, -81.4], ['Tampa', 'United States', 27.9, -82.5], ['Gainesville', 'United States', 29.7, -82.3],
  ['Tallahassee', 'United States', 30.4, -84.3], ['New Orleans', 'United States', 30.0, -90.1], ['Baton Rouge', 'United States', 30.5, -91.2], ['Birmingham, Alabama', 'United States', 33.5, -86.8],
  ['Raleigh', 'United States', 35.8, -78.6], ['Durham', 'United States', 36.0, -78.9, 'Duke University'], ['Chapel Hill', 'United States', 35.9, -79.1], ['Charlotte', 'United States', 35.2, -80.8],
  ['Washington, D.C.', 'United States', 38.9, -77.0, 'Washington DC', 'Washington D.C.'], ['Bethesda', 'United States', 39.0, -77.1, 'NIH', 'National Institutes of Health'],
  ['Baltimore', 'United States', 39.3, -76.6, 'Johns Hopkins'], ['Philadelphia', 'United States', 40.0, -75.2], ['Princeton', 'United States', 40.3, -74.7],
  ['New York', 'United States', 40.7, -74.0, 'New York City', 'NYC'], ['New Haven', 'United States', 41.3, -72.9, 'Yale'], ['Providence', 'United States', 41.8, -71.4, 'Brown University'],
  ['Boston', 'United States', 42.4, -71.1, 'Harvard', 'MIT', 'Cambridge, Massachusetts'], ['Amherst', 'United States', 42.4, -72.5], ['Burlington', 'United States', 44.5, -73.2],
  ['Rochester', 'United States', 43.2, -77.6], ['Buffalo', 'United States', 42.9, -78.9], ['Ithaca', 'United States', 42.4, -76.5, 'Cornell'], ['Syracuse', 'United States', 43.0, -76.1],
  ['Honolulu', 'United States', 21.3, -157.9], ['Anchorage', 'United States', 61.2, -149.9], ['Fairbanks', 'United States', 64.8, -147.7],
  // Canada
  ['Toronto', 'Canada', 43.7, -79.4, 'York University', 'University of Toronto'], ['Ottawa', 'Canada', 45.4, -75.7], ['Montreal', 'Canada', 45.5, -73.6, 'Montréal', 'McGill'],
  ['Quebec City', 'Canada', 46.8, -71.2], ['London, Ontario', 'Canada', 43.0, -81.2, 'University of Western Ontario', 'Western University'], ['Waterloo', 'Canada', 43.5, -80.5],
  ['Hamilton', 'Canada', 43.3, -79.9, 'McMaster'], ['Guelph', 'Canada', 43.5, -80.2], ['Winnipeg', 'Canada', 49.9, -97.1], ['Saskatoon', 'Canada', 52.1, -106.7],
  ['Edmonton', 'Canada', 53.5, -113.5], ['Calgary', 'Canada', 51.0, -114.1], ['Vancouver', 'Canada', 49.3, -123.1, 'University of British Columbia'], ['Victoria', 'Canada', 48.4, -123.4],
  ['Halifax', 'Canada', 44.6, -63.6], ["St. John's", 'Canada', 47.6, -52.7],
  // Latin America
  ['Mexico City', 'Mexico', 19.4, -99.1], ['Guadalajara', 'Mexico', 20.7, -103.3], ['Monterrey', 'Mexico', 25.7, -100.3], ['Tijuana', 'Mexico', 32.5, -117.0],
  ['São Paulo', 'Brazil', -23.6, -46.6, 'Sao Paulo'], ['Rio de Janeiro', 'Brazil', -22.9, -43.2], ['Buenos Aires', 'Argentina', -34.6, -58.4], ['Santiago', 'Chile', -33.4, -70.6],
  ['Lima', 'Peru', -12.0, -77.0], ['Bogotá', 'Colombia', 4.7, -74.1, 'Bogota'], ['Medellín', 'Colombia', 6.2, -75.6, 'Medellin'], ['Quito', 'Ecuador', -0.2, -78.5],
  ['Havana', 'Cuba', 23.1, -82.4], ['San Juan', 'Puerto Rico', 18.5, -66.1],
  // Europe
  ['London', 'United Kingdom', 51.5, -0.1], ['Oxford', 'United Kingdom', 51.8, -1.3], ['Cambridge', 'United Kingdom', 52.2, 0.1], ['Edinburgh', 'United Kingdom', 55.9, -3.2],
  ['Glasgow', 'United Kingdom', 55.9, -4.3], ['Manchester', 'United Kingdom', 53.5, -2.2], ['Bath', 'United Kingdom', 51.4, -2.4], ['Warwick', 'United Kingdom', 52.4, -1.6],
  ['Dublin', 'Ireland', 53.3, -6.3], ['Paris', 'France', 48.9, 2.4], ['Lyon', 'France', 45.8, 4.8], ['Marseille', 'France', 43.3, 5.4], ['Montpellier', 'France', 43.6, 3.9],
  ['Brussels', 'Belgium', 50.8, 4.4], ['Amsterdam', 'Netherlands', 52.4, 4.9], ['Utrecht', 'Netherlands', 52.1, 5.1], ['Leiden', 'Netherlands', 52.2, 4.5],
  ['Berlin', 'Germany', 52.5, 13.4], ['Munich', 'Germany', 48.1, 11.6], ['Heidelberg', 'Germany', 49.4, 8.7], ['Hamburg', 'Germany', 53.6, 10.0], ['Bonn', 'Germany', 50.7, 7.1],
  ['Leipzig', 'Germany', 51.3, 12.4], ['Vienna', 'Austria', 48.2, 16.4], ['Zurich', 'Switzerland', 47.4, 8.5, 'Zürich', 'ETH'], ['Geneva', 'Switzerland', 46.2, 6.1, 'WHO', 'World Health Organization'],
  ['Basel', 'Switzerland', 47.6, 7.6], ['Lausanne', 'Switzerland', 46.5, 6.6, 'EPFL'], ['Rome', 'Italy', 41.9, 12.5], ['Milan', 'Italy', 45.5, 9.2], ['Turin', 'Italy', 45.1, 7.7],
  ['Trento', 'Italy', 46.1, 11.1], ['Florence', 'Italy', 43.8, 11.3], ['Madrid', 'Spain', 40.4, -3.7], ['Barcelona', 'Spain', 41.4, 2.2], ['Granada', 'Spain', 37.2, -3.6],
  ['Lisbon', 'Portugal', 38.7, -9.1], ['Porto', 'Portugal', 41.2, -8.6], ['Copenhagen', 'Denmark', 55.7, 12.6], ['Stockholm', 'Sweden', 59.3, 18.1], ['Uppsala', 'Sweden', 59.9, 17.6],
  ['Oslo', 'Norway', 59.9, 10.8], ['Bergen', 'Norway', 60.4, 5.3], ['Helsinki', 'Finland', 60.2, 24.9], ['Warsaw', 'Poland', 52.2, 21.0], ['Kraków', 'Poland', 50.1, 19.9, 'Krakow'],
  ['Prague', 'Czechia', 50.1, 14.4], ['Budapest', 'Hungary', 47.5, 19.0], ['Athens', 'Greece', 38.0, 23.7], ['Istanbul', 'Turkey', 41.0, 29.0], ['Ankara', 'Turkey', 39.9, 32.9],
  ['Moscow', 'Russia', 55.8, 37.6], ['Saint Petersburg', 'Russia', 59.9, 30.3], ['Kyiv', 'Ukraine', 50.5, 30.5, 'Kiev'],
  // Middle East and Africa
  ['Tel Aviv', 'Israel', 32.1, 34.8], ['Jerusalem', 'Israel', 31.8, 35.2], ['Dubai', 'United Arab Emirates', 25.2, 55.3], ['Abu Dhabi', 'United Arab Emirates', 24.5, 54.4],
  ['Doha', 'Qatar', 25.3, 51.5], ['Riyadh', 'Saudi Arabia', 24.7, 46.7], ['Jeddah', 'Saudi Arabia', 21.5, 39.2], ['Tehran', 'Iran', 35.7, 51.4], ['Cairo', 'Egypt', 30.0, 31.2],
  ['Nairobi', 'Kenya', -1.3, 36.8], ['Addis Ababa', 'Ethiopia', 9.0, 38.7], ['Lagos', 'Nigeria', 6.5, 3.4], ['Ibadan', 'Nigeria', 7.4, 3.9], ['Accra', 'Ghana', 5.6, -0.2],
  ['Kampala', 'Uganda', 0.3, 32.6], ['Dar es Salaam', 'Tanzania', -6.8, 39.3], ['Kigali', 'Rwanda', -1.9, 30.1], ['Johannesburg', 'South Africa', -26.2, 28.0],
  ['Cape Town', 'South Africa', -33.9, 18.4], ['Durban', 'South Africa', -29.9, 31.0], ['Stellenbosch', 'South Africa', -33.9, 18.9], ['Pretoria', 'South Africa', -25.7, 28.2],
  ['Casablanca', 'Morocco', 33.6, -7.6], ['Dakar', 'Senegal', 14.7, -17.5], ['Harare', 'Zimbabwe', -17.8, 31.0], ['Lusaka', 'Zambia', -15.4, 28.3],
  // South Asia
  ['Kathmandu', 'Nepal', 27.7, 85.3, 'Tribhuvan University', 'Kirtipur', 'Nepal Health Research Council', 'Lalitpur', 'Patan'], ['Pokhara', 'Nepal', 28.2, 84.0, 'Pokhara University'],
  ['Biratnagar', 'Nepal', 26.5, 87.3, 'Purvanchal University'], ['Bharatpur', 'Nepal', 27.7, 84.4, 'Chitwan'], ['Dharan', 'Nepal', 26.8, 87.3], ['Butwal', 'Nepal', 27.7, 83.5],
  ['Janakpur', 'Nepal', 26.7, 85.9], ['Nepalgunj', 'Nepal', 28.1, 81.6], ['Dhulikhel', 'Nepal', 27.6, 85.6, 'Kathmandu University'], ['Bhaktapur', 'Nepal', 27.7, 85.4],
  ['New Delhi', 'India', 28.6, 77.2, 'Delhi'], ['Mumbai', 'India', 19.1, 72.9, 'Bombay'], ['Pune', 'India', 18.5, 73.9], ['Bengaluru', 'India', 13.0, 77.6, 'Bangalore'],
  ['Chennai', 'India', 13.1, 80.3, 'Madras'], ['Hyderabad', 'India', 17.4, 78.5], ['Kolkata', 'India', 22.6, 88.4, 'Calcutta'], ['Ahmedabad', 'India', 23.0, 72.6],
  ['Kanpur', 'India', 26.4, 80.3], ['Varanasi', 'India', 25.3, 83.0], ['Guwahati', 'India', 26.1, 91.7], ['Kharagpur', 'India', 22.3, 87.3],
  ['Dhaka', 'Bangladesh', 23.8, 90.4], ['Karachi', 'Pakistan', 24.9, 67.0], ['Lahore', 'Pakistan', 31.5, 74.3], ['Islamabad', 'Pakistan', 33.7, 73.1],
  ['Colombo', 'Sri Lanka', 6.9, 79.9], ['Thimphu', 'Bhutan', 27.5, 89.6],
  // East and Southeast Asia
  ['Beijing', 'China', 39.9, 116.4], ['Shanghai', 'China', 31.2, 121.5], ['Guangzhou', 'China', 23.1, 113.3], ['Shenzhen', 'China', 22.5, 114.1], ['Wuhan', 'China', 30.6, 114.3],
  ['Nanjing', 'China', 32.1, 118.8], ['Hangzhou', 'China', 30.3, 120.2], ['Xi’an', 'China', 34.3, 108.9, "Xi'an", 'Xian'], ['Chengdu', 'China', 30.7, 104.1], ['Harbin', 'China', 45.8, 126.6],
  ['Changchun', 'China', 43.9, 125.3], ['Tianjin', 'China', 39.1, 117.2], ['Taipei', 'Taiwan', 25.0, 121.6, 'National Taiwan University', 'National Center for Theoretical Sciences', 'Academia Sinica'],
  ['Taoyuan', 'Taiwan', 25.0, 121.3, 'Chang Gung', 'Chang Gung Memorial Hospital'], ['Hsinchu', 'Taiwan', 24.8, 121.0], ['Taichung', 'Taiwan', 24.1, 120.7], ['Tainan', 'Taiwan', 23.0, 120.2],
  ['Kaohsiung', 'Taiwan', 22.6, 120.3], ['Tokyo', 'Japan', 35.7, 139.7], ['Kyoto', 'Japan', 35.0, 135.8], ['Osaka', 'Japan', 34.7, 135.5], ['Sapporo', 'Japan', 43.1, 141.4],
  ['Fukuoka', 'Japan', 33.6, 130.4], ['Seoul', 'South Korea', 37.6, 127.0], ['Daejeon', 'South Korea', 36.4, 127.4, 'KAIST'], ['Busan', 'South Korea', 35.2, 129.1],
  ['Bangkok', 'Thailand', 13.8, 100.5], ['Chiang Mai', 'Thailand', 18.8, 99.0], ['Hanoi', 'Vietnam', 21.0, 105.9], ['Ho Chi Minh City', 'Vietnam', 10.8, 106.7, 'Saigon'],
  ['Kuala Lumpur', 'Malaysia', 3.1, 101.7], ['Penang', 'Malaysia', 5.4, 100.3], ['Jakarta', 'Indonesia', -6.2, 106.8], ['Bandung', 'Indonesia', -6.9, 107.6], ['Yogyakarta', 'Indonesia', -7.8, 110.4],
  ['Surabaya', 'Indonesia', -7.3, 112.8], ['Malang', 'Indonesia', -8.0, 112.6], ['Bali', 'Indonesia', -8.4, 115.2, 'Denpasar'], ['Manila', 'Philippines', 14.6, 121.0], ['Quezon City', 'Philippines', 14.7, 121.0],
  ['Phnom Penh', 'Cambodia', 11.6, 104.9], ['Yangon', 'Myanmar', 16.8, 96.2], ['Vientiane', 'Laos', 18.0, 102.6], ['Ulaanbaatar', 'Mongolia', 47.9, 106.9],
  // Oceania
  ['Sydney', 'Australia', -33.9, 151.2], ['Melbourne', 'Australia', -37.8, 145.0], ['Brisbane', 'Australia', -27.5, 153.0], ['Perth', 'Australia', -32.0, 115.9],
  ['Adelaide', 'Australia', -34.9, 138.6], ['Canberra', 'Australia', -35.3, 149.1], ['Auckland', 'New Zealand', -36.8, 174.8], ['Wellington', 'New Zealand', -41.3, 174.8],
  ['Christchurch', 'New Zealand', -43.5, 172.6],
];

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();

// Every name, longest first, so "Washington State University" wins over "Washington".
const NAMES = (() => {
  const out = [];
  for (const [name, lat, lon, ...alts] of COUNTRIES) for (const n of [name, ...alts]) out.push({ key: norm(n), name, country: name, lat, lon, city: false });
  for (const [name, country, lat, lon, ...alts] of CITIES) for (const n of [name, ...alts]) out.push({ key: norm(n), name, country, lat, lon, city: true });
  return out.sort((a, b) => b.key.length - a.key.length);
})();

const word = (k) => new RegExp('(^|[^a-z])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z])');

/**
 * Find the place a piece of text talks about, such as "Joint Mathematics Meetings, Seattle" or
 * "Tribhuvan University, Nepal". Cities win over countries. Returns
 * { name, country, lat, lon, city } or null when nothing is recognized.
 */
export function findPlace(text) {
  const t = norm(text);
  if (!t) return null;
  let country = null;
  for (const n of NAMES) {
    if (!word(n.key).test(t)) continue;
    if (n.city) return { name: n.name, country: n.country, lat: n.lat, lon: n.lon, city: true };
    country ??= n;
  }
  return country ? { name: country.name, country: country.name, lat: country.lat, lon: country.lon, city: false } : null;
}

/** The country a piece of text names, such as "Nepal" in "Kathmandu" or "Nepali" is not guessed. */
export function findCountry(text) {
  const p = findPlace(text);
  return p ? p.country : '';
}

/** A country's point on the map (its capital), by its exact name, or null. */
export function countryPoint(name) {
  const k = norm(name);
  const c = COUNTRIES.find(([n]) => norm(n) === k);
  return c ? { name: c[0], lat: c[1], lon: c[2] } : null;
}

export const COUNTRY_COUNT = COUNTRIES.length;
export const CITY_COUNT = CITIES.length;
